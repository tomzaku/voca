// Shared infrastructure for the AI-backed edge functions (`ai`, `chat`,
// `word`): provider config + calls, auth, Pro gating, per-user rate limit, and
// input validation. Prompts and per-function logic live in each function's own
// index.ts. Note the rate limit is one per-user budget shared by all of them.

import { createClient, type SupabaseClient, type User } from 'npm:@supabase/supabase-js@2';

export type Provider = 'anthropic' | 'openai' | 'perplexity' | 'google';

export interface ChatMessage {
  role: string;
  content: string;
}

/** What each `ai-*` function's builder produces — everything `callProvider` needs. */
export interface BuiltRequest {
  system: string;
  messages: ChatMessage[];
  maxTokens: number;
}

// Allows the read verbs as well as POST: a browser preflights every call here
// (the Authorization header sees to that), and a resource with GET routes —
// `teams`, `progress` — is unreachable if the preflight doesn't advertise them.
// Functions still reject the methods they don't route.
export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, PATCH, PUT, DELETE, OPTIONS',
};

export function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

// Deno's fetch sends `User-Agent: Deno/x.y` unless told otherwise, which tells
// a provider what our server runs on. An empty value replaces it (Deno has no
// way to omit the header); the providers accept it. Doodles' image calls in
// doodles/sheet.ts do the same.
export const NO_USER_AGENT = { 'user-agent': '' } as const;

const PROVIDER = (Deno.env.get('AI_PROVIDER') ?? 'google') as Provider;

const KEY_ENV: Record<Provider, string> = {
  anthropic: 'ANTHROPIC_API_KEY',
  openai: 'OPENAI_API_KEY',
  perplexity: 'PERPLEXITY_API_KEY',
  google: 'GOOGLE_API_KEY',
};

const DEFAULT_MODEL: Record<Provider, string> = {
  anthropic: 'claude-sonnet-5',
  openai: 'gpt-4o',
  perplexity: 'sonar',
  google: 'gemini-3.5-flash-lite',
};

/** A model a route asks for by name, whatever AI_PROVIDER and AI_MODEL say. */
export interface ModelChoice { provider: Provider; model: string }

/**
 * For routes that write something new: conversations, stories, lists. On live runs of
 * our own prompts it was 2-4x faster than Sonnet 5 with nothing wrong. Not for judging a
 * learner: it marked a strong essay a band low, and the tutor let their mistakes pass.
 */
export const WRITER: ModelChoice = { provider: 'google', model: 'gemini-3.5-flash-lite' };

/** The provider, key and model for a call: the route's own choice if its key is set, else the configured one. */
export function providerSetup(maxTokens: number, choice?: ModelChoice) {
  const max = Math.min(maxTokens, 4000);
  const chosenKey = choice && Deno.env.get(KEY_ENV[choice.provider]);
  if (choice && chosenKey) return { ...choice, apiKey: chosenKey, max };
  const apiKey = Deno.env.get(KEY_ENV[PROVIDER]) ?? '';
  if (!apiKey) throw new Error(`Server is missing the ${PROVIDER} API key.`);
  return { provider: PROVIDER, apiKey, model: Deno.env.get('AI_MODEL') || DEFAULT_MODEL[PROVIDER], max };
}

// ─── Auth / clients ─────────────────────────────────────────────────

/**
 * The caller, whoever they are: a scoped client always, and the user when one is
 * signed in. Signed out, the client carries only the anon key, so the row-level
 * policies see an anonymous visitor — which is what decides what they may read.
 *
 * For routes a stranger may reach (`word`, `pick`). A route that costs money or
 * writes to a user's own rows wants `requireUser` instead.
 */
export async function optionalUser(req: Request): Promise<{ supabase: SupabaseClient; user: User | null }> {
  const supabase = callerClient(req);
  // The anon key is nobody: no need to ask the auth server who it is.
  if (!tokenUserId(req)) return { supabase, user: null };
  const { data: { user }, error } = await supabase.auth.getUser();
  return { supabase, user: error ? null : user };
}

