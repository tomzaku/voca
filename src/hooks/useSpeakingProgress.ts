// Which Short Conversation questions this learner has practiced or saved.
// This device's copy is the one the app works from; usePracticeSync carries it
// to the account and back.

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { QuestionProgress } from '../lib/practice';
import { safeLocalStorage } from '../lib/safeStorage';

export type { QuestionProgress };

export interface PracticeProgressState {
  questions: Record<string, QuestionProgress>;
  markPracticed: (id: string, score?: QuestionProgress['score']) => void;
  /** Undo for a mis-tap — clears the practiced state but keeps `saved`. */
  clearPracticed: (id: string) => void;
  toggleSaved: (id: string) => void;
}

/** One practiced/saved store, persisted under `name`. Listening's
 *  podcasts keep their own (`useListeningProgress`) with the same rules. */
export function createPracticeProgress(name: string) {
  return create<PracticeProgressState>()(
  persist(
    (set) => ({
      questions: {},
      markPracticed: (id, score) =>
        set((s) => {
          const prev = s.questions[id];
          return { questions: { ...s.questions, [id]: { ...prev, count: (prev?.count ?? 0) + 1, practicedAt: Date.now(), at: Date.now(), ...(score && { score }) } } };
        }),
      clearPracticed: (id) =>
        set((s) => {
          const prev = s.questions[id];
          if (!prev) return s;
          return { questions: { ...s.questions, [id]: { saved: prev.saved, count: 0, at: Date.now() } } };
        }),
      toggleSaved: (id) =>
        set((s) => {
          const prev = s.questions[id];
          return { questions: { ...s.questions, [id]: { ...prev, count: prev?.count ?? 0, saved: !prev?.saved, at: Date.now() } } };
        }),
    }),
    {
      name,
      storage: createJSONStorage(() => safeLocalStorage),
    },
  ),
  );
}

export const useSpeakingProgress = createPracticeProgress('voca-speaking-progress');

export const isPracticed = (p: QuestionProgress | undefined) => !!p?.practicedAt;
