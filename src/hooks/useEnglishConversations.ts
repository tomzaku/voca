import { useState, useCallback } from 'react';
import type { ChatMessage, ChatSubject } from './useEnglishChat';

export interface EnglishConversation {
  id: string;
  topicId: string;
  messages: ChatMessage[];
  createdAt: number;
  updatedAt: number;
  /** Absent on older chats, held on one of a fixed list of topics. */
  context?: Omit<ChatSubject, 'topicId'>;
}

export const subjectOf = (c: EnglishConversation): ChatSubject => ({ topicId: c.topicId, ...c.context });

const STORAGE_KEY = 'voca-english-conversations';

function load(): EnglishConversation[] {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]'); } catch { return []; }
}
function save(data: EnglishConversation[]) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* full or blocked: the chat still works, unsaved */ }
}

/** Past AI chats, kept on this device. */
export function useEnglishConversations() {
  const [conversations, setConversations] = useState<EnglishConversation[]>(load);
  const change = useCallback((to: (prev: EnglishConversation[]) => EnglishConversation[]) => {
    setConversations((prev) => {
      const next = to(prev);
      save(next);
      return next;
    });
  }, []);

  /** Saves the chat as it stands, as a new one the first time. One only opened again keeps its date. */
  const keep = useCallback((id: string, { topicId, ...context }: ChatSubject, messages: ChatMessage[]) => {
    const now = Date.now();
    change((prev) => (prev.some((c) => c.id === id)
      ? prev.map((c) => (c.id === id && c.messages !== messages ? { ...c, messages, updatedAt: now } : c))
      : [{ id, topicId, context, messages, createdAt: now, updatedAt: now }, ...prev]));
  }, [change]);
  const remove = useCallback((id: string) => change((prev) => prev.filter((c) => c.id !== id)), [change]);

  return { conversations, keep, remove };
}
