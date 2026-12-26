import { useEffect, useMemo, useState } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { addFixes, answered, dismissed, dueMistakes, keptMistakes, mergeMistakes, mistakeKey, nextMistakes, restored, type Fix, type Mistake } from '../lib/mistakes';
import { listMistakes, saveMistakes } from '../lib/mistakesApi';
import { safeLocalStorage } from '../lib/safeStorage';
import { useAuth } from './useAuth';
import { localDateString } from './useStreak';

// The learner's own mistakes, kept to practise. This device's copy is the one
// the app works from; the account's (the `mistakes` function) is how they reach
// another device. Per account: a shared computer mustn't mix two learners'.

const useStore = create<{ byUser: Record<string, Mistake[]>; /** When it last changed: what's due is judged from then. */ asOf: number; set: (user: string, list: Mistake[]) => void }>()(
  persist(
    (set) => ({
      byUser: {},
      asOf: 0,
      set: (user, list) => set((s) => ({ asOf: Date.now(), byUser: { ...s.byUser, [user]: list } })),
    }),
    { name: 'voca-mistakes', storage: createJSONStorage(() => safeLocalStorage), partialize: ({ byUser }) => ({ byUser }) },
  ),
);

const NONE: Mistake[] = [];
const of = (user: string) => useStore.getState().byUser[user] ?? NONE;

/** Keeps what was fixed, to be practised from now on. */
export function keepFixes(user: string, fixes: Fix[], source: Mistake['source'] = 'speaking') {
  if (!fixes.length) return;
  const before = of(user);
  const list = addFixes(before, fixes, Date.now(), source);
  useStore.getState().set(user, list);
  const added = list.filter((m) => !before.includes(m));
  if (user && added.length) void saveMistakes(added);
}

async function sync(user: string) {
  const server = await listMistakes();
  if (!server) return;
  // Read after the wait: one may have been answered meanwhile.
  const { all, unsaved } = mergeMistakes(of(user), server);
  useStore.getState().set(user, all);
  if (unsaved.length) await saveMistakes(unsaved);
}

const lastSync = new Map<string, { at: number; done: Promise<void> }>();

/** One fetch between everything on the page that shows them. */
function syncOnce(user: string): Promise<void> {
  const last = lastSync.get(user);
  if (last && Date.now() - last.at < 60_000) return last.done;
  const done = sync(user);
  lastSync.set(user, { at: Date.now(), done });
  return done;
}

export function useMistakes() {
  const { user } = useAuth();
  const id = user?.id ?? '';
  const list = useStore((s) => s.byUser[id]) ?? NONE;
  const [syncedFor, setSyncedFor] = useState<string | null>(null);
  useEffect(() => {
    if (!id) return;
    let live = true;
    void syncOnce(id).finally(() => { if (live) setSyncedFor(id); });
    return () => { live = false; };
  }, [id]);
  // From opening the page, the last change to the list or, left open overnight, the day's start.
  const [opened] = useState(Date.now);
  const dayStart = Date.parse(`${localDateString()}T00:00:00`);
  const now = Math.max(opened, useStore((s) => s.asOf), dayStart);
  const due = useMemo(() => dueMistakes(list, now), [list, now]);
  const waiting = useMemo(() => dueMistakes(list, dayStart), [list, dayStart]);
  const next = useMemo(() => nextMistakes(list, now), [list, now]);
  const kept = useMemo(() => keptMistakes(list), [list]);

  const change = (m: Mistake, to: (current: Mistake, now: number) => Mistake) => {
    const key = mistakeKey(m);
    const next = to(of(id).find((x) => mistakeKey(x) === key) ?? m, Date.now());
    useStore.getState().set(id, of(id).map((x) => (mistakeKey(x) === key ? next : x)));
    if (id) void saveMistakes([next]);
  };
  return {
    /** Now, near enough: what's due is judged from it. */
    asOf: now,
    /** All but the dismissed, learned ones too. */
    kept,
    due,
    /** Due since the day began: today's plan asks for these, not ones made since, or doing a task would add another. */
    waiting,
    /** The few to practise now, whether or not any is due. */
    next,
    synced: !id || syncedFor === id,
    answer: (m: Mistake, right: boolean) => change(m, (x, now) => answered(x, right, now)),
    dismiss: (m: Mistake) => change(m, dismissed),
    /** Undoes a dismissal: `m` as it was before. */
    restore: (m: Mistake) => change(m, (_, now) => restored(m, now)),
  };
}
