// One HTTP client for every edge function.
//
// Each resource module (progressApi, pickApi, …) was carrying its own copy of
// the same twenty lines: read the session, set apikey + bearer, JSON in, JSON
// out, time out, unwrap the error. This is that, once.
//
//   request.get('/progress', { params: { limit: 50 } })
//   request.post('/progress', { progress, event })
//   request.delete('/progress', { params: { word } })
//
// Paths are relative to the API base (VITE_API_BASE_URL, defaulting to
// /functions/v1 on the Supabase project), so '/progress/count' is the whole
// route.
//
// A call throws ApiError by default, carrying the server's own message — for
// failures the user should see. Pass `quiet: true` to get null instead, for
// calls with a local fallback where a failure should pass unnoticed:
//
//   request.get('/progress/count', { quiet: true })   // → T | null
//
// The flag sits at the call site on purpose: whether a failure is survivable is
// a fact about that call, not about the client.

import { readLines } from './readLines';
import { supabase } from './supabase';
import { t } from '../i18n';
import { useNetworkDebug, truncateBody } from './networkDebug';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
// Where resource routes are served from — defaults to the deployed Edge
// Functions, so prod behaviour is unchanged when this isn't set. Point it at
// a local server (e.g. http://localhost:8787) to develop against it instead;
// VITE_SUPABASE_URL/ANON_KEY stay on the real project either way, since auth
// hasn't moved and a local server still reads/writes the same database.
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || `${SUPABASE_URL}/functions/v1`;
const DEFAULT_TIMEOUT_MS = 8000;
// supabase-js serializes auth.getSession()/refreshSession() through the Web
// Locks API. On mobile (Safari/PWA especially), a lock left over from a call
// that was in flight when the tab got backgrounded can fail to release, so
// the next getSession() call queues on it forever — before a request even
// reaches signalFor()'s AbortSignal, so that timeout never gets a chance to
// bound it. Race it separately so a dead lock degrades to "offline" instead
// of hanging every request (and the whole app) indefinitely.
const AUTH_TIMEOUT_MS = 5000;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      const err = new Error('Timed out.');
      err.name = 'TimeoutError';
      reject(err);
    }, ms);
    promise.then(
      (v) => { clearTimeout(timer); resolve(v); },
      (e) => { clearTimeout(timer); reject(e); },
    );
  });
}

/** A failed call: the HTTP status, and the server's `error` where it sent one. */
export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

/** Query-string values. `undefined` and `''` are dropped, not sent empty. */
export type Params = Record<string, string | number | boolean | undefined | null>;

export interface Options {
  params?: Params;
  /** Milliseconds before the call is abandoned. Defaults to 8s. */
  timeout?: number;
  /** Caller's own cancellation — combined with the timeout, not replacing it. */
  signal?: AbortSignal;
  /** Resolve to null on failure instead of throwing. Needs a local fallback. */
  quiet?: boolean;
  /**
   * Send the call even with nobody signed in (anon key only). For routes a
   * stranger may reach — a student opening a quiz link. Off by default, so a
   * signed-out call fails here instead of wasting a round trip on a 401.
   */
  allowAnon?: boolean;
  /**
   * For a route that can answer in JSON lines (application/x-ndjson): each line as it arrives.
   * The call then resolves to the last line. A plain JSON answer is returned as usual.
   */
  onLine?: (line: unknown) => void;
}

// One refresh at a time, shared by every caller. On resume several requests
// 401 together; each forcing its own refreshSession() rotates the refresh
// token once per request, and with rotation on a token presented after it was
// already swapped (past the reuse window) makes Supabase revoke the whole
// session — the user is signed out. So: first see whether the SDK already
// holds a newer token than the one we sent (its own timer, or another
// request, beat us to it) and only force a refresh when it doesn't.
let refreshing: Promise<boolean> | null = null;

function refreshAfter401(client: NonNullable<typeof supabase>, sentToken: string): Promise<boolean> {
  refreshing ??= (async () => {
    try {
      const { data: { session } } = await withTimeout(client.auth.getSession(), AUTH_TIMEOUT_MS);
      if (!session) return false;
      if (session.access_token !== sentToken) return true;
      const { data: refreshed } = await withTimeout(client.auth.refreshSession(), AUTH_TIMEOUT_MS);
      return Boolean(refreshed.session);
    } catch {
      // Stuck lock, or the refresh itself failed.
      return false;
    }
  })().finally(() => { refreshing = null; });
  return refreshing;
}

