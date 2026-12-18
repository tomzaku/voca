import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import {
  COUNT_LIMITS, FLOW_PRESETS, SLIDE_LAYOUTS, type CountedPart, type FlowItem, type SlideFlow, type SlideLayout, type SlidePart,
  type SlideSetup,
} from '../lib/slideFlow';

const LAYOUT_ICONS: Record<SlideLayout, string> = {
  auto: 'lucide:wand-sparkles',
  stack: 'lucide:rows-3',
  split: 'lucide:columns-2',
};

export const PART_ICONS: Record<SlidePart, string> = {
  picture: 'lucide:image',
  word: 'lucide:type',
  meaning: 'lucide:book-open',
  translation: 'lucide:languages',
  examples: 'lucide:quote',
  synonyms: 'lucide:equal',
  antonyms: 'lucide:arrow-left-right',
  ccq: 'lucide:circle-help',
};

const isCounted = (p: SlidePart): p is CountedPart => p in COUNT_LIMITS;

const sameItems = (a: FlowItem[], b: FlowItem[]) =>
  a.length === b.length && a.every((it, i) => it.part === b[i].part && it.on === b[i].on && it.withPrev === b[i].withPrev);

/**
 * The deck's "Slide flow" menu: what a word's slide shows and in what order,
 * each part either a press of its own or arriving with the one above. It edits
 * the whole deck, or — on a word's slide — that word alone, which starts as a
 * copy of the deck's flow ("show more synonyms for this one").
 */
