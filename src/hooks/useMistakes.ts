import { useEffect, useMemo, useState } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { addFixes, answered, dismissed, dueMistakes, keptMistakes, mergeMistakes, mistakeKey, nextMistakes, restored, type Fix, type Mistake } from '../lib/mistakes';
import { listMistakes, saveMistakes } from '../lib/mistakesApi';
import { safeLocalStorage } from '../lib/safeStorage';
import { useAuth } from './useAuth';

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

export function useMistakes() {
  const { user } = useAuth();
  const id = user?.id ?? '';
  const list = useStore((s) => s.byUser[id]) ?? NONE;
  const [syncedFor, setSyncedFor] = useState<string | null>(null);
  useEffect(() => {
    if (!id) return;
    let live = true;
    void sync(id).finally(() => { if (live) setSyncedFor(id); });
    return () => { live = false; };
  }, [id]);
  // From opening the page or the last change to the list, whichever is later.
  const [opened] = useState(Date.now);
  const now = Math.max(opened, useStore((s) => s.asOf));
  const due = useMemo(() => dueMistakes(list, now), [list, now]);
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
    /** The few to practise now, whether or not any is due. */
    next,
    synced: !id || syncedFor === id,
    answer: (m: Mistake, right: boolean) => change(m, (x, now) => answered(x, right, now)),
    dismiss: (m: Mistake) => change(m, dismissed),
    /** Undoes a dismissal: `m` as it was before. */
    restore: (m: Mistake) => change(m, (_, now) => restored(m, now)),
  };
}