/** A client that acts as whoever sent the request, so row-level policies apply to them. */
function callerClient(req: Request): SupabaseClient {
  return createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_ANON_KEY')!,
    { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } }, auth: { persistSession: false } },
  );
}

/**
 * The user id a request's token claims, NOT verified: good for starting a lookup
 * early, never for deciding who someone is. Null for the anon key or no token.
 */
export function tokenUserId(req: Request): string | null {
  const payload = (req.headers.get('Authorization') ?? '').split('.')[1];
  if (!payload) return null;
  try {
    const { sub } = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    return typeof sub === 'string' && sub ? sub : null;
  } catch {
    return null;
  }
}

/**
 * The checks in front of a generative call — signed in, under the rate limit
 * and, with `pro`, on Pro — or the Response that turns the caller away.
 *
 * They run at once: in turn, they were three trips to the database before the
 * AI was even asked. The Pro lookup starts from the token's unverified user id,
 * which is safe because nothing is let through unless getUser() verified that
 * same token, and the database checks its signature for itself.
 */
export async function aiGate(
  req: Request, { pro }: { pro: boolean },
): Promise<{ supabase: SupabaseClient; user: User } | Response> {
  const signIn = () => jsonResponse(401, { error: 'Please sign in to use AI features.' });
  const claimed = tokenUserId(req);
  if (!claimed) return signIn();
  const supabase = callerClient(req);
  const [auth, allowed, denied] = await Promise.all([
    supabase.auth.getUser(),
    underRateLimit(supabase),
    pro ? proGateError(supabase, claimed) : null,
  ]);
  const user = auth.error ? null : auth.data.user;
  if (!user || user.id !== claimed) return signIn();
  if (!allowed) return jsonResponse(429, { error: 'Too many requests — please slow down and try again shortly.' });
  return denied ?? { supabase, user };
}

/** Verify the caller is a signed-in user. Returns the user + a scoped client, or null. */
export async function requireUser(req: Request): Promise<{ supabase: SupabaseClient; user: User } | null> {
  const { supabase, user } = await optionalUser(req);
  return user ? { supabase, user } : null;
}

/**
 * Gate an action on an active Pro grant. Returns the Response to send back, or
 * null when the caller is Pro.
 *
 * The user-scoped client can only see the caller's own `pro_users` row (RLS),
 * so a returned row is proof this user has Pro. A NULL `expires_at` is a
 * lifetime grant; otherwise Pro lasts until that moment.
 */
export async function proGateError(supabase: SupabaseClient, userId: string): Promise<Response | null> {
  const { data: proRow, error } = await supabase
    .from('pro_users')
    .select('expires_at')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) return jsonResponse(500, { error: 'Could not verify Pro status.' });
  if (!proRow) return jsonResponse(403, { error: 'This feature requires a Pro account.' });
  if (proRow.expires_at && new Date(proRow.expires_at) <= new Date()) {
    return jsonResponse(403, { error: 'Your Pro access has expired.' });
  }
  return null;
}

/** Service-role client for cache tables (bypasses RLS so clients can't touch them). Null if unset. */
export function serviceClient(): SupabaseClient | null {
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
  return key
    ? createClient(Deno.env.get('SUPABASE_URL')!, key, { auth: { persistSession: false } })
    : null;
}

/** Per-user fixed-window rate limit. True if allowed (fails open on infra error). */
export async function underRateLimit(supabase: SupabaseClient): Promise<boolean> {
  const limit = Number(Deno.env.get('AI_RATE_LIMIT')) || 60;
  const win = Number(Deno.env.get('AI_RATE_WINDOW_SECONDS')) || 60;
  const { data: allowed, error } = await supabase.rpc('check_ai_rate_limit', {
    p_limit: limit,
    p_window_seconds: win,
  });
  return !(allowed === false && !error);
}

/**
 * Rate limit for a caller without an account (see the anon_rate_limit
 * migration). Two budgets, both must have room: one per client IP — hashed, so
 * no address is stored — and one shared by every visitor per day, so cost is
 * bounded however many IPs there are. Fails open on a database error, like
 * underRateLimit; fails closed with no service client, since then nothing
 * would be counted at all.
 */
