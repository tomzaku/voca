import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { getLearnLanguage, getMotherLanguage } from '../../lib/languages';
import { normalizeQuery } from '../../lib/wordSearch';
import { recentCachedWords } from '../../lib/wordService';
import { useWidgetLookup } from './useWidgetLookup';
import { WidgetLookupWord } from './WidgetLookupWord';
import { WidgetWordPreview } from './WidgetWordPreview';
import { glass } from './widgetStyles';
import { onMacMessage } from '../apps/macApp';

// The Mac app opens look-up on a word (`?q=`), and hands it new ones while it's open.
const firstWord = normalizeQuery(new URLSearchParams(window.location.search).get('q') ?? '') || null;

const chip = 'px-2.5 py-0.5 rounded-full bg-white/10 hover:bg-white/20 text-xs text-white/85 cursor-pointer';

/** Look a word up and read it right in the card. */
export function WidgetSearch() {
  const intl = useIntl();
  const [input, setInput] = useState(firstWord ?? '');
  const [query, setQuery] = useState<string | null>(firstWord);
  const [recent] = useState(() => recentCachedWords(8).reverse());
  const { result, failed, loading, preview } = useWidgetLookup(query);

  const search = (text: string) => {
    const word = normalizeQuery(text);
    if (!word) return;
    setInput(word);
    setQuery(word);
  };

  useEffect(() => onMacMessage((message) => {
    if (message.type !== 'look-up') return;
    const word = normalizeQuery(message.text);
    if (!word) return;
    setInput(word);
    setQuery(word);
  }), []);

  return (
    <div className="space-y-3">
      <form
        onSubmit={(e) => { e.preventDefault(); search(input); }}
        className={`flex items-center gap-2 px-2.5 py-1.5 ${glass.field}`}
      >
        <Icon icon="lucide:search" width={15} className="text-white/65 shrink-0" />
        <input
          autoFocus
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={intl.formatMessage({ id: 'common.searchPlaceholder' }, { learn: getLearnLanguage(), mother: getMotherLanguage() })}
          className="flex-1 min-w-0 bg-transparent outline-none text-[13px] text-white placeholder:text-white/55"
        />
        {input && (
          <button
            type="button"
            onClick={() => { setInput(''); setQuery(null); }}
            aria-label={intl.formatMessage({ id: 'widget.clear' })}
            className={glass.tool}
          >
            <Icon icon="lucide:x" width={14} />
          </button>
        )}
      </form>

      {!query && recent.length > 0 && (
        <div className="space-y-1.5">
          <p className={glass.heading}>{intl.formatMessage({ id: 'widget.recent' })}</p>
          <div className="flex flex-wrap gap-1.5">
            {recent.map((w) => (
              <button key={w.word} type="button" onClick={() => search(w.word)} className={chip}>
                {w.headword ?? w.word}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading && (preview
        ? <WidgetWordPreview preview={preview} />
        : <p className={glass.muted}>{intl.formatMessage({ id: 'widget.loading' })}</p>)}
      {failed && <p className={glass.muted}>{intl.formatMessage({ id: 'widget.lookupFailed' }, { word: query })}</p>}
      {result?.kind === 'found' && <WidgetLookupWord key={result.data.word} data={result.data} onSearch={search} />}
      {result?.kind === 'unknown' && (
        <div className={`space-y-1.5 ${glass.muted}`}>
          <p>{intl.formatMessage({ id: 'widget.notAWord' }, { word: result.word })}</p>
          {result.suggestions.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span>{intl.formatMessage({ id: 'widget.didYouMean' })}</span>
              {result.suggestions.map((s) => (
                <button key={s} type="button" onClick={() => search(s)} className={chip}>{s}</button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
