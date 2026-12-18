// Word-data client. Talks to the cache-first `word` edge function, which returns
// a ready vocabulary object (usually from the shared cache, no AI). Kept separate
// from the AI action client (aiProviders.ts) because this is a data lookup that
// only sometimes generates.

import { ApiError, request } from './api';
import type { VocabularyWord, WordUsage } from '../types';

export interface WordDataParams {
  word: string;
  learnLang: string;
  motherLang: string;
}

/**
 * One shape either way: `word` is null when the lookup isn't a real word, and
 * `suggestions` carries the "did you mean" spellings — empty on a hit.
 */
export interface WordDataResult {
  word: VocabularyWord | null;
  suggestions: string[];
}

/**
 * What a word looks like while it's still being written: whichever of the
 * headword, sound, meaning and examples are finished. For showing only — never
 * stored; the finished word replaces it.
 */
export type WordPreview = Partial<VocabularyWord>;

/** One line of a streamed answer (`stream: true`). */
type StreamLine =
  | { type: 'partial'; word: WordPreview }
  | ({ type: 'done' } & WordDataResult)
  | { type: 'error'; status?: number; error: string };

/** Generation can take a while, and the caller may cancel it. */
const TIMEOUT_MS = 60_000;

/**
 * Throws ApiError with the server's message — a failed lookup is worth showing.
 *
 * `allowAnon`: the cache is shared, so a visitor without an account can read any
 * word already in it. Looking up one that isn't comes back 401 from the server
 * with the message to show them — the sign-in prompt is the server's call, not
 * something to guess at here.
 */
export async function fetchWordData(
  params: WordDataParams,
  signal?: AbortSignal,
  onPreview?: (word: WordPreview) => void,
): Promise<WordDataResult> {
  const res = await request.post<WordDataResult | StreamLine>('/word', onPreview ? { ...params, stream: true } : params, {
    signal,
    timeout: TIMEOUT_MS,
    allowAnon: true,
    onLine: onPreview && ((line) => { const l = line as StreamLine; if (l.type === 'partial') onPreview(l.word); }),
  });
  // A server from before streaming answers in one piece, as without `onPreview`.
  if (!('type' in res)) return res;
  if (res.type === 'done') return { word: res.word, suggestions: res.suggestions };
  if (res.type === 'error') throw new ApiError(res.status ?? 502, res.error);
  throw new ApiError(502, 'The answer stopped part way.');
}

/**
 * A word's usage notes, by its English seed (`VocabularyWord.word`). Quiet: the
 * card is complete without them, so a failure just leaves the section out.
 * Generated on first request for a signed-in user, hence the longer timeout.
 */
export async function fetchWordUsage(word: string, signal?: AbortSignal): Promise<WordUsage | null> {
  const res = await request.get<{ usage: WordUsage }>('/word/usage', {
    params: { word }, signal, timeout: TIMEOUT_MS, allowAnon: true, quiet: true,
  });
  return res?.usage ?? null;
}

/** A concept check question and the answer the teacher expects. */
export interface ConceptCheck { question: string; answer: string }

/**
 * Concept check questions for a word, by its English seed — a slide-deck step
 * a teacher can turn on. Quiet and [] on failure: the slide is whole without them.
 */
export async function fetchConceptChecks(word: string, signal?: AbortSignal): Promise<ConceptCheck[]> {
  const res = await request.get<{ questions: ConceptCheck[] }>('/word/ccq', {
    params: { word }, signal, timeout: TIMEOUT_MS, allowAnon: true, quiet: true,
  });
  return res?.questions ?? [];
}
