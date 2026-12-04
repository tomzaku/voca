import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { ieltsWritingQuestions, type IeltsWritingQuestion } from '../../data/ieltsWriting';
import { useAuth } from '../../hooks/useAuth';
import { useIsPro } from '../../hooks/useProStatus';
import { IELTS_MIN_TO_SCORE, wordCount } from '../../hooks/useIeltsWritingScore';
import { callAiAction } from '../../lib/aiProviders';
import { ApiError } from '../../lib/api';
import { saveIeltsSubmission } from '../../lib/ieltsSubmissionsApi';
import { parseIeltsScoreResult, type IeltsScoreResult } from '../../lib/ieltsScoreResult';
import { openInVoca } from './widgetBridge';
import { glass } from './widgetStyles';
import { usePlanTick } from './usePlanTick';

// The page's own cap (IeltsWritingPage's MAX_ESSAY).
const MAX_ESSAY = 8000;

/** A different prompt from the bank, either task. */
function pick(not?: string): IeltsWritingQuestion {
  const pool = ieltsWritingQuestions.filter((q) => q.id !== not);
  return pool[Math.floor(Math.random() * pool.length)];
}

/** Same banding as the page's scores. */
function bandColor(band: number): string {
  if (band >= 7) return 'text-accent-green';
  if (band >= 5.5) return 'text-accent-yellow';
  return 'text-accent-red';
}

/**
 * IELTS Writing in the card: one prompt at a time, written in place with a
 * word count, then the same examiner-style score the page gives — saved to
 * the same history. A band coming back is the session, so that's the tick;
 * a draft alone isn't. Errors are an inline note: the widget has no toaster
 * for useIeltsWritingScore to report to, so this calls the same API itself.
 */
