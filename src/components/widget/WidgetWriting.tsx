import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { speakingQuestions, type SpeakingQuestion } from '../../data/englishSpeaking';
import { useAuth } from '../../hooks/useAuth';
import { useIsPro } from '../../hooks/useProStatus';
import { useWritingPrefs, WRITING_CORRECTION_CATEGORIES, type WritingCorrectionCategory } from '../../hooks/useWritingPrefs';
import { ApiError } from '../../lib/api';
import { improveWriting, type ImproveWritingOption } from '../../lib/improveWritingApi';
import { CATEGORY_CONFIG } from '../../lib/learningCategories';
import { DEFAULT_WRITING_TEMPLATES } from '../../lib/writingTemplates';
import { openInVoca } from './widgetBridge';
import { glass } from './widgetStyles';
import { usePlanTick } from './usePlanTick';

// The page's own cap (ImproveWritingPage's MAX_TEXT); a card wants far less.
const MAX_TEXT = 6000;
// The page's default template — general fixes, with a reason for each.
const TEMPLATE = DEFAULT_WRITING_TEMPLATES[0];
const SHOWN_CORRECTIONS = 4;

/** Something to write about: an everyday question, so there's no blank page. */
function pick(not?: string): SpeakingQuestion {
  const pool = speakingQuestions.filter((q) => q.id !== not);
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * Improve Writing in the card: a few sentences on a prompt, sent through the
 * same `ai-improve-writing` call the page makes, with the learner's own
 * correction prefs. Feedback coming back is the session, so that's the tick.
 * Errors are an inline note — the widget has no toaster for the page's hook
 * to report to, which is why this calls the API module itself.
 */
export function WidgetWriting() {
  const intl = useIntl();
  const t = (id: string, values?: Record<string, string | number>) => intl.formatMessage({ id }, values);
  const onDone = usePlanTick('improve-writing');
  const { user, loading: authLoading } = useAuth();
  const { isPro, loading: proLoading } = useIsPro();
  const visibleCategories = useWritingPrefs((s) => s.visibleCategories);
  const [q, setQ] = useState(() => pick());
  const [text, setText] = useState('');
  const [option, setOption] = useState<ImproveWritingOption | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  useEffect(() => () => abortRef.current?.abort(), []);

  const signedOut = !authLoading && !user;
  const locked = !signedOut && !proLoading && !isPro;

  const submit = async () => {
    const submitted = text.trim();
    if (!submitted || locked || signedOut) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setLoading(true);
    setError(null);
    try {
      // One option: the card only has room to show one.
      const res = await improveWriting(
        {
          instructions: TEMPLATE.instructions,
          text: submitted,
          categories: WRITING_CORRECTION_CATEGORIES.filter((c) => visibleCategories[c]),
          optionCount: 1,
        },
        { signal: controller.signal },
      );
      const first = res.options[0];
      if (!first) { setError(t('writing.aiUnreachable')); return; }
      setOption(first);
      onDone();
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      setError(err instanceof ApiError ? err.message : t('writing.aiUnreachable'));
    } finally {
      if (abortRef.current === controller) setLoading(false);
    }
  };

  const next = () => {
    abortRef.current?.abort();
    setLoading(false);
    setQ(pick(q.id));
    setText('');
    setOption(null);
    setError(null);
  };

  // The page takes the text in its deep link, so nothing typed here is lost —
  // and it has the free ChatGPT route for accounts without Pro.
  const openPage = () => openInVoca(
    `/writing/improve?${new URLSearchParams({ template: TEMPLATE.id, ...(text.trim() ? { text: text.trim() } : {}) })}`,
  );

  // Only the kinds of change the learner chose to see, as on the page.
  const corrections = option?.corrections.filter((c) => visibleCategories[c.category as WritingCorrectionCategory]) ?? [];

  return (
    <div className="h-full flex flex-col gap-2">
      <div className="flex items-start gap-1.5">
        <div className="flex-1 min-w-0">
          <p className={glass.heading}>{t('widget.writing.prompt')}</p>
          <p className="text-sm font-semibold leading-snug">{q.question}</p>
        </div>
        <button type="button" onClick={next} className={`shrink-0 ${glass.tool}`} aria-label={t('writing.ieltsNewQuestion')} title={t('writing.ieltsNewQuestion')}>
          <Icon icon="lucide:shuffle" width={15} />
        </button>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-2">
        {option ? (
          <>
            <div className={`px-2.5 py-1.5 ${glass.field}`}>
              <p className="text-[11px] text-white/65">{t('widget.writing.improved')}</p>
              <p className="text-[13px] leading-relaxed whitespace-pre-wrap">{option.text}</p>
            </div>
            {corrections.length > 0 && (
              <div className="space-y-1.5">
                <p className={glass.heading}>{t('writing.whatChanged')}</p>
                {corrections.slice(0, SHOWN_CORRECTIONS).map((c, i) => (
                  <div key={i} className="text-[12px] leading-snug">
                    <p>
                      {c.original && <span className="text-white/55 line-through">{c.original}</span>}
                      {c.original && <span className="text-white/45"> → </span>}
                      <span className={`font-semibold ${CATEGORY_CONFIG[c.category].color}`}>{c.corrected}</span>
                    </p>
                    {c.explanation && <p className="text-white/65">{c.explanation}</p>}
                  </div>
                ))}
                {corrections.length > SHOWN_CORRECTIONS && (
                  <p className="text-[11px] text-white/55">{t('widget.writing.moreChanges', { count: corrections.length - SHOWN_CORRECTIONS })}</p>
                )}
              </div>
            )}
          </>
        ) : (
          <textarea
            value={text}
            onChange={(e) => { setText(e.target.value.slice(0, MAX_TEXT)); setError(null); }}
            onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); void submit(); } }}
            placeholder={t('widget.writing.placeholder')}
            aria-label={t('widget.writing.placeholder')}
            disabled={loading}
            className={`flex-1 min-h-[4.5rem] w-full px-2.5 py-1.5 resize-none outline-none text-[13px] leading-relaxed text-white placeholder:text-white/55 disabled:opacity-60 ${glass.field}`}
          />
        )}
        {error && <p className="text-xs text-white/75">{error}</p>}
        {signedOut && <p className={glass.muted}>{t('writing.improveSignInPro')}</p>}
        {locked && <p className={glass.muted}>{t('writing.improveProFeature')}</p>}
      </div>

      <div className="flex items-center gap-1.5">
        {option ? (
          <>
            <span className="flex items-center gap-1 text-[12px] text-accent-green">
              <Icon icon="lucide:circle-check" width={14} /> {t('widget.writing.done')}
            </span>
            <button type="button" onClick={() => setOption(null)} className={glass.link}>{t('writing.edit')}</button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => void submit()}
            disabled={loading || !text.trim() || locked || signedOut}
            className={`flex items-center gap-1.5 px-3 py-1.5 disabled:opacity-60 ${glass.pill}`}
          >
            <Icon icon={loading ? 'lucide:loader-circle' : 'lucide:sparkles'} width={14} className={loading ? 'animate-spin' : ''} />
            {t(loading ? 'writing.improving' : 'writing.improve')}
          </button>
        )}
        <span className="flex-1" />
        <button type="button" onClick={openPage} className={glass.link}>{t('widget.openWord')}</button>
      </div>
    </div>
  );
}
