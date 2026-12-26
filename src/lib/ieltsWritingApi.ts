// Client for `ai-ielts-writing` — an examiner's bands and feedback for an essay.
//
//   POST /ai-ielts-writing { …question, essay, stream } → { text }, the bands first
//
// Throws ApiError: the learner is waiting on it, and there's no local stand-in.

import { ApiError, request } from './api';
import { AI_TIMEOUT_MS } from './aiProviders';
import { parseIeltsScoreResult, partialIeltsScore, type IeltsScoreResult } from './ieltsScoreResult';

type StreamLine =
  | { type: 'partial'; fields: Record<string, unknown> }
  | { type: 'done'; text: string }
  | { type: 'error'; error: string };

/**
 * The score, or null when the examiner's answer couldn't be read. `onPartial`
 * gets the bands as soon as they're in, then the feedback as it's written.
 */
export async function scoreIeltsWriting(
  params: Record<string, unknown>,
  opts: { signal: AbortSignal; onPartial: (score: IeltsScoreResult) => void },
): Promise<IeltsScoreResult | null> {
  const essay = typeof params.essay === 'string' ? params.essay : '';
  const res = await request.post<StreamLine | { text: string }>('/ai-ielts-writing', { ...params, stream: true }, {
    signal: opts.signal,
    timeout: AI_TIMEOUT_MS,
    onLine: (line) => {
      const l = line as StreamLine;
      const score = l.type === 'partial' && partialIeltsScore(l.fields, essay);
      if (score) opts.onPartial(score);
    },
  });
  // A server from before streaming answers in one piece, with no `type`.
  if (!('type' in res) || res.type === 'done') return parseIeltsScoreResult(res.text, essay);
  throw new ApiError(502, res.type === 'error' ? res.error : 'The answer stopped part way.');
}
