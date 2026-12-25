// Client for `ai-ielts-speaking` — bands and fixes for a learner's spoken
// answers, already read and checked server-side. Only the words go: the
// recordings stay on the device.

import { ApiError, request } from './api';
import { AI_TIMEOUT_MS } from './aiProviders';
import type { IeltsConversation } from '../data/englishIelts';
import type { SpeakingScore, SpokenTurn } from '../../supabase/functions/_shared/ieltsSpeaking.ts';

export type { SpeakingFix, SpeakingScore, SpokenTurn } from '../../supabase/functions/_shared/ieltsSpeaking.ts';

type StreamLine = { type: 'partial' | 'done'; score: SpeakingScore } | { type: 'error'; error: string };

/**
 * Throws `ApiError`: the learner is waiting on it, and there's no local stand-in.
 * `onPartial` gets the bands as soon as they're in, then more as it's written.
 */
export async function scoreIeltsSpeaking(part: IeltsConversation['part'], turns: SpokenTurn[], signal?: AbortSignal, onPartial?: (score: SpeakingScore) => void): Promise<SpeakingScore> {
  const res = await request.post<StreamLine | { score: SpeakingScore }>('/ai-ielts-speaking', { part, turns, ...(onPartial && { stream: true }) }, {
    signal,
    timeout: AI_TIMEOUT_MS,
    onLine: onPartial && ((line) => { const l = line as StreamLine; if (l.type === 'partial') onPartial(l.score); }),
  });
  // A server from before streaming answers in one piece, with no `type`.
  if (!('type' in res) || res.type === 'done') return res.score;
  throw new ApiError(502, res.type === 'error' ? res.error : 'The answer stopped part way.');
}

/** Quiet, and impatient: the candidate is sitting in front of the examiner, and
 *  the question on the list always stands in. */
const QUESTION_TIMEOUT_MS = 6000;

/** What the examiner asks next in a mock test — `planned`, fitted to what was just said. */
export async function nextIeltsQuestion(part: IeltsConversation['part'], turns: SpokenTurn[], planned: string, signal?: AbortSignal): Promise<string | null> {
  const res = await request.post<{ question: string }>('/ai-ielts-speaking/question', { part, turns, planned }, { signal, timeout: QUESTION_TIMEOUT_MS, quiet: true });
  return res?.question ?? null;
}
