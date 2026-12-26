import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { readFeedback } from '../../supabase/functions/_shared/ieltsResults.ts';
import type { Essay } from '../lib/ieltsBand';
import { mergeResults, MAX_KEPT, unsavedResults, type IeltsResult } from '../lib/ieltsResults';
import { listIeltsResults, saveIeltsResults } from '../lib/ieltsResultsApi';
import { listIeltsSubmissions } from '../lib/ieltsSubmissionsApi';
import { bandRange } from '../lib/ieltsSpeakingScore';
import { safeLocalStorage } from '../lib/safeStorage';
import { useAuth } from './useAuth';

// Every marked IELTS attempt, in all four skills. This device's copy is the one
// the app works from; the account's (the `ielts-results` function) is how they
// reach another. Per account: a shared computer mustn't mix two learners'.

const NAME = 'voca-ielts-results';

interface Store {
  byUser: Record<string, IeltsResult[]>;
  /** The bands of the essays marked lately. The essays are `ielts-submissions`; this is for when it can't be reached. */
  essays: Record<string, Essay[]>;
}

/** Speaking scores were kept by themselves before there were results: the start of the history. */
function speakingBefore(): Store['byUser'] {
  const byUser: Store['byUser'] = {};
  try {
    const old = JSON.parse((safeLocalStorage.getItem('voca-ielts-speaking-scores') as string | null) ?? 'null');
    for (const [key, s] of Object.entries(old?.state?.scores ?? {}) as [string, { at?: unknown }][]) {
      const feedback = readFeedback(s);
      const cut = key.indexOf(':');
      if (!feedback || cut < 0 || typeof s.at !== 'number') continue;
      (byUser[key.slice(0, cut)] ??= []).push({ skill: 'speaking', itemId: key.slice(cut + 1), at: s.at, band: bandRange(feedback.score), feedback });
    }
  } catch { /* Unreadable is the same as none. */ }
  return Object.fromEntries(Object.entries(byUser).map(([user, list]) => [user, mergeResults(list, [])]));
}

const useStore = create<Store>()(
  persist(
    (): Store => ({ byUser: safeLocalStorage.getItem(NAME) ? {} : speakingBefore(), essays: {} }),
    { name: NAME, storage: createJSONStorage(() => safeLocalStorage) },
  ),
);

const NONE: IeltsResult[] = [];
const NO_ESSAYS: Essay[] = [];
const of = (user: string) => useStore.getState().byUser[user] ?? NONE;
const set = (user: string, list: IeltsResult[]) => useStore.setState((s) => ({ byUser: { ...s.byUser, [user]: list } }));

/** Keeps attempts just marked. */
export function recordResults(user: string, results: IeltsResult[]) {
  if (!results.length) return;
  set(user, mergeResults(of(user), results));
  if (user) void saveIeltsResults(results);
}

const ESSAYS = 20;

async function sync(user: string) {
  // What was done signed out goes to the first who signs in.
  const mine = of('');
  if (mine.length) {
    useStore.setState((s) => ({ byUser: { ...s.byUser, [user]: mergeResults(of(user), mine), '': [] } }));
  }
  const [server, { submissions }] = await Promise.all([listIeltsResults(MAX_KEPT), listIeltsSubmissions(undefined, ESSAYS)]);
  // Offline reads as no essays, which mustn't clear the ones known of.
  if (submissions.length) {
    const essays = submissions.map((s): Essay => ({ task: s.questionId.startsWith('w1-') ? 1 : 2, band: s.bandOverall, at: Date.parse(s.createdAt) }));
    useStore.setState((s) => ({ essays: { ...s.essays, [user]: essays } }));
  }
  if (!server) return;
  // Read after the wait: another may have been marked meanwhile.
  const unsaved = unsavedResults(of(user), server);
  set(user, mergeResults(of(user), server));
  if (unsaved.length) await saveIeltsResults(unsaved);
}

const lastSync = new Map<string, { at: number; done: Promise<void> }>();

/** One fetch between everything on the page that shows them. */
function syncOnce(user: string, freshFor: number): Promise<void> {
  const last = lastSync.get(user);
  if (last && Date.now() - last.at < freshFor) return last.done;
  const done = sync(user);
  lastSync.set(user, { at: Date.now(), done });
  return done;
}

/** `freshFor`: how old the last fetch may be, in ms. */
export function useIeltsResults({ freshFor = 60_000 } = {}) {
  const { user } = useAuth();
  const id = user?.id ?? '';
  const results = useStore((s) => s.byUser[id]) ?? NONE;
  const essays = useStore((s) => s.essays[id]) ?? NO_ESSAYS;
  const [syncedFor, setSyncedFor] = useState<string | null>(null);
  useEffect(() => {
    if (!id) return;
    let live = true;
    void syncOnce(id, freshFor).finally(() => { if (live) setSyncedFor(id); });
    return () => { live = false; };
  }, [id, freshFor]);
  return { results, essays, synced: !id || syncedFor === id, record: (list: IeltsResult[]) => recordResults(id, list) };
}
