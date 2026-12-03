import { useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { getLearnLanguage, getMotherLanguage } from '../../lib/languages';
import { normalizeQuery } from '../../lib/wordSearch';
import { recentCachedWords } from '../../lib/wordService';
import { useWidgetLookup } from './useWidgetLookup';
import { WidgetWordCard } from './WidgetWordCard';

const chip = 'px-2.5 py-1 rounded-full bg-bg-tertiary text-xs font-semibold text-text-secondary hover:text-accent-cyan cursor-pointer';

/** Look a word up and read it right in the card. */
export function WidgetSearch() {
  const intl = useIntl();
  const [input, setInput] = useState('');
  const [query, setQuery] = useState<string | null>(null);
  const [recent] = useState(() => recentCachedWords(8).reverse());
  const { result, failed, loading } = useWidgetLookup(query);

  const search = (text: string) => {
    const word = normalizeQuery(text);
    if (!word) return;
    setInput(word);
    setQuery(word);
  };

  return (
    <div className="space-y-4">
      <form
        onSubmit={(e) => { e.preventDefault(); search(input); }}
        className="flex items-center gap-2 px-3 py-2.5 rounded-2xl border-2 border-border bg-bg-tertiary/50 focus-within:border-accent-cyan/60"
      >
        <Icon icon="lucide:search" width={16} className="text-text-muted shrink-0" />
        <input
          autoFocus
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={intl.formatMessage({ id: 'common.searchPlaceholder' }, { learn: getLearnLanguage(), mother: getMotherLanguage() })}
          className="flex-1 min-w-0 bg-transparent outline-none text-sm text-text-primary placeholder:text-text-muted"
        />
        {input && (
          <button
            type="button"
            onClick={() => { setInput(''); setQuery(null); }}
            aria-label={intl.formatMessage({ id: 'widget.clear' })}
            className="text-text-muted hover:text-text-primary cursor-pointer"
          >
            <Icon icon="lucide:x" width={15} />
          </button>
        )}
      </form>

      {!query && recent.length > 0 && (
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-text-muted">{intl.formatMessage({ id: 'widget.recent' })}</p>
          <div className="flex flex-wrap gap-1.5">
            {recent.map((w) => (
              <button key={w.word} type="button" onClick={() => search(w.word)} className={chip}>
                {w.headword ?? w.word}
              </button>
            ))}
          </div>
        </div>
      )}

      {loading && <p className="text-sm text-text-muted text-center">{intl.formatMessage({ id: 'widget.loading' })}</p>}
      {failed && <p className="text-sm text-text-muted text-center">{intl.formatMessage({ id: 'widget.lookupFailed' }, { word: query })}</p>}
      {result?.kind === 'found' && <WidgetWordCard data={result.data} />}
      {result?.kind === 'unknown' && (
        <div className="space-y-2 text-sm text-text-muted text-center">
          <p>{intl.formatMessage({ id: 'widget.notAWord' }, { word: result.word })}</p>
          {result.suggestions.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-1.5">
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