type Quiet = Options & { quiet: true };
type Method = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';

function url(path: string, params?: Params): string {
  const u = new URL(`${API_BASE_URL}${path}`);
  for (const [k, v] of Object.entries(params ?? {})) {
    if (v !== undefined && v !== null && v !== '') u.searchParams.set(k, String(v));
  }
  return u.toString();
}

/** The caller's signal and the timeout, whichever fires first. */
function signalFor(opts: Options): AbortSignal {
  const timeout = AbortSignal.timeout(opts.timeout ?? DEFAULT_TIMEOUT_MS);
  if (!opts.signal) return timeout;
  // AbortSignal.any is recent enough to be worth a guard; without it the
  // caller's own cancellation wins and the timeout is the fallback.
  return typeof AbortSignal.any === 'function'
    ? AbortSignal.any([opts.signal, timeout])
    : opts.signal;
}

async function send<T>(method: Method, path: string, body: unknown, opts: Options): Promise<T> {
  const startedAt = Date.now();
  // Every exit from this function — success or throw — reports through here,
  // so the debug log (src/lib/networkDebug.ts) sees exactly what a caller saw,
  // including the failures `quiet: true` swallows before they reach the UI.
  // Deliberately never passed headers: `record` truncates bodies, not the
  // Authorization bearer token, which never gets near the log at all.
  const record = (
    status: number,
    ok: boolean,
    fields: { error?: string; authenticated?: boolean; responseBody?: unknown } = {},
  ) =>
    useNetworkDebug.getState().record({
      method,
      path,
      status,
      ok,
      durationMs: Date.now() - startedAt,
      startedAt: new Date(startedAt).toISOString(),
      error: fields.error,
      authenticated: fields.authenticated ?? false,
      requestBody: truncateBody(body),
      responseBody: truncateBody(fields.responseBody),
    });

  if (!supabase) {
    record(0, false, { error: 'Not connected.' });
    throw new ApiError(0, t('common.errNotConnected'));
  }
  const client = supabase;

  // One attempt at the call. `retried` guards the recursion below — a second
  // 401 gets surfaced, not chased forever.
  const attempt = async (retried: boolean): Promise<T> => {
    let session: Awaited<ReturnType<typeof client.auth.getSession>>['data']['session'];
    try {
      ({ data: { session } } = await withTimeout(client.auth.getSession(), AUTH_TIMEOUT_MS));
    } catch (err) {
      // A stuck lock hangs this forever otherwise — treat it like any other
      // unreachable-server failure rather than freezing the caller.
      const detail = err instanceof Error && err.name === 'TimeoutError' ? 'Timed out.' : "Couldn't reach the server.";
      record(0, false, { error: detail });
      throw new ApiError(0, t('common.errUnreachable'));
    }
    const authenticated = Boolean(session);
    if (!session && !opts.allowAnon) {
      record(401, false, { error: 'Please sign in.', authenticated });
      throw new ApiError(401, t('common.errSignIn'));
    }

    let response: Response;
    try {
      response = await fetch(url(path, opts.params), {
        method,
        headers: {
          'Content-Type': 'application/json',
          apikey: SUPABASE_ANON_KEY,
          // Without a session the anon key stands alone, and the row-level
          // policies see an anonymous caller.
          Authorization: `Bearer ${session?.access_token ?? SUPABASE_ANON_KEY}`,
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) }),
        signal: signalFor(opts),
      });
    } catch (err) {
      // Offline, DNS, CORS, timeout — nothing came back to read a status from.
      const detail = err instanceof Error && err.name === 'TimeoutError' ? 'Timed out.' : "Couldn't reach the server.";
      record(0, false, { error: detail, authenticated });
      throw new ApiError(0, t('common.errUnreachable'));
    }

    // Parsed before the status check: an error body carries the message worth
    // showing, and a 204 or an HTML error page must not blow up here.
    const lines = response.ok && opts.onLine && response.headers.get('content-type')?.includes('ndjson');
    let data: unknown;
    try {
      data = lines ? await readLines(response, opts.onLine!) : await response.json().catch(() => null);
    } catch {
      // The connection went, or the time ran out, part way through the lines.
      record(0, false, { error: 'The answer stopped part way.', authenticated });
      throw new ApiError(0, t('common.errUnreachable'));
    }
    if (!response.ok) {
      // A session was on hand but the server still says unauthenticated: the
      // access token most likely expired while the app was backgrounded,
      // faster than the SDK's own refresh timer noticed on resume — the mobile
      // PWA cold-start case the network log surfaced. Refresh once and retry
      // before treating it as a real sign-out.
      // On failure, fall through and surface the original 401 rather than
      // hang retrying it.
      if (response.status === 401 && session && !retried) {
        if (await refreshAfter401(client, session.access_token)) return attempt(true);
      }
      const message = (data as { error?: string } | null)?.error;
      record(response.status, false, { error: message || `Request failed (${response.status}).`, authenticated, responseBody: data });
      throw new ApiError(response.status, message || t('common.errRequestFailed', { status: response.status }));
    }
    record(response.status, true, { authenticated, responseBody: data });
    return data as T;
  };

  return attempt(false);
}