export function SlideFlowPanel({ setup, onChange, word, scope, onScope, savedTo }: {
  setup: SlideSetup;
  onChange: (next: SlideSetup) => void;
  /** The word on screen, or null on the title and end slides. */
  word: string | null;
  scope: 'deck' | 'word';
  onScope: (s: 'deck' | 'word') => void;
  /** Where a change is kept — said at the bottom, so nobody wonders. */
  savedTo: 'collection' | 'device';
}) {
  const intl = useIntl();
  const editingWord = scope === 'word' && word !== null;
  const own = editingWord ? setup.words[word] : undefined;
  // A word without a flow of its own shows the deck's, read-only, until the
  // teacher asks for one.
  const flow: SlideFlow = own ?? setup.flow;
  const locked = editingWord && !own;
  const customized = Object.keys(setup.words).length;

  const write = (next: SlideFlow) => {
    if (editingWord) onChange({ ...setup, words: { ...setup.words, [word]: next } });
    else onChange({ ...setup, flow: next });
  };
  const setItems = (items: FlowItem[]) => {
    // The first part is always a press of its own — there's nothing above it.
    write({ ...flow, items: items.map((it, i) => (i === 0 ? { ...it, withPrev: false } : it)) });
  };
  const patchItem = (i: number, patch: Partial<FlowItem>) =>
    setItems(flow.items.map((it, j) => (j === i ? { ...it, ...patch } : it)));
  const move = (i: number, by: -1 | 1) => {
    const j = i + by;
    if (j < 0 || j >= flow.items.length) return;
    const items = [...flow.items];
    [items[i], items[j]] = [items[j], items[i]];
    setItems(items);
  };
  const setCount = (part: CountedPart, n: number) => {
    const { min, max } = COUNT_LIMITS[part];
    write({ ...flow, counts: { ...flow.counts, [part]: Math.min(max, Math.max(min, n)) } });
  };

  // Which press each part opens on, as the teacher will click through it.
  let press = 0;
  const presses = flow.items.map((it) => {
    if (!it.on) return null;
    if (!it.withPrev || press === 0) press++;
    return press;
  });

  const tab = (on: boolean) =>
    `flex-1 min-w-0 flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md text-xs font-bold transition-colors ${
      on ? 'bg-bg-card text-accent-cyan shadow-sm' : 'text-text-muted hover:text-text-primary'
    }`;

  return (
    <div data-deck-menu className="absolute right-0 top-full mt-2 z-10 w-[22rem] max-w-[calc(100vw-2rem)] max-h-[78vh] overflow-y-auto rounded-xl border border-border bg-bg-card shadow-xl p-2.5 flex flex-col gap-2.5">
      <div className="flex gap-1 p-1 rounded-lg bg-bg-tertiary">
        <button onClick={() => onScope('deck')} className={tab(!editingWord)} aria-pressed={!editingWord}>
          <Icon icon="lucide:layers" className="shrink-0" />
          <FormattedMessage id="collections.flowAllWords" />
        </button>
        <button
          onClick={() => onScope('word')}
          disabled={!word}
          className={`${tab(editingWord)} disabled:opacity-40`}
          aria-pressed={editingWord}
          title={word ? undefined : intl.formatMessage({ id: 'collections.flowThisWordDisabled' })}
        >
          <Icon icon="lucide:file-pen" className="shrink-0" />
          <span className="truncate">{word ?? <FormattedMessage id="collections.flowThisWord" />}</span>
        </button>
      </div>

      {editingWord && (
        locked ? (
          <div className="flex flex-col gap-2 px-1">
            <p className="text-xs text-text-muted"><FormattedMessage id="collections.flowWordFollowsDeck" values={{ word }} /></p>
            <button
              onClick={() => onChange({ ...setup, words: { ...setup.words, [word]: structuredClone(setup.flow) } })}
              className="self-start flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-accent-cyan text-bg-primary"
            >
              <Icon icon="lucide:sparkles" />
              <FormattedMessage id="collections.flowCustomizeWord" />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2 px-1">
            <p className="flex-1 text-xs text-text-muted"><FormattedMessage id="collections.flowWordOwn" values={{ word }} /></p>
            <button
              onClick={() => {
                const words = { ...setup.words };
                delete words[word];
                onChange({ ...setup, words });
              }}
              className="shrink-0 flex items-center gap-1 text-xs font-bold text-text-muted hover:text-accent-red"
            >
              <Icon icon="lucide:rotate-ccw" />
              <FormattedMessage id="collections.flowResetWord" />
            </button>
          </div>
        )
      )}

      <div className={locked ? 'opacity-50 pointer-events-none' : ''} aria-disabled={locked}>
        <p className="px-1 mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-text-muted">
          <FormattedMessage id="collections.flowPresets" />
        </p>
        <div className="flex flex-wrap gap-1.5 mb-3">
          {FLOW_PRESETS.map((p) => {
            const on = sameItems(flow.items, p.items);
            return (
              <button
                key={p.id}
                onClick={() => setItems(p.items.map((it) => ({ ...it })))}
                aria-pressed={on}
                className={`px-2.5 py-1 rounded-full text-xs font-bold border transition-colors ${
                  on ? 'border-accent-cyan/40 bg-accent-cyan/10 text-accent-cyan' : 'border-border text-text-secondary hover:text-text-primary'
                }`}
              >
                <FormattedMessage id={p.labelId} />
              </button>
            );
          })}
        </div>

        <p className="px-1 mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-text-muted">
          <FormattedMessage id="collections.flowLayout" />
        </p>
        <div className="flex gap-1 p-1 rounded-lg bg-bg-tertiary">
          {SLIDE_LAYOUTS.map((l) => (
            <button
              key={l}
              onClick={() => write({ ...flow, layout: l })}
              aria-pressed={flow.layout === l}
              className={tab(flow.layout === l)}
            >
              <Icon icon={LAYOUT_ICONS[l]} className="shrink-0" />
              <FormattedMessage id={`collections.flowLayout.${l}`} />
            </button>
          ))}
        </div>
        <p className="px-1 mt-1 mb-3 text-[11px] leading-snug text-text-muted">
          <FormattedMessage id={`collections.flowLayoutHint.${flow.layout}`} />
        </p>

        <p className="px-1 mb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-text-muted">
          <FormattedMessage id="collections.flowOrder" />
        </p>
        <ol className="flex flex-col gap-1">
          {flow.items.map((it, i) => (
            <li
              key={it.part}
              className={`rounded-lg border px-2 py-1.5 ${it.on ? 'border-border bg-bg-primary/40' : 'border-transparent'} ${
                it.on && it.withPrev && i > 0 ? 'ml-4' : ''
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`w-5 h-5 shrink-0 rounded-full flex items-center justify-center text-[10px] font-extrabold tabular-nums ${
                    presses[i] ? 'bg-accent-cyan/15 text-accent-cyan' : 'bg-bg-tertiary text-text-muted'
                  }`}
                  title={presses[i] ? intl.formatMessage({ id: 'collections.flowPressN' }, { n: presses[i] }) : undefined}
                >
                  {presses[i] ?? '–'}
                </span>
                <Icon icon={PART_ICONS[it.part]} className={`shrink-0 ${it.on ? 'text-text-primary' : 'text-text-muted'}`} />
                <span className={`flex-1 min-w-0 truncate text-sm font-bold ${it.on ? 'text-text-primary' : 'text-text-muted'}`}>
                  <FormattedMessage id={`collections.flowPart.${it.part}`} />
                </span>
                {i > 0 && it.on && (
                  <button
                    onClick={() => patchItem(i, { withPrev: !it.withPrev })}
                    aria-pressed={it.withPrev}
                    className={`w-6 h-6 rounded-md flex items-center justify-center transition-colors ${
                      it.withPrev ? 'text-accent-cyan bg-accent-cyan/10' : 'text-text-muted hover:text-text-primary'
                    }`}
                    title={intl.formatMessage({ id: it.withPrev ? 'collections.flowWithAbove' : 'collections.flowOwnPress' })}
                  >
                    <Icon icon={it.withPrev ? 'lucide:link-2' : 'lucide:mouse-pointer-click'} className="text-sm" />
                  </button>
                )}
                <button onClick={() => move(i, -1)} disabled={i === 0}
                  className="w-6 h-6 rounded-md flex items-center justify-center text-text-muted hover:text-text-primary disabled:opacity-25"
                  title={intl.formatMessage({ id: 'collections.flowMoveUp' })}>
                  <Icon icon="lucide:chevron-up" />
                </button>
                <button onClick={() => move(i, 1)} disabled={i === flow.items.length - 1}
                  className="w-6 h-6 rounded-md flex items-center justify-center text-text-muted hover:text-text-primary disabled:opacity-25"
                  title={intl.formatMessage({ id: 'collections.flowMoveDown' })}>
                  <Icon icon="lucide:chevron-down" />
                </button>
                {/* The word is the slide — it can move, but not leave. */}
                <button
                  role="switch"
                  aria-checked={it.on}
                  disabled={it.part === 'word'}
                  onClick={() => patchItem(i, { on: !it.on })}
                  className={`relative w-8 h-5 shrink-0 rounded-full transition-colors disabled:opacity-40 ${it.on ? 'bg-accent-cyan' : 'bg-bg-tertiary ring-1 ring-border'}`}
                  aria-label={intl.formatMessage({ id: `collections.flowPart.${it.part}` })}
                >
                  <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${it.on ? 'left-3.5' : 'left-0.5'}`} />
                </button>
              </div>
              {it.on && isCounted(it.part) && (
                <div className="mt-1 ml-7 flex items-center gap-2 text-xs text-text-muted">
                  <FormattedMessage id="collections.flowHowMany" />
                  <button onClick={() => setCount(it.part as CountedPart, flow.counts[it.part as CountedPart] - 1)}
                    disabled={flow.counts[it.part] <= COUNT_LIMITS[it.part].min}
                    className="w-5 h-5 rounded border border-border flex items-center justify-center hover:text-text-primary disabled:opacity-30"
                    aria-label={intl.formatMessage({ id: 'collections.flowFewer' })}>
                    <Icon icon="lucide:minus" className="text-[10px]" />
                  </button>
                  <span className="w-4 text-center font-bold tabular-nums text-text-primary">{flow.counts[it.part]}</span>
                  <button onClick={() => setCount(it.part as CountedPart, flow.counts[it.part as CountedPart] + 1)}
                    disabled={flow.counts[it.part] >= COUNT_LIMITS[it.part].max}
                    className="w-5 h-5 rounded border border-border flex items-center justify-center hover:text-text-primary disabled:opacity-30"
                    aria-label={intl.formatMessage({ id: 'collections.flowMore' })}>
                    <Icon icon="lucide:plus" className="text-[10px]" />
                  </button>
                </div>
              )}
            </li>
          ))}
        </ol>
      </div>

      <div className="flex flex-col gap-1 px-1 pt-1 border-t border-border text-[11px] leading-snug text-text-muted">
        <p className="flex items-center gap-1.5">
          <Icon icon="lucide:link-2" className="shrink-0" /> <FormattedMessage id="collections.flowLegend" />
        </p>
        {!editingWord && customized > 0 && (
          <p className="flex items-center gap-1.5">
            <Icon icon="lucide:file-pen" className="shrink-0" />
            <FormattedMessage id="collections.flowCustomizedCount" values={{ count: customized }} />
          </p>
        )}
        <p className="flex items-center gap-1.5">
          <Icon icon={savedTo === 'collection' ? 'lucide:cloud' : 'lucide:monitor'} className="shrink-0" />
          <FormattedMessage id={savedTo === 'collection' ? 'collections.flowSavedCollection' : 'collections.flowSavedDevice'} />
        </p>
      </div>
    </div>
  );
}
