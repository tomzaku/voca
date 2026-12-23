// Pro account status — one field of the `me` resource, which is where the
// server's facts about the signed-in user live. A user is Pro when they have a
// grant that hasn't expired; `proExpiresAt` null means lifetime.
//
// This hook is only for showing/hiding UI: the real enforcement happens
// server-side, where every paid action re-checks before spending anything.

import { useEffect, useSyncExternalStore } from 'react';
import { supabase } from '../lib/supabase';
import { fetchMe, type Me } from '../lib/meApi';
import { useAuth } from './useAuth';

const NOT_PRO: Me = { isPro: false, proExpiresAt: null, isTrial: false };

// One copy for the whole app, so every useIsPro() agrees and changes together —
// redeeming a voucher unlocks the whole page at once.
/** What the server has said since the app opened. */
const answers = new Map<string, Me>();
/** What it said last time, from this device: stands in until it answers. */
const remembered = new Map<string, Me | undefined>();
const asking = new Set<string>();
/** Asked, and couldn't be reached. */
const failed = new Set<string>();
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((tell) => tell());
const subscribe = (tell: () => void) => {
  listeners.add(tell);
  return () => { listeners.delete(tell); };
};

const STORED_KEY = 'voca-pro-status';

/**
 * Only Pro is remembered, so someone who has it never sees "Free" while the app
 * starts. "Free" always waits for the server: they may have upgraded elsewhere.
 */
function remember(userId: string, me: Me): void {
  try {
    if (me.isPro) localStorage.setItem(STORED_KEY, JSON.stringify({ userId, me }));
    else localStorage.removeItem(STORED_KEY);
  } catch { /* private mode */ }
}

function recall(userId: string): Me | undefined {
  if (!remembered.has(userId)) {
    let me: Me | undefined;
    try {
      const stored = JSON.parse(localStorage.getItem(STORED_KEY) ?? 'null') as { userId?: string; me?: Me } | null;
      if (stored?.userId === userId && stored.me?.isPro) me = stored.me;
    } catch { /* unreadable: ask the server */ }
    remembered.set(userId, me);
  }
  return remembered.get(userId);
}

/** The best answer there is, or undefined. Expiry is checked on every read, so a grant that lapses mid-session flips. */
function current(userId: string): Me | undefined {
  const active = (me: Me) => !me.proExpiresAt || new Date(me.proExpiresAt) > new Date();
  const answer = answers.get(userId);
  if (answer) return answer.isPro && !active(answer) ? NOT_PRO : answer;
  const last = recall(userId);
  return last && active(last) ? last : undefined;
}

/** Record a status the server has just told us about, everywhere it's shown. */
export function setProStatus(userId: string, me: Me): void {
  answers.set(userId, me);
  failed.delete(userId);
  remember(userId, me);
  changed();
}

/** Ask once, however many components want to know. A failure is retried on the next mount. */
async function ask(userId: string): Promise<void> {
  if (answers.has(userId) || asking.has(userId)) return;
  asking.add(userId);
  const me = await fetchMe();
  asking.delete(userId);
  // A voucher redeemed in the meantime is newer than this answer.
  if (answers.has(userId)) return;
  if (me) setProStatus(userId, me);
  else { failed.add(userId); changed(); }
}

/**
 * `loading` ends when there's an answer or the server can't be reached; the
 * latter reads as not Pro. `known` is only true with a real answer — anything
 * that *says* which plan someone is on should wait for it.
 */
export function useIsPro(): Me & { loading: boolean; known: boolean } {
  const { user } = useAuth();
  const userId = supabase ? user?.id : undefined;
  const me = useSyncExternalStore(subscribe, () => (userId ? current(userId) : undefined));
  const unreachable = useSyncExternalStore(subscribe, () => (userId ? failed.has(userId) : false));

  useEffect(() => {
    if (userId) void ask(userId);
  }, [userId]);

  return { ...(me ?? NOT_PRO), loading: Boolean(userId) && !me && !unreachable, known: Boolean(me) };
}
