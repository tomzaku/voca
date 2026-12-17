import { useEffect, useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { useAuth } from '../../hooks/useAuth';
import { allTemplates, useWritingTemplates, type AnyWritingTemplate } from '../../hooks/useWritingTemplates';
import { diffOption } from '../../lib/textDiff';
import { onMacMessage } from '../apps/macApp';
import { copyText } from './copyText';
import { MAX_TEXT, useWidgetImprove } from './useWidgetImprove';
import { openInVoca } from './widgetBridge';
import { WidgetCorrections } from './WidgetCorrections';
import { glass, noScrollbar } from './widgetStyles';

/** The improved text with what's new lit and what's gone struck through. */
function Changes({ original, revised }: { original: string; revised: string }) {
  const parts = useMemo(() => diffOption(original, revised), [original, revised]);
  return parts.map((part, i) => (
    part.removed ? <span key={i} className="text-white/45 line-through">{part.value}</span>
      : part.added ? <span key={i} className="rounded px-0.5 bg-accent-green/20 text-accent-green">{part.value}</span>
      : <span key={i}>{part.value}</span>
  ));
}

/** `?text=` fills the box and `&autoAnswer=true` improves it at once, as on /writing/improve. */
function fromUrl() {
  const params = new URLSearchParams(window.location.search);
  return { text: (params.get('text') ?? '').slice(0, MAX_TEXT), auto: params.get('autoAnswer') === 'true' };
}

/** So reloading the page doesn't pay for the same answer again. */
function forgetUrlText() {
  const url = new URL(window.location.href);
  url.searchParams.delete('text');
  url.searchParams.delete('autoAnswer');
  window.history.replaceState(window.history.state, '', url);
}

/**
 * The learner's own writing, improved: paste it (or have the Mac app hand over
 * what was selected), pick a template, copy the result. The Writing tab is the
 * other one, a plan exercise that gives you something to write about.
 */
export function WidgetImprove() {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });
  const { user } = useAuth();
  const custom = useWritingTemplates((s) => s.custom);
  const templates = useMemo(() => allTemplates(custom), [custom]);
  const [templateId, setTemplateId] = useState(templates[0].id);
  const template = templates.find((x) => x.id === templateId) ?? templates[0];
  const [text, setText] = useState(() => fromUrl().text);
  // Text handed to us to improve straight away, once we know who's asking.
  const [handed, setHanded] = useState(() => { const { text: first, auto } = fromUrl(); return auto && first ? first : null; });
  const [plain, setPlain] = useState(false);
  const [copied, setCopied] = useState(false);
  const { submit, reset, option, source, corrections, error, loading, ready, signedOut, locked } = useWidgetImprove();

  useEffect(() => {
    // The built-in and cached templates stand in when this fails.
    if (user) void useWritingTemplates.getState().fetchMine().catch(() => {});
  }, [user]);

  useEffect(() => onMacMessage((message) => {
    if (message.type !== 'improve') return;
    const next = message.text.slice(0, MAX_TEXT);
    reset();
    setText(next);
    setHanded(next);
  }));

  useEffect(() => {
    if (!handed || !ready) return;
    setHanded(null);
    // Signed out, the address keeps the text: signing in reloads the page, which picks it up.
    if (signedOut || locked) return;
    forgetUrlText();
    void submit(handed, template);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handed, ready]);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(timer);
  }, [copied]);

  // With an answer showing, another template rewrites the same text.
  const choose = (next: AnyWritingTemplate) => {
    setTemplateId(next.id);
    if (option && next.id !== templateId) void submit(source, next);
  };

  const clear = () => { reset(); setText(''); };

  const openPage = () => openInVoca(
    `/writing/improve?${new URLSearchParams({ template: template.id, ...(text.trim() ? { text: text.trim() } : {}) })}`,
  );

  return (
    <div className="h-full flex flex-col gap-2">
      <div className="shrink-0 flex gap-1.5 overflow-x-auto" style={noScrollbar} role="group" aria-label={t('writing.template')}>
        {templates.map((x) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={x.id === template.id}
            disabled={loading}
            onClick={() => choose(x)}
            className={`shrink-0 px-2.5 py-0.5 rounded-full text-xs cursor-pointer disabled:cursor-default ${
              x.id === template.id ? 'bg-white/20 text-white' : 'bg-white/[0.08] text-white/65 hover:text-white'
            }`}
          >
            {'isDefault' in x ? t(x.nameId) : x.name}
          </button>
        ))}
      </div>

      {option ? (
        <div className={`flex-1 min-h-0 overflow-y-auto space-y-3 ${loading ? 'opacity-50' : ''}`}>
          <div className={`px-2.5 py-2 ${glass.field}`}>
            <div className="flex items-center gap-1 mb-1">
              <p className={`flex-1 ${glass.heading}`}>{t('widget.writing.improved')}</p>
              <button
                type="button"
                aria-pressed={!plain}
                onClick={() => setPlain(!plain)}
                title={t('widget.improve.showChanges')}
                aria-label={t('widget.improve.showChanges')}
                className={`${glass.tool} ${plain ? '' : 'bg-white/[0.14]'}`}
              >
                <Icon icon="lucide:diff" width={14} />
              </button>
            </div>
            <p className="text-[13px] leading-relaxed whitespace-pre-wrap select-text">
              {plain ? option.text : <Changes original={source} revised={option.text} />}
            </p>
          </div>
          <WidgetCorrections corrections={corrections} />
        </div>
      ) : (
        <textarea
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX_TEXT))}
          onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); void submit(text, template); } }}
          placeholder={t('writing.inputPlaceholder')}
          aria-label={t('writing.inputPlaceholder')}
          disabled={loading}
          className={`flex-1 min-h-[4.5rem] w-full px-2.5 py-1.5 resize-none outline-none text-[13px] leading-relaxed text-white placeholder:text-white/55 disabled:opacity-60 ${glass.field}`}
        />
      )}

      {error && <p className="text-xs text-white/75">{error}</p>}
      {signedOut && <p className={glass.muted}>{t('writing.improveSignInPro')}</p>}
      {locked && <p className={glass.muted}>{t('writing.improveProFeature')}</p>}

      <div className="shrink-0 flex items-center gap-2">
        {option && !loading ? (
          <>
            <button
              type="button"
              onClick={() => void copyText(option.text).then(setCopied)}
              className={`flex items-center gap-1.5 px-3 py-1.5 ${glass.pill}`}
            >
              <Icon icon={copied ? 'lucide:check' : 'lucide:copy'} width={14} />
              {t(copied ? 'writing.copied' : 'writing.copy')}
            </button>
            <button type="button" onClick={reset} className={glass.link}>{t('writing.edit')}</button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => void submit(text, template)}
            disabled={loading || !text.trim() || !ready || locked || signedOut}
            className={`flex items-center gap-1.5 px-3 py-1.5 disabled:opacity-60 ${glass.pill}`}
          >
            <Icon icon={loading ? 'lucide:loader-circle' : 'lucide:sparkles'} width={14} className={loading ? 'animate-spin' : ''} />
            {t(loading ? 'writing.improving' : 'writing.improve')}
          </button>
        )}
        {text && !loading && (
          <button type="button" onClick={clear} className={glass.link}>{t('widget.clear')}</button>
        )}
        <span className="flex-1" />
        <button type="button" onClick={openPage} className={glass.link}>{t('widget.openWord')}</button>
      </div>
    </div>
  );
}
