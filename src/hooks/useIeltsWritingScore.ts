import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useIntl } from 'react-intl';
import { useAuth } from './useAuth';
import { useIsPro } from './useProStatus';
import { ApiError } from '../lib/api';
import { saveIeltsSubmission, type IeltsSubmission } from '../lib/ieltsSubmissionsApi';
import { ieltsScoreParams } from '../lib/ieltsWritingTask';
import type { IeltsScoreResult } from '../lib/ieltsScoreResult';
import { scoreIeltsWriting } from '../lib/ieltsWritingApi';
import type { IeltsWritingQuestion } from '../data/ieltsWriting';
import { keepFixes } from './useMistakes';
import { finishPlanTask } from './useCourse';
import { proToast } from '../lib/proToast';

// Scoring an IELTS essay, headless — the Writing page's IELTS tab and the
// world's exam hall both mark through this. It's a paid Pro action: a locked
// account gets a nudge instead of a call, the score is saved to the user's
// history, and every failure is a toast because the learner is waiting on it.

/** Below this many words there's nothing for an examiner to mark. */
export const IELTS_MIN_TO_SCORE = 20;

export function wordCount(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

/**
 * `onSaved` gets each essay once it's in the learner's history. While `scoring`,
 * `result` is what's written so far: the bands first, then the feedback.
 */
export function useIeltsWritingScore(onSaved?: (s: IeltsSubmission) => void) {
  const intl = useIntl();
  const { user } = useAuth();
  const { isPro, loading: proLoading } = useIsPro();
  const locked = !proLoading && !isPro;
  const [result, setResult] = useState<IeltsScoreResult | null>(null);
  const [scoring, setScoring] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  /** Resolves to the finished score, or null when there isn't one (it has said why). */
  const score = async (question: IeltsWritingQuestion, essay: string): Promise<IeltsScoreResult | null> => {
    if (locked) {
      proToast(intl.formatMessage({ id: user ? 'writing.ieltsProFeature' : 'writing.ieltsSignInPro' }));
      return null;
    }
    if (wordCount(essay) < IELTS_MIN_TO_SCORE) { toast.error(intl.formatMessage({ id: 'writing.ieltsWriteMore' })); return null; }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setScoring(true);
    setResult(null);
    try {
      const parsed = await scoreIeltsWriting(ieltsScoreParams(question, essay), {
        signal: controller.signal,
        onPartial: (soFar) => { if (!controller.signal.aborted) setResult(soFar); },
      });
      if (controller.signal.aborted) return null;
      setResult(parsed);
      if (!parsed) { toast.error(intl.formatMessage({ id: 'writing.ieltsParseFailed' })); return null; }
      keepFixes(user?.id ?? '', parsed.fixes ?? [], 'writing');
      finishPlanTask('ielts-writing');
      try {
        const saved = await saveIeltsSubmission({ questionId: question.id, essay: essay.trim(), ...parsed });
        onSaved?.(saved);
      } catch {
        toast(intl.formatMessage({ id: 'writing.ieltsSaveFailed' }), { icon: '⚠️' });
      }
      return parsed;
    } catch (err) {
      if (controller.signal.aborted) return null;
      // Bands without the rest were never saved, so they don't stay up as a score.
      setResult(null);
      if (err instanceof ApiError) toast.error(err.message);
      else toast.error(intl.formatMessage({ id: 'writing.aiUnreachable' }));
      return null;
    } finally {
      if (abortRef.current === controller) setScoring(false);
    }
  };

  return { score, scoring, result, locked };
}
