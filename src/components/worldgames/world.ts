import { createContext, useContext, type ReactNode } from 'react';
import type { Look } from '../../game/wardrobe';

// What the world gives its activities' screens, so a screen asks for what it
// needs (useWorld) instead of WorldGame passing it in — which is what lets an
// activity be a file of its own (./activity.ts). WorldGame provides it.

export interface WorldApi {
  /** Words the activities draw from: the collection you study, or all you have. */
  wordPool: string[];
  openActivity: (id: string) => void;
  /** The open activity was picked from today's plan: start on its next
   *  thing rather than its list (the list is still one close away). */
  fromPlan: boolean;
  /** Has this learner ever chosen a collection. */
  chosen: boolean;
  /** The collection being studied, and how much of it is done (%). */
  activeCollection: { name: string; pct: number } | null;
  /** The collections list with its actions — study, preview, quiz, manage. */
  collectionsHall: (focus: string | null, prompt?: string) => ReactNode;
  /** The tailor's: what you have on, and how a fitting ends. */
  tailor: {
    initial: Look;
    firstVisit: boolean;
    name: string;
    rename: (name: string) => void;
    tryOn: (look: Look) => void;
    done: (look: Look) => void;
  };
}

export const WorldContext = createContext<WorldApi | null>(null);

/** For screens also shown outside the world (the role-plays): false there. */
export function useFromPlan(): boolean {
  return useContext(WorldContext)?.fromPlan ?? false;
}

export function useWorld(): WorldApi {
  const api = useContext(WorldContext);
  if (!api) throw new Error('useWorld outside the world');
  return api;
}
