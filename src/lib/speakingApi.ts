// Client for the `speaking` resource — AI-generated speaking-practice
// dialogues built from a user's own vocabulary and a topic they picked.
//
//   GET    /speaking          → { dialogues }
//   POST   /speaking          → { dialogue }   Pro
//   DELETE /speaking/:id      → { ok }
//
// Listing is quiet (an empty history is a fine thing to show); generating
// throws — it's a paid action the user is actively waiting on, so a failure
// needs a visible toast, not a silent local fallback.

import { AI_TIMEOUT_MS } from './aiProviders';
import { ApiError, request } from './api';

export interface SpeakingDialogue {
  id: string;
  topic: string;
  title: string;
  situation: string;
  speakers: { a: string; b: string };
  lines: { speaker: 'a' | 'b'; text: string }[];
  words: string[];
  createdAt: string;
}

/** Past generated conversations, newest first. */
export async function fetchSpeakingDialogues(): Promise<SpeakingDialogue[]> {
  const res = await request.get<{ dialogues: SpeakingDialogue[] }>('/speaking', { quiet: true });
  return res?.dialogues ?? [];
}

/** A dialogue still being written: no id, as it isn't stored yet. */
export type SpeakingDraft = Pick<SpeakingDialogue, 'topic' | 'title' | 'situation' | 'speakers' | 'lines'>;

type StreamLine =
  | { type: 'partial'; draft: SpeakingDraft }
  | { type: 'done'; dialogue: SpeakingDialogue }
  | { type: 'error'; error: string };

/**
 * Generate and store a new dialogue from these words and topic. Pro-gated
 * server-side. `onDraft` gets the lines so far each time one is finished.
 */
export async function createSpeakingDialogue(words: string[], topic: string, onDraft?: (draft: SpeakingDraft) => void): Promise<SpeakingDialogue> {
  const res = await request.post<StreamLine | { dialogue: SpeakingDialogue }>('/speaking', { words, topic, ...(onDraft && { stream: true }) }, {
    timeout: AI_TIMEOUT_MS,
    onLine: onDraft && ((line) => { const l = line as StreamLine; if (l.type === 'partial') onDraft(l.draft); }),
  });
  // A server from before streaming answers in one piece, with no `type`.
  if (!('type' in res) || res.type === 'done') return res.dialogue;
  throw new ApiError(502, res.type === 'error' ? res.error : 'The answer stopped part way.');
}

/** Delete one of your own saved conversations. */
export async function deleteSpeakingDialogue(id: string): Promise<void> {
  await request.delete(`/speaking/${id}`);
}
