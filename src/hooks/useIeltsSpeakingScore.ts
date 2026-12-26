import { useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useIntl } from 'react-intl';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { IeltsConversation } from '../data/englishIelts';
import { ApiError } from '../lib/api';
import { scoreIeltsSpeaking, type SpeakingScore } from '../lib/ieltsSpeakingApi';
import { bandRange, type SpokenRun } from '../lib/ieltsSpeakingScore';
import { settleFixes } from '../lib/mistakes';
import { proToast } from '../lib/proToast';
import { safeLocalStorage } from '../lib/safeStorage';
import { useAuth } from './useAuth';
import { useIeltsResults } from './useIeltsResults';
import { keepFixes } from './useMistakes';
import { useIsPro } from './useProStatus';

// Marking an IELTS Speaking run, headless — the Speak page and the world's
// stage both score through this. Pro, like Writing's bands; every failure is a
// toast because the learner is waiting on it.

export interface SavedSpeakingScore {
  score: SpeakingScore;
  pronunciation: number | null;
  /** Epoch ms. */
  at: number;
  /** The time before, when the same questions were answered: its bands, and whether its mistakes came back. */
  before?: Pick<SpeakingScore, 'bandFluency' | 'bandLexical' | 'bandGrammar'> & { fixes: ReturnType<typeof settleFixes> };
}

const KEEP = 60;
/** A score from another device can wait: this only says how the last time went. */
const AN_HOUR = 3_600_000;

/**
 * The last score for each conversation, with how it compared to the one
 * before. The bands themselves follow the learner about (useIeltsResults);
 * this is what only the device that heard both can say. Per account: a shared
 * computer mustn't show one learner another's.
 */
const useScores = create<{ scores: Record<string, SavedSpeakingScore>; save: (key: string, s: SavedSpeakingScore) => void }>()(
  persist(
    (set) => ({
      scores: {},
      save: (key, s) => set((st) => ({
        scores: Object.fromEntries(Object.entries({ ...st.scores, [key]: s }).sort((a, b) => b[1].at - a[1].at).slice(0, KEEP)),
      })),
    }),
    { name: 'voca-ielts-speaking-scores', storage: createJSONStorage(() => safeLocalStorage) },
  ),
);

export function useIeltsSpeakingScore(conversationId: string, part: IeltsConversation['part'], { compare = true, mock }: {
  /** Off where the questions weren't the same ones as last time (a whole mock test). */
  compare?: boolean;
  /** The four-skill mock test this is part of. */
  mock?: string;
} = {}) {
  const intl = useIntl();
  const { user } = useAuth();
  const { isPro, loading: proLoading } = useIsPro();
  const locked = !proLoading && !isPro;
  const key = `${user?.id ?? ''}:${conversationId}`;
  const here = useScores((s) => s.scores[key]) ?? null;
  const { results, record } = useIeltsResults({ freshFor: AN_HOUR });
  const last = useMemo(() => {
    const newest = results.find((r) => r.skill === 'speaking' && r.itemId === conversationId && r.feedback);
    // Marked on another device since: that one's the last.
    return newest?.feedback && newest.at > (here?.at ?? 0) ? { ...newest.feedback, at: newest.at } : here;
  }, [results, conversationId, here]);
  const [result, setResult] = useState<SavedSpeakingScore | null>(null);
  const [scoring, setScoring] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  useEffect(() => () => abortRef.current?.abort(), []);

  const score = async (run: SpokenRun) => {
    if (locked) {
      proToast(intl.formatMessage({ id: user ? 'writing.ieltsProFeature' : 'writing.ieltsSignInPro' }));
      return;
    }
    if (!run.enough) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setScoring(true);
    try {
      const prev = compare ? last?.score : undefined;
      const at = Date.now();
      const saveable = (marked: SpeakingScore): SavedSpeakingScore => ({
        score: marked, pronunciation: run.pronunciation, at,
        ...(prev && { before: {
          bandFluency: prev.bandFluency, bandLexical: prev.bandLexical, bandGrammar: prev.bandGrammar,
          fixes: settleFixes(prev.fixes, run.turns.map((t) => t.answer).join(' ')),
        } }),
      });
      // While `scoring`, `result` is what's written so far: the bands first.
      const marked = await scoreIeltsSpeaking(part, run.turns, controller.signal, (soFar) => {
        if (!controller.signal.aborted) setResult(saveable(soFar));
      });
      if (controller.signal.aborted) return;
      const saved = saveable(marked);
      setResult(saved);
      useScores.getState().save(key, saved);
      record([{
        skill: 'speaking', itemId: conversationId, at, band: bandRange(marked),
        feedback: { score: marked, pronunciation: run.pronunciation }, ...(mock && { mock }),
      }]);
      keepFixes(user?.id ?? '', marked.fixes);
    } catch (err) {
      if (controller.signal.aborted) return;
      // Bands without the rest were never saved, so they don't stay up as a score.
      setResult(null);
      toast.error(err instanceof ApiError ? err.message : intl.formatMessage({ id: 'writing.aiUnreachable' }));
    } finally {
      if (abortRef.current === controller) setScoring(false);
    }
  };

  /** A new run: the old one's bands aren't its. */
  const reset = () => { abortRef.current?.abort(); abortRef.current = null; setResult(null); setScoring(false); };

  return { score, scoring, result, last, locked, reset };
}
export type IeltsSpeakingScoring = ReturnType<typeof useIeltsSpeakingScore>;
