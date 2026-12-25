// Client for `ai-ielts-speaking` — bands and fixes for a learner's spoken
// answers, already read and checked server-side. Only the words go: the
// recordings stay on the device.

import { request } from './api';
import { AI_TIMEOUT_MS } from './aiProviders';
import type { IeltsConversation } from '../data/englishIelts';
import type { SpeakingScore, SpokenTurn } from '../../supabase/functions/_shared/ieltsSpeaking.ts';

export type { SpeakingFix, SpeakingScore, SpokenTurn } from '../../supabase/functions/_shared/ieltsSpeaking.ts';

/** Throws `ApiError`: the learner is waiting on it, and there's no local stand-in. */
export async function scoreIeltsSpeaking(part: IeltsConversation['part'], turns: SpokenTurn[], signal?: AbortSignal): Promise<SpeakingScore> {
  const { score } = await request.post<{ score: SpeakingScore }>('/ai-ielts-speaking', { part, turns }, { signal, timeout: AI_TIMEOUT_MS });
  return score;
}

/** Quiet, and impatient: the candidate is sitting in front of the examiner, and
 *  the question on the list always stands in. */
const QUESTION_TIMEOUT_MS = 6000;

/** What the examiner asks next in a mock test — `planned`, fitted to what was just said. */
export async function nextIeltsQuestion(part: IeltsConversation['part'], turns: SpokenTurn[], planned: string, signal?: AbortSignal): Promise<string | null> {
  const res = await request.post<{ question: string }>('/ai-ielts-speaking/question', { part, turns, planned }, { signal, timeout: QUESTION_TIMEOUT_MS, quiet: true });
  return res?.question ?? null;
}
