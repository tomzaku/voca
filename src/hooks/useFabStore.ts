import { create } from 'zustand';
import type { ChatMessage, ChatSubject } from './useEnglishChat';

/** What to chat about, and what has been said already if it began on the page. */
export interface ChatSeed extends ChatSubject {
  /** `audio` is the learner's own recording of their last answer. */
  begun?: { messages: ChatMessage[]; audio: Blob | null };
}

/** The AI chat drawer, opened from anywhere on a subject. */
interface FabState {
  open: boolean;
  /** Asked for but not yet started: the drawer takes it and clears it. */
  seed: ChatSeed | null;
  close: () => void;
  startChat: (seed: ChatSeed) => void;
  takeSeed: () => void;
}

export const useFabStore = create<FabState>((set) => ({
  open: false,
  seed: null,
  close: () => set({ open: false }),
  startChat: (seed) => set({ open: true, seed }),
  takeSeed: () => set({ seed: null }),
}));
