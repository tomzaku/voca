import { useEffect, useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { useAuth } from '../../hooks/useAuth';
import { allTemplates, useWritingTemplates, type AnyWritingTemplate } from '../../hooks/useWritingTemplates';
import { canReplace, onMacMessage, tellMac } from '../apps/macApp';
import { copyText } from './copyText';
import { ImproveChanges } from './ImproveChanges';
import { ImproveMore } from './ImproveMore';
import { MAX_TEXT, useWidgetImprove } from './useWidgetImprove';
import { openInVoca } from './widgetBridge';
import { WidgetCorrections } from './WidgetCorrections';
import { glass, noScrollbar } from './widgetStyles';

/** `?text=` fills the box and `&autoAnswer=true` improves it at once, as on /writing/improve. */
function fromUrl() {
  const params = new URLSearchParams(window.location.search);
  return {
    text: (params.get('text') ?? '').slice(0, MAX_TEXT),
    auto: params.get('autoAnswer') === 'true',
    editable: params.get('editable') === '1',
  };
}

/** So reloading the page doesn't pay for the same answer again. */
function forgetUrlText() {
  const url = new URL(window.location.href);
  url.searchParams.delete('text');
  url.searchParams.delete('autoAnswer');
  url.searchParams.delete('editable');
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
  // Text selected in a text box in another app can be put back there (the Mac app only).
  const [fromSelection, setFromSelection] = useState(() => fromUrl().auto && fromUrl().editable);
  const [copied, setCopied] = useState(false);
  const { submit, reset, option, draft, source, corrections, error, loading, ready, signedOut, locked } = useWidgetImprove();
  const shown = draft ?? option?.text;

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
    setFromSelection(message.editable === true);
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

  const clear = () => { reset(); setText(''); setFromSelection(false); };
  const replace = () => { if (option) tellMac({ type: 'replace', text: option.text }); };
  const primary = 'flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[13px] font-bold bg-white text-bg-primary hover:opacity-90 cursor-pointer';
  const secondary = 'flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-[13px] font-bold bg-white/[0.1] hover:bg-white/[0.16] cursor-pointer';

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

      {shown ? (
        <div className={`flex-1 min-h-0 overflow-y-auto space-y-3 ${loading && draft === null ? 'opacity-50' : ''}`}>
          <p className="text-[15px] leading-relaxed whitespace-pre-wrap select-text">
            {plain ? shown : <ImproveChanges original={source} revised={shown} live={draft !== null} />}
            {draft !== null && <span className="inline-block w-1.5 h-4 ml-0.5 align-middle rounded-sm bg-white/70 animate-pulse" />}
          </p>
          {draft === null && <WidgetCorrections corrections={corrections} />}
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
            {fromSelection && canReplace() && (
              <button type="button" onClick={replace} className={primary}>
                <Icon icon="lucide:replace" width={14} /> {t('widget.improve.replace')}
              </button>
            )}
            <button
              type="button"
              onClick={() => void copyText(option.text).then(setCopied)}
              className={fromSelection && canReplace() ? secondary : primary}
            >
              <Icon icon={copied ? 'lucide:check' : 'lucide:copy'} width={14} />
              {t(copied ? 'writing.copied' : 'writing.copy')}
            </button>
            <span className="flex-1" />
            <ImproveMore plain={plain} onTogglePlain={() => setPlain(!plain)} onEdit={reset} onOpen={openPage} />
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
        {text && !loading && !option && (
          <button type="button" onClick={clear} className={glass.link}>{t('widget.clear')}</button>
        )}
        {!option && (
          <>
            <span className="flex-1" />
            <button type="button" onClick={openPage} className={glass.link}>{t('widget.openWord')}</button>
          </>
        )}
      </div>
    </div>
  );
}
