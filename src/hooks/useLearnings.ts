import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { ChatFix } from '../lib/chatFixes';
import { safeLocalStorage } from '../lib/safeStorage';
import type { LearningCategory } from '../lib/learningCategories';

// Corrections from AI chats held before each message kept its own
// (ChatMessage.fixes). Read only, so those chats can still be recapped.

interface Learning {
  category: LearningCategory;
  original: string;
  corrected: string;
  explanation: string;
  conversationId?: string;
}

const useLearnings = create<{ items: Learning[] }>()(
  persist(() => ({ items: [] as Learning[] }), { name: 'voca-english-learnings', storage: createJSONStorage(() => safeLocalStorage) }),
);

export const oldFixes = (conversationId: string): ChatFix[] => useLearnings.getState().items
  .filter((l) => l.conversationId === conversationId)
  .map((l) => ({ kind: l.category, said: l.original, better: l.corrected, why: l.explanation }));