export async function underAnonRateLimit(svc: SupabaseClient | null, req: Request): Promise<boolean> {
  if (!svc) return false;
  const limit = Number(Deno.env.get('ANON_AI_RATE_LIMIT')) || 20;
  const win = Number(Deno.env.get('ANON_AI_RATE_WINDOW_SECONDS')) || 600;
  const daily = Number(Deno.env.get('ANON_AI_DAILY_LIMIT')) || 1000;

  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip));
  const ipKey = 'ip:' + Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');

  const check = async (key: string, max: number, seconds: number) => {
    const { data: allowed, error } = await svc.rpc('check_anon_rate_limit', {
      p_key: key,
      p_limit: max,
      p_window_seconds: seconds,
    });
    return !(allowed === false && !error);
  };
  // Per-IP first: a single noisy visitor shouldn't eat into the shared budget.
  return await check(ipKey, limit, win) && await check('all-visitors', daily, 86400);
}

// ─── Provider call ──────────────────────────────────────────────────

/** Call the configured AI provider. Throws on missing key or provider error. */
/**
 * How long a call may take before it's given up on: long enough to write
 * `maxTokens` at a slow pace, so only a stuck one is cut off. Two of the longest
 * fit in the client's 60s (AI_TIMEOUT_MS in src/lib/aiProviders.ts).
 */
export const providerTimeout = (maxTokens: number) => 8000 + maxTokens * 5;

/**
 * Runs one provider call, and once more if it got stuck, never connected or hit a
 * server error on their side. Without a limit, one stuck call left the learner
 * waiting until the app gave up. A refusal (bad key, quota) isn't retried.
 */
export async function withRetry<T>(ms: number, call: (signal: AbortSignal) => Promise<T>): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    const giveUp = new AbortController();
    const timer = setTimeout(() => giveUp.abort(), ms);
    try {
      return await call(giveUp.signal);
    } catch (err) {
      const stuck = giveUp.signal.aborted;
      const again = stuck || err instanceof TypeError || /^API error:? 5\d\d/.test((err as Error).message);
      console.warn(`[ai] attempt ${attempt} ${stuck ? `gave up after ${ms}ms` : `failed: ${(err as Error).message}`}`);
      if (attempt === 2 || !again) throw stuck ? new Error('The AI took too long to answer. Please try again.') : err;
    } finally {
      clearTimeout(timer);
    }
  }
}

export async function callProvider(system: string, messages: ChatMessage[], maxTokens: number, choice?: ModelChoice): Promise<string> {
  const { provider, apiKey, model, max } = providerSetup(maxTokens, choice);
  console.log(`[ai] provider=${provider} model=${model} maxTokens=${max}`);
  const startedAt = Date.now();
  const text = await withRetry(providerTimeout(max), (signal) => provider === 'anthropic'
    ? callAnthropic(apiKey, model, system, messages, max, signal)
    : callOpenAICompatible(provider, apiKey, model, system, messages, max, signal));
  console.log(`[ai] answered in ${Date.now() - startedAt}ms, ${text.length} chars`);
  // Perplexity (Sonar) is search-grounded and embeds citation markers like
  // [1][2] in its text — meaningless in our UI, so strip them. (Double-bracket
  // cloze markers [[word]] are untouched: they contain letters, not digits.)
  return provider === 'perplexity' ? text.replace(/\[\d+\]/g, '') : text;
}

/**
 * Claude thinks only a little before it answers. Left alone, Sonnet 5 thinks hard:
 * the learner waits through it, and it comes out of max_tokens, so conversations were
 * cut short and written again (19-42s live, one in four failing; about 13s at 'low').
 * Not off altogether: no faster, and most chat replies lost what the partner says.
 */
export function anthropicBody(model: string, maxTokens: number, system: string, messages: ChatMessage[]) {
  return {
    model, max_tokens: maxTokens, system, messages,
    // Only the model this was measured on: some others refuse the setting.
    ...(model === 'claude-sonnet-5' ? { output_config: { effort: 'low' } } : {}),
  };
}

