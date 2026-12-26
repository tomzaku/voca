import { useEffect } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Drill } from '../../supabase/functions/_shared/mistakeDrills.ts';
import { writeDrills } from '../lib/mistakeDrillsApi';
import { MAX_KEPT, mistakeKey, type Mistake } from '../lib/mistakes';
import { safeLocalStorage } from '../lib/safeStorage';
import { useIsPro } from './useProStatus';

// The new sentences written for each mistake, kept on this device: written once,
// used over the weeks it takes to learn it. Another device has its own written.

const useStore = create<{ byKey: Record<string, Drill[]>; add: (more: Record<string, Drill[]>) => void }>()(
  persist(
    (set) => ({
      byKey: {},
      // Newest last, so it's the oldest that go.
      add: (more) => set((s) => ({ byKey: Object.fromEntries([...Object.entries(s.byKey).filter(([k]) => !(k in more)), ...Object.entries(more)].slice(-MAX_KEPT)) })),
    }),
    { name: 'voca-mistake-drills', storage: createJSONStorage(() => safeLocalStorage), partialize: ({ byKey }) => ({ byKey }) },
  ),
);

/** Being written now: two views of one round mustn't both pay for it. */
const writing = new Set<string>();

async function write(mistakes: Mistake[]) {
  const missing = mistakes.filter((m) => !useStore.getState().byKey[mistakeKey(m)] && !writing.has(mistakeKey(m)));
  if (!missing.length) return;
  const keys = missing.map(mistakeKey);
  keys.forEach((k) => writing.add(k));
  const drills = await writeDrills(missing);
  keys.forEach((k) => writing.delete(k));
  const got = Object.fromEntries(keys.flatMap((k, i) => (drills?.[i]?.length ? [[k, drills[i]]] : [])));
  if (Object.keys(got).length) useStore.getState().add(got);
}

/** Has sentences written for these, for this round or the next: nobody waits for them. */
export function usePreparedDrills(mistakes: Mistake[] | null) {
  const { isPro } = useIsPro();
  useEffect(() => { if (isPro && mistakes?.length) void write(mistakes); }, [isPro, mistakes]);
}

export const drillsFor = (m: Mistake): Drill[] => useStore.getState().byKey[mistakeKey(m)] ?? [];