/** `quiet` turns any failure into a null, with one line in the console. */
async function run<T>(method: Method, path: string, body: unknown, opts: Options): Promise<T | null> {
  if (!opts.quiet) return await send<T>(method, path, body, opts);
  try {
    return await send<T>(method, path, body, opts);
  } catch (err) {
    const status = err instanceof ApiError && err.status ? ` ${err.status}` : '';
    console.warn(`[voca] ${method} ${path}${status}:`, err instanceof Error ? err.message : err);
    return null;
  }
}

// The overloads are what make `quiet: true` visible in the type: with it a call
// resolves to `T | null`, without it to `T`.
function get<T>(path: string, opts: Quiet): Promise<T | null>;
function get<T>(path: string, opts?: Options): Promise<T>;
function get<T>(path: string, opts: Options = {}) {
  return run<T>('GET', path, undefined, opts);
}

function post<T>(path: string, body: unknown, opts: Quiet): Promise<T | null>;
function post<T>(path: string, body?: unknown, opts?: Options): Promise<T>;
function post<T>(path: string, body?: unknown, opts: Options = {}) {
  return run<T>('POST', path, body, opts);
}

function patch<T>(path: string, body: unknown, opts: Quiet): Promise<T | null>;
function patch<T>(path: string, body?: unknown, opts?: Options): Promise<T>;
function patch<T>(path: string, body?: unknown, opts: Options = {}) {
  return run<T>('PATCH', path, body, opts);
}

// PATCH writes only the keys it's given; PUT replaces the whole thing, so
// leaving a key out is a request to clear it. Both exist because the difference
// decides what an absent key means, which is not something a caller should have
// to infer from the route.
function put<T>(path: string, body: unknown, opts: Quiet): Promise<T | null>;
function put<T>(path: string, body?: unknown, opts?: Options): Promise<T>;
function put<T>(path: string, body?: unknown, opts: Options = {}) {
  return run<T>('PUT', path, body, opts);
}

function del<T>(path: string, opts: Quiet): Promise<T | null>;
function del<T>(path: string, opts?: Options): Promise<T>;
function del<T>(path: string, opts: Options = {}) {
  return run<T>('DELETE', path, undefined, opts);
}

/** Shorter than an idle function stays awake. */
const WARM_MS = 60_000;
const warmed = new Map<string, number>();

/**
 * Wakes the function behind `path`, for a call the learner is about to make: one
 * that has been idle takes a second or more to start. Safe to call as often as
 * it's handy — on every key press, say. It asks nothing of the function and
 * carries nobody's session, and a failure means only that the call isn't faster.
 */
export function warm(path: string): void {
  const now = Date.now();
  if (!supabase || now - (warmed.get(path) ?? -Infinity) < WARM_MS) return;
  warmed.set(path, now);
  void fetch(url(path), { method: 'OPTIONS' }).catch(() => {});
}

export const request = { get, post, patch, put, delete: del };