async function callAnthropic(
  apiKey: string,
  model: string,
  system: string,
  messages: ChatMessage[],
  maxTokens: number,
  signal: AbortSignal,
): Promise<string> {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    signal,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      ...NO_USER_AGENT,
    },
    body: JSON.stringify(anthropicBody(model, maxTokens, system, messages)),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(`API error ${res.status}${err?.error?.message ? `: ${err.error.message}` : ''}`);
  }
  const data = await res.json();
  const text = (data.content as { type: string; text?: string }[] | undefined)
    ?.find((b) => b.type === 'text')?.text;
  return text || 'No response received.';
}

export function endpointFor(provider: Provider): string {
  switch (provider) {
    case 'openai':
      return 'https://api.openai.com/v1/chat/completions';
    case 'perplexity':
      return 'https://api.perplexity.ai/chat/completions';
    case 'google':
      return 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions';
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}

async function callOpenAICompatible(
  provider: Provider,
  apiKey: string,
  model: string,
  system: string,
  messages: ChatMessage[],
  maxTokens: number,
  signal: AbortSignal,
): Promise<string> {
  const res = await fetch(endpointFor(provider), {
    signal,
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}`, ...NO_USER_AGENT },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      messages: [{ role: 'system', content: system }, ...messages],
      // Gemini Flash models "think" by default and the thinking tokens count
      // against max_tokens — small budgets then truncate the actual output
      // (unterminated-JSON errors). Our prompts are simple; disable thinking.
      ...(provider === 'google' ? { reasoning_effort: 'none' } : {}),
    }),
  });
  if (!res.ok) {
    // Keep the raw body in the error — providers put the useful detail there
    // (e.g. WHICH Google quota was exceeded: per-minute vs per-day, and model).
    const body = await res.text().catch(() => '');
    let msg = '';
    try {
      const err = JSON.parse(body);
      msg = err?.error?.message || err?.message || '';
    } catch { /* not JSON */ }
    throw new Error(`API error ${res.status} (model=${model})${msg ? `: ${msg}` : body ? `: ${body.slice(0, 300)}` : ''}`);
  }
  const data = await res.json();
  return data.choices?.[0]?.message?.content || 'No response received.';
}

// ─── Input validation ───────────────────────────────────────────────
// Thrown BadRequests become 400s. Caps keep any single request small.

export class BadRequest extends Error {}

export function reqStr(params: Record<string, unknown>, key: string, maxLen: number): string {
  const v = params[key];
  if (typeof v !== 'string') throw new BadRequest(`Missing or invalid "${key}".`);
  const trimmed = v.trim();
  if (!trimmed) throw new BadRequest(`"${key}" must not be empty.`);
  return trimmed.slice(0, maxLen);
}

/** Optional single-line string param — whitespace collapsed, capped, else null. */
export function optLine(params: Record<string, unknown>, key: string, maxLen: number): string | null {
  const v = params[key];
  if (typeof v !== 'string') return null;
  const cleaned = v.replace(/\s+/g, ' ').trim();
  return cleaned ? cleaned.slice(0, maxLen) : null;
}

export function oneOf<T extends string>(
  params: Record<string, unknown>,
  key: string,
  allowed: readonly T[],
  fallback?: T,
): T {
  const v = params[key];
  if (typeof v === 'string' && (allowed as readonly string[]).includes(v)) return v as T;
  if (fallback !== undefined) return fallback;
  throw new BadRequest(`"${key}" must be one of: ${allowed.join(', ')}.`);
}

/** Sanitize a client-supplied conversation: known roles, capped count & length. */
export function sanitizeHistory(v: unknown, maxCount: number, maxLen: number): ChatMessage[] {
  if (!Array.isArray(v)) throw new BadRequest('history must be an array.');
  return v.slice(-maxCount).map((m) => {
    const content = typeof m?.content === 'string' ? m.content.slice(0, maxLen) : '';
    const role = m?.role === 'assistant' ? 'assistant' : 'user';
    return { role, content };
  }).filter((m) => m.content);
}

/** Strip ```json fences the model sometimes wraps JSON in. */
export function stripFences(text: string): string {
  return text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
}
