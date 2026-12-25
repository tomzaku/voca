import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { ReadingAnswers } from '../lib/readingRules';
import { safeLocalStorage } from '../lib/safeStorage';

// A passage half done. Twenty minutes of answers shouldn't be lost to a
// refresh, so they're kept on this device until they're checked.

export interface ReadingDraft { answers: ReadingAnswers; seconds: number }

export const useReadingDrafts = create<{ drafts: Record<string, ReadingDraft>; save: (id: string, d: ReadingDraft) => void; clear: (id: string) => void }>()(
  persist(
    (set) => ({
      drafts: {},
      save: (id, d) => set((s) => ({ drafts: { ...s.drafts, [id]: d } })),
      clear: (id) => set((s) => ({ drafts: Object.fromEntries(Object.entries(s.drafts).filter(([k]) => k !== id)) })),
    }),
    { name: 'voca-ielts-reading-drafts', storage: createJSONStorage(() => safeLocalStorage) },
  ),
);
