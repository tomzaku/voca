import { useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { drawWords, SELECTION_MODES, type SelectionMode, type SlideSelection } from '../lib/slideFlow';

const MODE_ICONS: Record<SelectionMode, string> = {
  all: 'lucide:list',
  pick: 'lucide:list-checks',
  random: 'lucide:dices',
};

/** Quick sizes for a random set — a warm-up, a lesson, a review. */
const RANDOM_SIZES = [5, 10, 20];

/**
 * The deck's "Words" menu: present the whole list, a hand-picked part of it,
 * or a random set. Picks keep the list's order; a random set keeps its own
 * until the teacher asks for a new one.
 */
export function SlideWordsPanel({ words, selection, onChange, presented, savedTo }: {
  /** Every word the deck could show — the list as filtered on its page. */
  words: string[];
  selection: SlideSelection;
  onChange: (next: SlideSelection) => void;
  /** How many the deck presents now. */
  presented: number;
  savedTo: 'collection' | 'device';
}) {
  const intl = useIntl();
  const [query, setQuery] = useState('');
  const picked = useMemo(() => new Set(selection.picked), [selection.picked]);
  const q = query.trim().toLowerCase();
  const shown = q ? words.filter((w) => w.toLowerCase().includes(q)) : words;
  const count = Math.min(selection.count, words.length);

  const setMode = (mode: SelectionMode) => {
    if (mode === selection.mode) return;
    if (mode === 'random') {
      onChange({ ...selection, mode, drawn: drawWords(words, selection.count) });
    } else if (mode === 'pick' && !words.some((w) => picked.has(w))) {
      // Nothing picked yet: start from everything, so unticking is the work —
      // an empty pick would only fall back to the whole list anyway.
      onChange({ ...selection, mode, picked: [...words] });
    } else {
      onChange({ ...selection, mode });
    }
  };
  const toggle = (w: string) => onChange({
    ...selection,
    picked: picked.has(w) ? selection.picked.filter((p) => p !== w) : [...selection.picked, w],
  });
  // Select all / none act on what the search shows, so "find 'grand', tick
  // them all" works.
  const setShown = (on: boolean) => {
    const shownSet = new Set(shown);
    const rest = selection.picked.filter((p) => !shownSet.has(p));
    onChange({ ...selection, picked: on ? [...rest, ...shown] : rest });
  };
  const setCount = (n: number) => {
    const c = Math.min(Math.max(1, n), Math.max(1, words.length));
    onChange({ ...selection, count: c, drawn: drawWords(words, c) });
  };

  const tab = (on: boolean) =>
    `flex-1 min-w-0 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-bold transition-colors ${
      on ? 'bg-bg-card text-accent-cyan shadow-sm' : 'text-text-muted hover:text-text-primary'
    }`;

  return (
    <div data-deck-menu className="absolute right-0 top-full mt-2 z-10 w-80 max-w-[calc(100vw-2rem)] max-h-[78vh] overflow-hidden rounded-xl border border-border bg-bg-card shadow-xl p-2.5 flex flex-col gap-2.5">
      <div className="flex gap-1 p-1 rounded-lg bg-bg-tertiary shrink-0">
        {SELECTION_MODES.map((m) => (
          <button key={m} onClick={() => setMode(m)} aria-pressed={selection.mode === m} className={tab(selection.mode === m)}>
            <Icon icon={MODE_ICONS[m]} className="shrink-0" />
            <FormattedMessage id={`collections.wordsMode.${m}`} />
          </button>
        ))}
      </div>

      <p className="px-1 text-xs text-text-muted shrink-0">
        {selection.mode === 'pick' && !words.some((w) => picked.has(w)) ? (
          <FormattedMessage id="collections.wordsNonePicked" />
        ) : (
          <FormattedMessage id="collections.wordsPresenting" values={{ n: presented, total: words.length, b: (c) => <b className="text-text-primary">{c}</b> }} />
        )}
      </p>

      {selection.mode === 'pick' && (
        <>
          <label className="flex items-center gap-2 px-2.5 rounded-lg bg-bg-tertiary focus-within:ring-2 focus-within:ring-accent-cyan/30 shrink-0">
            <Icon icon="lucide:search" className="text-text-muted shrink-0" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={intl.formatMessage({ id: 'collections.slidesSearchPlaceholder' })}
              aria-label={intl.formatMessage({ id: 'collections.slidesSearch' })}
              className="flex-1 min-w-0 py-1.5 bg-transparent text-sm text-text-primary placeholder:text-text-muted focus:outline-none"
            />
          </label>
          <div className="flex items-center gap-3 px-1 text-xs font-bold shrink-0">
            <button onClick={() => setShown(true)} className="text-accent-cyan hover:underline">
              <FormattedMessage id="collections.wordsSelectAll" />
            </button>
            <button onClick={() => setShown(false)} className="text-text-muted hover:text-text-primary hover:underline">
              <FormattedMessage id="collections.wordsSelectNone" />
            </button>
          </div>
          <ul className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-0.5 -mx-1 px-1">
            {shown.map((w) => (
              <li key={w}>
                <label className="flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-sm cursor-pointer hover:bg-bg-tertiary">
                  <input type="checkbox" checked={picked.has(w)} onChange={() => toggle(w)} className="accent-[var(--color-accent-cyan)] w-4 h-4 shrink-0" />
                  <span className={`flex-1 min-w-0 truncate ${picked.has(w) ? 'font-bold text-text-primary' : 'text-text-muted'}`}>{w}</span>
                </label>
              </li>
            ))}
            {shown.length === 0 && (
              <li className="px-2 py-2 text-xs text-text-muted"><FormattedMessage id="collections.noWordsMatch" /></li>
            )}
          </ul>
        </>
      )}

      {selection.mode === 'random' && (
        <div className="flex flex-col gap-2.5 min-h-0">
          <div className="flex items-center gap-2 px-1 text-xs text-text-muted shrink-0">
            <FormattedMessage id="collections.flowHowMany" />
            <button onClick={() => setCount(count - 1)} disabled={count <= 1}
              className="w-6 h-6 rounded border border-border flex items-center justify-center hover:text-text-primary disabled:opacity-30"
              aria-label={intl.formatMessage({ id: 'collections.flowFewer' })}>
              <Icon icon="lucide:minus" className="text-xs" />
            </button>
            <span className="w-6 text-center text-sm font-bold tabular-nums text-text-primary">{count}</span>
            <button onClick={() => setCount(count + 1)} disabled={count >= words.length}
              className="w-6 h-6 rounded border border-border flex items-center justify-center hover:text-text-primary disabled:opacity-30"
              aria-label={intl.formatMessage({ id: 'collections.flowMore' })}>
              <Icon icon="lucide:plus" className="text-xs" />
            </button>
            <span className="flex-1" />
            {RANDOM_SIZES.filter((n) => n < words.length).map((n) => (
              <button key={n} onClick={() => setCount(n)}
                className={`px-2 py-0.5 rounded-full border font-bold ${count === n ? 'border-accent-cyan/40 bg-accent-cyan/10 text-accent-cyan' : 'border-border hover:text-text-primary'}`}>
                {n}
              </button>
            ))}
            <button onClick={() => setCount(words.length)}
              className={`px-2 py-0.5 rounded-full border font-bold ${count === words.length ? 'border-accent-cyan/40 bg-accent-cyan/10 text-accent-cyan' : 'border-border hover:text-text-primary'}`}>
              <FormattedMessage id="collections.wordsRandomAll" />
            </button>
          </div>
          <button
            onClick={() => onChange({ ...selection, drawn: drawWords(words, selection.count) })}
            className="self-start flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-accent-cyan text-bg-primary shrink-0"
          >
            <Icon icon="lucide:shuffle" />
            <FormattedMessage id="collections.wordsRedraw" />
          </button>
          <p className="px-1 text-[11px] leading-snug text-text-muted shrink-0">
            <FormattedMessage id="collections.wordsRandomHint" />
          </p>
          <ol className="flex-1 min-h-0 overflow-y-auto flex flex-wrap gap-1 px-1">
            {selection.drawn.map((w, i) => (
              <li key={w} className="px-2 py-0.5 rounded-full bg-bg-tertiary text-xs text-text-secondary">
                <span className="tabular-nums text-text-muted mr-1">{i + 1}</span>{w}
              </li>
            ))}
          </ol>
        </div>
      )}

      <p className="flex items-center gap-1.5 px-1 pt-1.5 border-t border-border text-[11px] leading-snug text-text-muted shrink-0">
        <Icon icon={savedTo === 'collection' ? 'lucide:cloud' : 'lucide:monitor'} className="shrink-0" />
        <FormattedMessage id={savedTo === 'collection' ? 'collections.flowSavedCollection' : 'collections.flowSavedDevice'} />
      </p>
    </div>
  );
}
