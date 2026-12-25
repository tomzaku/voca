import { create } from 'zustand';
import type { ChatSubject } from './useEnglishChat';

/** The AI chat drawer, opened from anywhere on a subject. */
interface FabState {
  open: boolean;
  /** Asked for but not yet started: the drawer takes it and clears it. */
  seed: ChatSubject | null;
  close: () => void;
  startChat: (subject: ChatSubject) => void;
  takeSeed: () => void;
}

export const useFabStore = create<FabState>((set) => ({
  open: false,
  seed: null,
  close: () => set({ open: false }),
  startChat: (seed) => set({ open: true, seed }),
  takeSeed: () => set({ seed: null }),
}));
