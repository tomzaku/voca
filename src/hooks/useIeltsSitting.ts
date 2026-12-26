import { useCallback, useEffect, useRef } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { newSitting, withDone, type Sitting } from '../lib/ieltsSitting';
import type { IeltsSkill } from '../lib/ieltsResults';
import { safeLocalStorage } from '../lib/safeStorage';
import { useAuth } from './useAuth';

// The mock test being sat. Kept on this device so a refresh loses nothing and
// the four parts can be taken on different days; the marks go to the account
// (useIeltsResults). Per account, like everything a learner answers.

const useStore = create<{ byUser: Record<string, Sitting> }>()(
  persist(() => ({ byUser: {} }), { name: 'voca-ielts-sitting', storage: createJSONStorage(() => safeLocalStorage) }),
);

export function useIeltsSitting() {
  const { user } = useAuth();
  const id = user?.id ?? '';
  const sitting = useStore((s) => s.byUser[id]) ?? null;
  const update = useCallback((change: (s: Sitting) => Sitting) => useStore.setState((st) => {
    const now = st.byUser[id];
    return now ? { byUser: { ...st.byUser, [id]: change(now) } } : st;
  }), [id]);
  /** As it is this moment, for callbacks that outlive a render. */
  const current = useCallback(() => useStore.getState().byUser[id] ?? null, [id]);
  const start = useCallback(() => useStore.setState((st) => ({ byUser: { ...st.byUser, [id]: newSitting(Date.now()) } })), [id]);
  const finish = useCallback((skill: IeltsSkill) => update((s) => withDone(s, skill)), [update]);
  return { sitting, update, current, start, finish };
}
export type IeltsSitting = ReturnType<typeof useIeltsSitting>;

/** A laptop asleep isn't sitting an exam: the most one tick may add. */
const MAX_TICK = 90;

/** Counts exam time while the part is open — in another tab too: that's no way to stop the clock. */
export function useSittingClock(running: boolean, onTick: (seconds: number) => void) {
  const tick = useRef(onTick);
  useEffect(() => { tick.current = onTick; });
  useEffect(() => {
    if (!running) return;
    let last = Date.now();
    const t = setInterval(() => {
      const passed = Math.floor((Date.now() - last) / 1000);
      if (passed < 1) return;
      last += passed * 1000;
      tick.current(Math.min(passed, MAX_TICK));
    }, 1000);
    return () => clearInterval(t);
  }, [running]);
}