export function WidgetIeltsWriting() {
  const intl = useIntl();
  const t = (id: string, values?: Record<string, string | number>) => intl.formatMessage({ id }, values);
  const onDone = usePlanTick('ielts-writing');
  const { user, loading: authLoading } = useAuth();
  const { isPro, loading: proLoading } = useIsPro();
  const [q, setQ] = useState(() => pick());
  const [essay, setEssay] = useState('');
  const [result, setResult] = useState<IeltsScoreResult | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [scoring, setScoring] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  useEffect(() => () => abortRef.current?.abort(), []);

  const signedOut = !authLoading && !user;
  const locked = !signedOut && !proLoading && !isPro;
  const words = wordCount(essay);

  const score = async () => {
    if (locked || signedOut || words < IELTS_MIN_TO_SCORE) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setScoring(true);
    setNote(null);
    try {
      const raw = await callAiAction(
        'ielts_writing',
        { task: q.task, prompt: q.prompt, dataDescription: q.dataDescription ?? undefined, essay: essay.trim() },
        { signal: controller.signal },
      );
      const parsed = parseIeltsScoreResult(raw);
      if (!parsed) { setNote(t('writing.ieltsParseFailed')); return; }
      setResult(parsed);
      onDone();
      try {
        await saveIeltsSubmission({ questionId: q.id, essay: essay.trim(), ...parsed });
      } catch {
        setNote(t('writing.ieltsSaveFailed'));
      }
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      setNote(err instanceof ApiError ? err.message : t('writing.aiUnreachable'));
    } finally {
      if (abortRef.current === controller) setScoring(false);
    }
  };

  const next = () => {
    abortRef.current?.abort();
    setScoring(false);
    setQ(pick(q.id));
    setEssay('');
    setResult(null);
    setNote(null);
  };

  const bands: [string, number][] = result ? [
    [q.task === 1 ? 'writing.ieltsTaskAchievement' : 'writing.ieltsTaskResponse', result.bandTask],
    ['writing.ieltsCoherence', result.bandCoherence],
    ['writing.ieltsLexical', result.bandLexical],
    ['writing.ieltsGrammar', result.bandGrammar],
  ] : [];

  return (
    <div className="h-full flex flex-col gap-2">
      <div className="flex items-start gap-1.5">
        <div className="flex-1 min-w-0 space-y-0.5">
          <p className={glass.heading}>
            {t(q.task === 1 ? 'writing.ieltsTask1Short' : 'writing.ieltsTask2Short')}
            {' · '}
            {t('writing.ieltsPromptLimits', { minWords: q.minWords, minutes: q.timeMinutes })}
          </p>
          <p className="text-[13px] font-semibold leading-snug">{q.prompt}</p>
        </div>
        <button type="button" onClick={next} className={`shrink-0 ${glass.tool}`} aria-label={t('writing.ieltsNewQuestion')} title={t('writing.ieltsNewQuestion')}>
          <Icon icon="lucide:shuffle" width={15} />
        </button>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-2">
        {/* Task 1's chart doesn't fit a card; its description in words does. */}
        {q.dataDescription && <p className="text-[12px] leading-snug text-white/70 line-clamp-3" title={q.dataDescription}>{q.dataDescription}</p>}

        {result ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <div className="text-center shrink-0">
                <div className={`text-2xl font-bold tabular-nums ${bandColor(result.bandOverall)}`}>{result.bandOverall.toFixed(1)}</div>
                <div className="text-[9px] uppercase tracking-wide text-white/60">{t('writing.ieltsOverallBand')}</div>
              </div>
              <p className="text-[12px] leading-snug text-white/80">{result.summary}</p>
            </div>
            <div className="grid grid-cols-4 gap-1">
              {bands.map(([id, band]) => (
                <div key={id} className={`px-1 py-1 text-center ${glass.field}`}>
                  <div className={`text-[13px] font-bold tabular-nums ${bandColor(band)}`}>{band.toFixed(1)}</div>
                  <div className="text-[9px] text-white/60 truncate">{t(id)}</div>
                </div>
              ))}
            </div>
            {result.improvements.length > 0 && (
              <div>
                <p className={glass.heading}>{t('writing.ieltsToImprove')}</p>
                <ul className="mt-0.5 space-y-0.5">
                  {result.improvements.slice(0, 3).map((s, i) => (
                    <li key={i} className="text-[12px] leading-snug text-white/80">• {s}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : (
          <textarea
            value={essay}
            onChange={(e) => { setEssay(e.target.value.slice(0, MAX_ESSAY)); setNote(null); }}
            placeholder={t('writing.ieltsEssayPlaceholder')}
            aria-label={t('writing.ieltsEssayPlaceholder')}
            disabled={scoring}
            className={`flex-1 min-h-[5rem] w-full px-2.5 py-1.5 resize-none outline-none text-[13px] leading-relaxed text-white placeholder:text-white/55 disabled:opacity-60 ${glass.field}`}
          />
        )}
        {note && <p className="text-xs text-white/75">{note}</p>}
        {signedOut && <p className={glass.muted}>{t('writing.ieltsSignInPro')}</p>}
        {locked && <p className={glass.muted}>{t('writing.ieltsProFeature')}</p>}
      </div>

      <div className="flex items-center gap-1.5">
        {result ? (
          <button type="button" onClick={() => setResult(null)} className={glass.link}>{t('writing.edit')}</button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => void score()}
              disabled={scoring || locked || signedOut || words < IELTS_MIN_TO_SCORE}
              title={words < IELTS_MIN_TO_SCORE ? t('writing.ieltsWriteMore') : undefined}
              className={`flex items-center gap-1.5 px-3 py-1.5 disabled:opacity-60 ${glass.pill}`}
            >
              <Icon icon={scoring ? 'lucide:loader-circle' : 'lucide:award'} width={14} className={scoring ? 'animate-spin' : ''} />
              {t(scoring ? 'writing.ieltsScoring' : 'widget.ieltsWriting.score')}
            </button>
            <span className={`text-[11px] tabular-nums ${words < q.minWords ? 'text-white/55' : 'text-accent-green'}`}>
              {t('widget.ieltsWriting.words', { count: words, minWords: q.minWords })}
            </span>
          </>
        )}
        <span className="flex-1" />
        <button type="button" onClick={() => openInVoca('/writing/ielts')} className={glass.link}>{t('widget.openWord')}</button>
      </div>
    </div>
  );
}
