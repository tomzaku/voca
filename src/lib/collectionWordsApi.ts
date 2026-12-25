// Client for `ai-collection-words` — Pro generates a collection's word list
// from a topic without the ChatGPT round trip.
//
//   POST /ai-collection-words { topic, count, stream } → { words }, growing as it's written
//
// Loud: the user pressed a button and is waiting, so a failure is a toast.

import { ApiError, request } from './api';
import { AI_TIMEOUT_MS } from './aiProviders';

type StreamLine = { type: 'words' | 'done'; words: string[] } | { type: 'error'; error: string };

/** `onWords` gets the list so far each time it grows — 300 words take several seconds. */
export async function generateCollectionWords(topic: string, count: number, onWords: (words: string[]) => void): Promise<string[]> {
  const res = await request.post<StreamLine | { words: string[] }>('/ai-collection-words', { topic, count, stream: true }, {
    timeout: AI_TIMEOUT_MS,
    onLine: (line) => { const l = line as StreamLine; if (l.type === 'words') onWords(l.words); },
  });
  // A server from before streaming answers in one piece, with no `type`.
  if (!('type' in res)) return res.words;
  if (res.type === 'done') return res.words;
  throw new ApiError(502, res.type === 'error' ? res.error : 'The answer stopped part way.');
}
