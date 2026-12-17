import { useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { speakingQuestions, type SpeakingQuestion } from '../../data/englishSpeaking';
import { DEFAULT_WRITING_TEMPLATES } from '../../lib/writingTemplates';
import { openInVoca } from './widgetBridge';
import { glass } from './widgetStyles';
import { MAX_TEXT, useWidgetImprove } from './useWidgetImprove';
import { WidgetCorrections } from './WidgetCorrections';

// The page's default template — general fixes, with a reason for each.
const TEMPLATE = DEFAULT_WRITING_TEMPLATES[0];
const SHOWN_CORRECTIONS = 4;

/** Something to write about: an everyday question, so there's no blank page. */
function pick(not?: string): SpeakingQuestion {
  const pool = speakingQuestions.filter((q) => q.id !== not);
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * The plan's writing exercise: a few sentences on a prompt, sent through
 * Improve Writing. The Improve tab (WidgetImprove) takes your own text.
 */
export function WidgetWriting() {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });
  const [q, setQ] = useState(() => pick());
  const [text, setText] = useState('');
  const { submit, reset, option, corrections, error, loading, signedOut, locked } = useWidgetImprove();

  const next = () => {
    reset();
    setQ(pick(q.id));
    setText('');
  };

  // The page takes the text in its deep link, so nothing typed here is lost —
  // and it has the free ChatGPT route for accounts without Pro.
  const openPage = () => openInVoca(
    `/writing/improve?${new URLSearchParams({ template: TEMPLATE.id, ...(text.trim() ? { text: text.trim() } : {}) })}`,
  );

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
            <WidgetCorrections corrections={corrections} limit={SHOWN_CORRECTIONS} />
          </>
        ) : (
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, MAX_TEXT))}
            onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); void submit(text, TEMPLATE); } }}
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
            <button type="button" onClick={reset} className={glass.link}>{t('writing.edit')}</button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => void submit(text, TEMPLATE)}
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
