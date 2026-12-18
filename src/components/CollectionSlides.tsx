import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useTypedExample } from '../hooks/useTypedExample';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import toast from 'react-hot-toast';
import { generateWordData, warmWordData } from '../lib/wordService';
import { fetchConceptChecks, fetchWordUsage, type ConceptCheck } from '../lib/wordApi';
import {
  drawIsCurrent, drawWords, flowFor, flowSteps, selectedWords, type SlideFlow, type SlidePart, type SlideSetup,
} from '../lib/slideFlow';
import { PART_ICONS, SlideFlowPanel } from './SlideFlowPanel';
import { SlideWordsPanel } from './SlideWordsPanel';
import { cssColorToHex, downloadSlides, type ExportMode } from '../lib/slidesExport';
import { getMotherLanguage } from '../lib/languages';
import { DOODLE_BATCH_MAX, DOODLE_SHEET_SIZE, doodleKey, fetchDoodles, lookUpDoodles } from '../lib/doodles';
import { useIsPro } from '../hooks/useProStatus';
import {
  availableSlideThemes, doodleFilter, loadShowExampleTranslations, loadSlideTheme, saveShowExampleTranslations,
  saveSlideTheme, slideTheme, slideThemeStyle,
  type SlideTheme, type SlideThemeId,
} from '../lib/slideThemes';
import { SlideDecor, WordAccent } from './SlideDecor';
import { speakText, stopSpeaking } from '../lib/tts';
import type { VocabularyWord } from '../types';

/** Words fetched ahead of the one on screen, so clicking on never waits. */
const LOOKAHEAD = 2;

/** How close an undrawn word has to be before a sheet is drawn for it. A
 *  sheet takes a while, so this starts it a few slides early. */
const DRAW_AHEAD = 4;

/**
 * Doodles for the deck, keyed by `doodleKey(word)`, fetched in windows of
 * DOODLE_BATCH_MAX words ahead of the slide on screen — a few requests for a
 * whole deck, not one per slide.
 *
 * Looking up what's already drawn is free, so everyone gets those. A Pro
 * presenter also gets the missing ones drawn, a sheet at a time, starting from
 * the slides coming up — the same economics as the flash card (useWordDoodle).
 * Nothing waits on a doodle; each fades in when it exists.
 */
function useDeckDoodles(words: string[], index: number, isPro: boolean): Record<string, string> {
  const [doodles, setDoodles] = useState<Record<string, string>>({});
  // Mutable bookkeeping, not state: none of it is rendered.
  const st = useRef({
    asked: new Set<string>(),   // a lookup has been sent
    checked: new Set<string>(), // …and has come back
    have: new Set<string>(),    // doodleKeys we hold an image for
    offered: new Set<string>(), // sent to be drawn — never offered twice
    drawing: false,
    live: true,
  });
  useEffect(() => {
    const s = st.current;
    s.live = true;
    return () => { s.live = false; };
  }, []);

  useEffect(() => {
    if (index < 0 || index >= words.length) return;
    const s = st.current;
    const keep = (found: Record<string, string>) => {
      const keys = Object.keys(found);
      for (const k of keys) s.have.add(k);
      if (s.live && keys.length) setDoodles((d) => ({ ...d, ...found }));
    };
    const ahead = words.slice(index, index + DOODLE_BATCH_MAX);
    const soon = words.slice(index, index + DRAW_AHEAD);

    void (async () => {
      if (soon.some((w) => !s.asked.has(w))) {
        const batch = ahead.filter((w) => !s.asked.has(w));
        for (const w of batch) s.asked.add(w);
        keep(await lookUpDoodles(batch));
        for (const w of batch) s.checked.add(w);
      }

      // Only words the cache has answered for: anything still in flight may
      // turn out to be drawn already.
      const undrawn = (w: string) => s.checked.has(w) && !s.have.has(doodleKey(w)) && !s.offered.has(w);
      if (!isPro || s.drawing || !s.live || !soon.some(undrawn)) return;
      const candidates = ahead.filter(undrawn);
      // The server draws the first sheet's worth; only those count as offered,
      // so the rest are still candidates for the next sheet.
      for (const w of candidates.slice(0, DOODLE_SHEET_SIZE)) s.offered.add(w);
      s.drawing = true;
      try {
        keep(await fetchDoodles(candidates.map((word) => ({ word })), { generate: true }));
      } catch (err) {
        console.warn(`[doodle] slides: ${(err as Error).message}`);
      } finally {
        s.drawing = false;
      }
    })();
  }, [words, index, isPro]);

  return doodles;
}

/**
 * A word's slide. It opens on the word alone — the class can guess, or say it
 * back — and the next press reveals the meaning, unless the presenter turned
 * that off.
 */
/**
 * The headword typed out letter by letter, the way the search box types its
 * examples (useTypedExample), then left standing — on every theme; `after`
 * (the theme's highlighter or chalk line) only once it's all there. The whole
 * word sits underneath, invisible, so the line is its final size from the
 * start and nothing shifts as letters land. Under reduced motion it's simply
 * the word.
 */
function TypedWord({ text, after, instant = false }: {
  text: string;
  after?: ReactNode;
  /** Already typed once — the slide changed layout and moved it. Read at mount only. */
  instant?: boolean;
}) {
  const [skip] = useState(instant);
  const examples = useMemo(() => [text], [text]);
  const typed = useTypedExample(examples, !skip, { once: true, typeMs: 75 });
  if (skip || (typed === null && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) return <>{text}{after}</>;
  const done = typed === text;
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="invisible">{text}</span>
      <span aria-hidden className="absolute inset-0 text-left whitespace-pre-wrap">
        {typed}
        {!done && <span className="inline-block w-[0.06em] h-[0.9em] -mb-[0.1em] ml-[0.04em] bg-current animate-pulse" />}
      </span>
      {done && after}
    </>
  );
}

/** A slide's list, for one part — its own heading so the class knows what they're reading. */
function PartList({ part, children }: { part: SlidePart; children: ReactNode }) {
  return (
    <section className="w-full flex flex-col items-center gap-2 animate-fade-in">
      <h3 className="flex items-center gap-1.5 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-text-muted">
        <Icon icon={PART_ICONS[part]} />
        <FormattedMessage id={`collections.flowPart.${part}`} />
      </h3>
      {children}
    </section>
  );
}

/**
 * One concept check question. The answer stays hidden until the teacher
 * clicks — the class answers first.
 */
function ConceptCheckRow({ q }: { q: ConceptCheck }) {
  const [shown, setShown] = useState(false);
  return (
    <li>
      <button
        onClick={() => setShown((v) => !v)}
        className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1 px-4 py-2 rounded-2xl bg-bg-card/70 border border-border text-lg sm:text-2xl text-text-primary hover:border-accent-cyan/50 transition-colors"
      >
        <span>{q.question}</span>
        {shown ? (
          <span className="font-extrabold text-accent-cyan animate-fade-in">{q.answer}</span>
        ) : (
          <span className="text-sm text-text-muted"><FormattedMessage id="collections.ccqReveal" /></span>
        )}
      </button>
    </li>
  );
}

const uniq = (xs: string[]) => {
  const seen = new Set<string>();
  return xs.filter((x) => {
    const k = x.trim().toLowerCase();
    if (!k || seen.has(k)) return false;
    seen.add(k);
    return true;
  });
};

/**
 * A word's slide, unfolding the way its flow says (slideFlow.ts): the parts in
 * the flow's order, `step + 1` presses' worth of them on screen. It reports how
 * many presses it has once it knows — a part with nothing to show (no
 * picture yet, no antonyms) isn't a press, so the class never clicks into a
 * blank.
 */
function WordSlide({ word, step, flow, onSteps, autoSpeak, doodle, inkFilter, theme, showExampleTranslations }: {
  word: string;
  /** The last press shown; Infinity for the whole slide. */
  step: number;
  flow: SlideFlow;
  onSteps: (n: number) => void;
  /** Say the word when it first appears — which may not be when the slide opens. */
  autoSpeak: boolean;
  doodle?: string;
  /** Set by a slide theme; undefined keeps the app's own `doodle-ink`. */
  inkFilter?: string;
  theme: SlideTheme;
  /** Off when the class should work the examples out for themselves. */
  showExampleTranslations: boolean;
}) {
  const intl = useIntl();
  const [data, setData] = useState<VocabularyWord | null>(null);
  const [failed, setFailed] = useState(false);
  const [ccqs, setCcqs] = useState<ConceptCheck[] | null>(null);
  const [moreSynonyms, setMoreSynonyms] = useState<string[]>([]);
  useEffect(() => {
    // No reset here: the deck keys this by word, so a new word is a new mount.
    let live = true;
    generateWordData(word)
      .then((d) => { if (live) setData(d); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [word]);

  const on = (p: SlidePart) => flow.items.some((it) => it.part === p && it.on);
  // Whether the slide has a picture is settled at the first press: a doodle
  // that arrives after that would add a press in front of the ones already
  // taken and push what's on screen back out of sight.
  const [pictureAtFirstPress, setPictureAtFirstPress] = useState<boolean | null>(null);
  if (step > 0 && pictureAtFirstPress === null) setPictureAtFirstPress(!!doodle);
  const wantCcq = on('ccq');
  const seed = data?.word;
  // Fetched as soon as the word is known, not when the step opens: a word
  // nobody has asked about yet takes a few seconds to write questions for.
  useEffect(() => {
    if (!wantCcq || !seed) return;
    const ctl = new AbortController();
    void fetchConceptChecks(seed, ctl.signal).then((q) => { if (!ctl.signal.aborted) setCcqs(q); });
    return () => ctl.abort();
  }, [wantCcq, seed]);

  // The entry carries three or so synonyms. A flow asking for more tops them
  // up from the usage notes' synonyms — only then, since those may cost a call.
  const synonymsWanted = on('synonyms') ? flow.counts.synonyms : 0;
  const baseSynonyms = data?.synonyms ?? [];
  const needMoreSynonyms = !!seed && synonymsWanted > baseSynonyms.length;
  useEffect(() => {
    if (!needMoreSynonyms || !seed) return;
    const ctl = new AbortController();
    void fetchWordUsage(seed, ctl.signal).then((u) => {
      if (!ctl.signal.aborted && u) setMoreSynonyms(u.synonymNotes.map((n) => n.word));
    });
    return () => ctl.abort();
  }, [needMoreSynonyms, seed]);

  const headword = data?.headword || word;
  const accent = theme.accent && <WordAccent kind={theme.accent} color={theme.accentColor} />;
  const ipa = data?.phonetics?.['en-US'] || data?.phonetics?.['en-GB'];
  const definition = data?.shortDefinition || data?.definition;
  const synonyms = uniq([...baseSynonyms, ...moreSynonyms]).filter((s) => s.toLowerCase() !== headword.toLowerCase());

  // Until the entry arrives, a data part counts as there — the slide can't
  // know yet, and guessing "empty" would let a press skip past it.
  const has = (p: SlidePart): boolean => {
    if (p === 'word') return true;
    if (p === 'picture') return !!doodle && pictureAtFirstPress !== false;
    if (failed) return false;
    if (!data) return true;
    switch (p) {
      case 'meaning': return !!definition;
      case 'translation': return !!data.translation;
      case 'examples': return data.examples.length > 0;
      case 'synonyms': return synonyms.length > 0;
      case 'antonyms': return !!data.antonyms?.length;
      case 'ccq': return ccqs === null || ccqs.length > 0;
    }
    return false;
  };
  const steps = flowSteps(flow, has);
  useEffect(() => { onSteps(steps.length); }, [steps.length, onSteps]);
  const at = Math.min(step, steps.length - 1);
  const visible = steps.slice(0, at + 1).flat();
  const shows = (p: SlidePart) => visible.includes(p);
  const wordShown = shows('word');
  const more = at < steps.length - 1;

  // A press reveals at the bottom of the slide, which on a long one is below
  // the fold — bring it up, so the class sees what was just revealed.
  // Only on a step forward: a slide stepped back to opens whole, from its top.
  const endRef = useRef<HTMLDivElement>(null);
  const forward = useRef(false);
  const lastStep = useRef(step);
  useEffect(() => {
    forward.current = step !== Infinity && step > lastStep.current;
    lastStep.current = step;
  }, [step]);
  useEffect(() => {
    if (forward.current) endRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [at, ccqs]);

  // Side by side when the flow says so, or — on `auto` — once the slide stops
  // fitting the stage. Never back again on the same slide: unsplitting would
  // only overflow again, and the slide would flicker between the two.
  const rootRef = useRef<HTMLDivElement>(null);
  const [overflowed, setOverflowed] = useState(false);
  const HEAD: SlidePart[] = ['picture', 'word'];
  const head = visible.filter((p) => HEAD.includes(p));
  const body = visible.filter((p) => !HEAD.includes(p));
  const split = body.length > 0 && (flow.layout === 'split' || (flow.layout === 'auto' && overflowed));
  const watchFit = flow.layout === 'auto' && !overflowed && body.length > 0;
  useEffect(() => {
    const root = rootRef.current;
    const stage = root?.closest('[data-stage]');
    if (!watchFit || !root || !stage) return;
    // On the slide's own size, so a doodle or the questions arriving late count too.
    const check = () => { if (stage.scrollHeight > stage.clientHeight + 4) setOverflowed(true); };
    const ro = new ResizeObserver(check);
    ro.observe(root);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [watchFit]);
  // The word types itself out once; moved into a column, it's simply there.
  const typedOnce = useRef(false);
  useEffect(() => { if (wordShown) typedOnce.current = true; }, [wordShown]);

  const spoken = useRef(false);
  useEffect(() => {
    if (wordShown && autoSpeak && !spoken.current) {
      spoken.current = true;
      void speakText(word);
    }
  }, [wordShown, autoSpeak, word]);

  const block = (p: SlidePart): ReactNode => {
    switch (p) {
      case 'picture':
        return (
          // With the word, before the meaning: the picture is the clue the
          // class guesses from.
          <img
            key={p}
            src={doodle}
            alt={intl.formatMessage({ id: 'word.doodleAlt' }, { word })}
            className={`w-40 h-40 sm:w-56 sm:h-56 lg:w-64 lg:h-64 object-contain animate-fade-in ${inkFilter === undefined ? 'doodle-ink' : ''}`}
            style={inkFilter === undefined ? undefined : { filter: inkFilter }}
          />
        );
      case 'word':
        return (
          <div key={p} className="@container w-full flex flex-col items-center gap-3">
            {data?.partOfSpeech && (
              <span className="px-3 py-1 rounded-full bg-accent-purple/15 text-accent-purple text-sm sm:text-base font-bold italic">
                {data.partOfSpeech}
              </span>
            )}
            {/* As big as the screen size allows, but never so big that a phrase
                breaks onto a second line ("sustainable / tourism" reads as two
                words): the line's width over the letter count, ~0.62em a letter
                in the widest face, less the speaker icon. A floor, so a long
                phrase on a phone wraps (evenly) rather than shrinking to nothing. */}
            <button
              onClick={() => void speakText(headword, { phonetics: data?.phonetics })}
              className={`group flex items-center gap-4 font-display text-text-primary [--hw:3rem] sm:[--hw:4.5rem] lg:[--hw:6rem] break-words text-balance leading-tight hover:text-accent-cyan transition-colors ${
                theme.wordFont ? 'font-normal' : 'font-extrabold'
              }`}
              style={{
                fontSize: `max(1.75rem, min(var(--hw), calc((100cqi - 4rem) / ${(Math.max(headword.length, 6) * 0.62).toFixed(2)})))`,
                // A handwriting face has one weight; asking for bold only smears it.
                ...(theme.wordFont ? { fontFamily: theme.wordFont } : {}),
              }}
            >
              <span className="relative isolate">
                <TypedWord text={headword} after={accent} instant={typedOnce.current} />
              </span>
              <Icon icon="lucide:volume-2" className="text-3xl sm:text-4xl text-text-muted group-hover:text-accent-cyan shrink-0" />
            </button>
            {ipa && <p className="font-code text-xl sm:text-2xl text-text-muted">{ipa}</p>}
          </div>
        );
    }
    if (!data) return null;
    switch (p) {
      case 'meaning':
        return (
          <p key={p} className="text-2xl sm:text-3xl lg:text-4xl font-medium text-text-primary leading-snug max-w-3xl animate-fade-in">
            {definition}
          </p>
        );
      case 'translation':
        return (
          <p key={p} className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-accent-cyan/10 border border-accent-cyan/25 text-xl sm:text-2xl font-bold text-accent-cyan animate-fade-in">
            <Icon icon="lucide:languages" className="shrink-0" />
            <span className="sr-only">{getMotherLanguage()}: </span>
            {data.translation}
          </p>
        );
      case 'examples':
        return (
          <ul key={p} className="flex flex-col gap-2 max-w-3xl animate-fade-in">
            {data.examples.slice(0, flow.counts.examples).map((ex, i) => (
              <li key={ex} className="flex flex-col items-center gap-0.5">
                <button
                  onClick={() => void speakText(ex)}
                  className="text-lg sm:text-xl text-text-secondary italic hover:text-accent-cyan transition-colors"
                >
                  “{ex}”
                </button>
                {showExampleTranslations && data.exampleTranslations?.[i] && (
                  <span className="text-base sm:text-lg text-text-muted">{data.exampleTranslations[i]}</span>
                )}
              </li>
            ))}
          </ul>
        );
      case 'synonyms':
      case 'antonyms': {
        const list = p === 'synonyms' ? synonyms : uniq(data.antonyms ?? []);
        return (
          <PartList key={p} part={p}>
            <div className="flex flex-wrap justify-center gap-2">
              {list.slice(0, flow.counts[p]).map((s) => (
                <button
                  key={s}
                  onClick={() => void speakText(s)}
                  className={`px-3 py-1 rounded-full border text-base sm:text-lg font-bold transition-colors hover:text-accent-cyan ${
                    p === 'synonyms' ? 'bg-bg-tertiary border-border text-text-secondary' : 'bg-accent-purple/10 border-accent-purple/25 text-accent-purple'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </PartList>
        );
      }
      case 'ccq':
        return (
          <PartList key={p} part={p}>
            {ccqs === null ? (
              <div className="w-5 h-5 rounded-full border-2 border-accent-cyan/30 border-t-accent-cyan animate-spin" />
            ) : (
              <ul className="flex flex-col items-center gap-2 max-w-3xl">
                {ccqs.slice(0, flow.counts.ccq).map((q) => <ConceptCheckRow key={q.question} q={q} />)}
              </ul>
            )}
          </PartList>
        );
    }
    return null;
  };

  const waiting = !data && !failed && visible.some((p) => p !== 'word' && p !== 'picture');
  // Until the word is up, something stands where it will be — a
  // picture-first slide is otherwise a doodle floating on nothing.
  const placeholder = !wordShown && (
    <span aria-hidden className="font-display font-extrabold text-5xl sm:text-7xl text-text-muted/40 tracking-[0.3em]">? ? ?</span>
  );
  return (
    <div ref={rootRef} className={`w-full mx-auto flex flex-col items-center text-center gap-5 ${split ? 'max-w-6xl' : 'max-w-4xl'}`}>
      {split ? (
        // Two columns only where there's room for them; a narrow screen stacks
        // the picture and word above the rest.
        <div className="w-full flex flex-col items-center gap-5 lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-12 lg:items-center">
          <div className="w-full flex flex-col items-center gap-5">
            {head.map(block)}
            {placeholder}
          </div>
          <div className="w-full flex flex-col items-center gap-5">
            {body.map(block)}
          </div>
        </div>
      ) : (
        <>
          {visible.map(block)}
          {placeholder}
        </>
      )}
      {failed ? (
        <p className="text-text-muted"><FormattedMessage id="word.couldNotLoad" values={{ word }} /></p>
      ) : waiting ? (
        <div className="w-6 h-6 rounded-full border-2 border-accent-cyan/30 border-t-accent-cyan animate-spin" />
      ) : more ? (
        <p className="text-sm text-text-muted"><FormattedMessage id="collections.slidesTapToReveal" /></p>
      ) : null}
      <div ref={endRef} aria-hidden />
    </div>
  );
}

/** One switch in the Options menu. */
function OptionToggle({ icon, on, onToggle, labelId, hintId }: {
  icon: string;
  on: boolean;
  onToggle: () => void;
  labelId: string;
  hintId: string;
}) {
  return (
    <button
      role="switch"
      aria-checked={on}
      onClick={onToggle}
      className="flex items-center gap-2.5 px-2 py-2 rounded-lg text-left hover:bg-bg-tertiary transition-colors"
    >
      <Icon icon={icon} className={`text-base shrink-0 ${on ? 'text-accent-cyan' : 'text-text-muted'}`} />
      <span className="flex-1 min-w-0">
        <span className="block text-sm font-bold text-text-primary"><FormattedMessage id={labelId} /></span>
        <span className="block text-[11px] leading-snug text-text-muted"><FormattedMessage id={hintId} /></span>
      </span>
      <span className={`relative w-8 h-5 shrink-0 rounded-full transition-colors ${on ? 'bg-accent-cyan' : 'bg-bg-tertiary ring-1 ring-border'}`}>
        <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${on ? 'left-3.5' : 'left-0.5'}`} />
      </span>
    </button>
  );
}

/** Matches listed at once — enough to find a word, few enough to scan. */
const SEARCH_LIMIT = 8;

/**
 * Find a word in the deck and jump to it — for "can we go back to the one
 * about…?" mid-lesson. It moves the deck, never filters it: the slides stay in
 * the order the class has been seeing them.
 */
function SlideSearch({ words, current, onPick, onClose }: {
  words: string[];
  /** The word on screen, marked in the list. */
  current: number;
  /** Called with the word's index in `words`. */
  onPick: (index: number) => void;
  onClose: () => void;
}) {
  const intl = useIntl();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const q = query.trim().toLowerCase();
  // Words starting with what's typed come first, then any containing it.
  const matches = useMemo(() => {
    if (!q) return [];
    const starts: number[] = [];
    const contains: number[] = [];
    words.forEach((w, i) => {
      const lw = w.toLowerCase();
      if (lw.startsWith(q)) starts.push(i);
      else if (lw.includes(q)) contains.push(i);
    });
    return [...starts, ...contains].slice(0, SEARCH_LIMIT);
  }, [words, q]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); onClose(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, matches.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter' && matches[active] !== undefined) { e.preventDefault(); onPick(matches[active]); }
  };

  return (
    <div className="absolute right-0 top-full mt-2 z-10 w-72 rounded-xl border border-border bg-bg-card shadow-xl p-2">
      <label className="flex items-center gap-2 px-2.5 rounded-lg bg-bg-tertiary focus-within:ring-2 focus-within:ring-accent-cyan/30">
        <Icon icon="lucide:search" className="text-text-muted shrink-0" />
        <input
          autoFocus
          value={query}
          onChange={(e) => { setQuery(e.target.value); setActive(0); }}
          onKeyDown={onKeyDown}
          placeholder={intl.formatMessage({ id: 'collections.slidesSearchPlaceholder' })}
          aria-label={intl.formatMessage({ id: 'collections.slidesSearch' })}
          className="flex-1 min-w-0 py-2 bg-transparent text-sm text-text-primary placeholder:text-text-muted focus:outline-none"
        />
      </label>
      {q && (
        matches.length === 0 ? (
          <p className="px-2.5 pt-2.5 pb-1 text-xs text-text-muted"><FormattedMessage id="collections.noWordsMatch" /></p>
        ) : (
          <ul className="mt-1.5 flex flex-col gap-0.5" role="listbox">
            {matches.map((i, n) => (
              <li key={i} role="option" aria-selected={n === active}>
                <button
                  onClick={() => onPick(i)}
                  onMouseEnter={() => setActive(n)}
                  className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left text-sm font-bold transition-colors ${
                    n === active ? 'bg-accent-cyan/10 text-accent-cyan' : 'text-text-secondary'
                  }`}
                >
                  <span className="flex-1 min-w-0 truncate">{words[i]}</span>
                  {i === current && <Icon icon="lucide:map-pin" className="text-xs shrink-0" />}
                  <span className="text-[11px] tabular-nums text-text-muted shrink-0">{i + 1} / {words.length}</span>
                </button>
              </li>
            ))}
          </ul>
        )
      )}
    </div>
  );
}

/**
 * The collection as a slide deck, for a teacher putting the list up on a
 * projector before the class studies it: a title slide, one slide per word,
 * and an end slide. Arrow keys, Space, and presentation clickers (which send
 * PageUp/PageDown) all drive it.
 *
 * Each word unfolds in presses, the way its flow says (slideFlow.ts) — by
 * default the word, then its meaning — so "next" walks through the reveals
 * before moving on, the way a teacher would with cards. The flow is the
 * presenter's to set, for the deck and for any one word.
 */
export function CollectionSlides({
  name, description, words: listWords, photo, suggestedTheme, linkTheme, onThemeChange, initialSlide = 0, onSlideChange, shareUrl, onClose,
  initialSetup, onSetupChange, setupSavedTo,
}: {
  name: string;
  description?: string | null;
  /** The list as filtered on its page; the setup's selection picks from it. */
  words: string[];
  /** The collection's cover photo, which the Photo theme sits on. */
  photo?: string;
  /** The theme made for this collection's topic — used until the presenter
   *  picks one of their own, and marked in the menu. */
  suggestedTheme?: SlideThemeId;
  /** A theme the link asked for (`?theme=`) — it wins over the presenter's
   *  saved pick, so a shared link looks the way its sender set it up. */
  linkTheme?: SlideThemeId;
  /** A theme picked from the menu, for the caller to put in the URL. */
  onThemeChange?: (id: SlideThemeId) => void;
  /** Where to open — the page keeps this in the URL, so a reload stays put. */
  initialSlide?: number;
  onSlideChange?: (slide: number) => void;
  /** The deck's own link, offered as "Copy link". */
  shareUrl?: string;
  onClose: () => void;
  /** How the slides unfold — the deck's flow and per-word flows. */
  initialSetup: SlideSetup;
  /** A changed setup, a moment after the last change, for the caller to keep. */
  onSetupChange: (setup: SlideSetup) => void;
  setupSavedTo: 'collection' | 'device';
}) {
  const intl = useIntl();
  const [setup, setSetup] = useState(initialSetup);
  // The words presented: all of the list, the teacher's picks, or a random set.
  const words = useMemo(() => selectedWords(setup.selection, listWords), [setup.selection, listWords]);
  // A random set drawn for a different list (words added or filtered away
  // since), or for a different count, is drawn again.
  useEffect(() => {
    if (setup.selection.mode !== 'random' || drawIsCurrent(setup.selection, listWords)) return;
    setSetup((s) => ({ ...s, selection: { ...s.selection, drawn: drawWords(listWords, s.selection.count) } }));
  }, [setup.selection, listWords]);
  // Slide 0 is the title, 1..n the words, n+1 the end.
  const [slide, setSlide] = useState(() => Math.min(Math.max(initialSlide, 0), words.length + 1));
  // The last press shown on a word's slide; Infinity shows it whole. The
  // slide reports how many presses it has (`steps`), which a part with
  // nothing to show can change after it opens.
  const [step, setStep] = useState(0);
  const [steps, setSteps] = useState(1);
  const [flowScope, setFlowScope] = useState<'deck' | 'word'>('deck');
  const [revealFirst, setRevealFirst] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(true);
  // Remembered per device, like the theme: a teacher who hides them for one
  // class usually teaches the next the same way.
  const [showExampleTranslations, setShowExampleTranslations] = useState(loadShowExampleTranslations);
  const toggleExampleTranslations = useCallback(() => setShowExampleTranslations((on) => {
    saveShowExampleTranslations(!on);
    return !on;
  }), []);
  const [themeId, setThemeId] = useState<SlideThemeId>(() => linkTheme ?? loadSlideTheme() ?? suggestedTheme ?? 'app');
  // One menu open at a time.
  type Menu = 'search' | 'words' | 'theme' | 'flow' | 'download' | 'options';
  const [menu, setMenu] = useState<Menu | null>(null);
  const toggleMenu = (m: Menu) => setMenu((cur) => (cur === m ? null : m));
  const theme = slideTheme(themeId, !!photo);
  const themes = availableSlideThemes(!!photo);
  // Only a pick made here is remembered on the device; one that arrived in a
  // link is that link's, and shouldn't become the presenter's default.
  const pickTheme = (id: SlideThemeId) => { setThemeId(id); saveSlideTheme(id); onThemeChange?.(id); };
  const last = words.length + 1;
  const word = slide >= 1 && slide <= words.length ? words[slide - 1] : null;
  // A new selection moves the deck: to the word on screen if it's still in
  // it, otherwise the first word — the title stays the title.
  const shownWord = useRef(word);
  useEffect(() => { shownWord.current = word; });
  const deckKey = words.join('\n');
  const firstDeck = useRef(deckKey);
  useEffect(() => {
    if (deckKey === firstDeck.current) return;
    firstDeck.current = deckKey;
    const at = shownWord.current ? words.indexOf(shownWord.current) : -1;
    setSlide((s) => (s === 0 ? 0 : at >= 0 ? at + 1 : 1));
    setStep(0);
  }, [deckKey, words]);
  const flow = word ? flowFor(setup, word) : setup.flow;
  const at = revealFirst ? Infinity : Math.min(step, steps - 1);
  const { isPro } = useIsPro();
  // From the title slide on, so the first word's doodle is in hand by the time
  // it's shown.
  const doodles = useDeckDoodles(words, Math.max(slide - 1, 0), isPro);

  const next = useCallback(() => {
    if (word && at < steps - 1) { setStep(at + 1); return; }
    setSlide((s) => Math.min(s + 1, last));
    setStep(0);
  }, [word, at, steps, last]);

  const prev = useCallback(() => {
    if (word && at > 0 && at !== Infinity) { setStep(at - 1); return; }
    setSlide((s) => Math.max(s - 1, 0));
    // Stepping back lands on a slide already seen, so show it whole.
    setStep(Infinity);
  }, [word, at]);

  const goTo = (s: number) => { setSlide(s); setStep(0); };

  // Saved a moment after the last change — a teacher clicking a count up
  // five times is one save, not five — and on the way out.
  const pendingSetup = useRef<SlideSetup | null>(null);
  const saveSetup = useRef(onSetupChange);
  useEffect(() => { saveSetup.current = onSetupChange; });
  // Compared with what the deck opened on, not the prop: a caller may well
  // build a new setup object on every render.
  const openedOn = useRef(setup);
  useEffect(() => {
    if (setup === openedOn.current) return;
    pendingSetup.current = setup;
    const t = setTimeout(() => { pendingSetup.current = null; saveSetup.current(setup); }, 700);
    return () => clearTimeout(t);
  }, [setup]);
  useEffect(() => () => { if (pendingSetup.current) saveSetup.current(pendingSetup.current); }, []);

  // Reported from an effect, not the setters: `next`/`prev` change the slide
  // through an updater, and the caller's URL write doesn't belong in there.
  const reportSlide = useRef(onSlideChange);
  useEffect(() => { reportSlide.current = onSlideChange; });
  useEffect(() => { reportSlide.current?.(slide); }, [slide]);

  // The file is built from the setup and the theme on screen, colours read
  // off the deck itself so a theme's look comes along whatever it's made of.
  const deckRef = useRef<HTMLDivElement>(null);
  const [exporting, setExporting] = useState(false);
  const download = async (mode: ExportMode) => {
    const root = deckRef.current;
    if (!root || exporting) return;
    setExporting(true);
    setMenu(null);
    const css = getComputedStyle(root);
    const color = (v: string, fallback: string) => cssColorToHex(css.getPropertyValue(v), fallback);
    const toastId = toast.loading(intl.formatMessage({ id: 'collections.slidesDownloadPreparing' }, { done: 0, total: words.length }));
    try {
      await downloadSlides({
        name, description, words, setup, mode,
        colors: {
          bg: color('--color-bg-primary', 'FFFFFF'),
          text: color('--color-text-primary', '1F2937'),
          secondary: color('--color-text-secondary', '374151'),
          muted: color('--color-text-muted', '6B7280'),
          accent: color('--color-accent-cyan', '0891B2'),
          accent2: color('--color-accent-purple', '7C3AED'),
          card: color('--color-bg-card', 'F3F4F6'),
        },
        dark: theme.dark,
        showExampleTranslations,
        labels: {
          synonyms: intl.formatMessage({ id: 'collections.flowPart.synonyms' }),
          antonyms: intl.formatMessage({ id: 'collections.flowPart.antonyms' }),
          ccq: intl.formatMessage({ id: 'collections.flowPart.ccq' }),
          ccqNotes: intl.formatMessage({ id: 'collections.slidesDownloadCcqNotes' }),
          wordCount: (count) => intl.formatMessage({ id: 'collections.wordCount' }, { count }),
        },
        onProgress: (done, total) => toast.loading(
          intl.formatMessage({ id: 'collections.slidesDownloadPreparing' }, { done, total }), { id: toastId },
        ),
      });
      toast.success(intl.formatMessage({ id: 'collections.slidesDownloaded' }), { id: toastId });
    } catch (err) {
      console.warn('[slides] download failed', err);
      toast.error(intl.formatMessage({ id: 'collections.slidesDownloadFailed' }), { id: toastId });
    } finally {
      setExporting(false);
    }
  };

  const copyLink = async () => {
    if (!shareUrl) return;
    try {
      // The link carries the look on screen, however it was arrived at — a
      // pick, a saved default or the topic's suggestion.
      const url = new URL(shareUrl);
      url.searchParams.set('theme', themeId);
      await navigator.clipboard.writeText(url.toString());
      toast.success(intl.formatMessage({ id: 'collections.slidesLinkCopied' }));
    } catch {
      toast.error(intl.formatMessage({ id: 'collections.couldNotShare' }));
    }
  };

  useEffect(() => {
    for (let i = 0; i < LOOKAHEAD; i++) {
      const w = words[slide + i];
      if (w) warmWordData(w);
    }
  }, [slide, words]);

  useEffect(() => () => stopSpeaking(), []);

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen?.().catch(() => {});
  };
  // Leaving the deck shouldn't leave the browser stuck in fullscreen.
  useEffect(() => () => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
  }, []);

  // Captured at the window and stopped there: the deck covers the app, so the
  // app's own shortcuts — the Navbar's "/" and ⌘K search — would open behind
  // it, invisible, and take the keyboard away from the slides.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault(); e.stopPropagation(); setMenu('search');
        return;
      }
      if (mod || e.altKey) return;
      // Typing in the search box is typing, and Space on a switch in the flow
      // menu flips the switch — neither drives the deck.
      const target = e.target as HTMLElement | null;
      if (target?.closest?.('input, textarea')) return;
      if (e.key !== 'Escape' && target?.closest?.('[data-deck-menu]')) return;
      let handled = true;
      switch (e.key) {
        case 'ArrowRight': case 'ArrowDown': case 'PageDown': case ' ': case 'Enter':
          e.preventDefault(); next(); break;
        case 'ArrowLeft': case 'ArrowUp': case 'PageUp': case 'Backspace':
          e.preventDefault(); prev(); break;
        case 'Home': e.preventDefault(); goTo(0); break;
        case 'End': e.preventDefault(); goTo(last); break;
        case 's': case 'S': if (word) void speakText(word); break;
        case 'f': case 'F': toggleFullscreen(); break;
        case 't': case 'T': toggleExampleTranslations(); break;
        case '/': e.preventDefault(); setMenu('search'); break;
        case 'Escape':
          // An open menu closes first; fullscreen's own Escape exits that.
          if (menu) setMenu(null);
          else if (!document.fullscreenElement) onClose();
          break;
        default: handled = false;
      }
      if (handled) e.stopPropagation();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [next, prev, last, word, onClose, toggleExampleTranslations, menu]);

  const pct = (slide / last) * 100;
  // The title and end slides are the deck's covers: their own stage, a band
  // across the middle for the title, and the theme's mark behind it.
  const cover = slide === 0 || !word;
  const chip = (on: boolean) =>
    `flex items-center gap-1.5 px-2.5 h-8 rounded-lg text-xs font-bold border transition-colors ${
      on ? 'border-accent-cyan/40 bg-accent-cyan/10 text-accent-cyan' : 'border-border text-text-muted hover:text-text-primary'
    }`;

  return (
    <div
      ref={deckRef}
      className="fixed inset-0 z-[70] flex flex-col overflow-hidden bg-bg-primary text-text-primary select-none"
      style={slideThemeStyle(theme, cover)}
      role="dialog"
      aria-modal
      aria-label={name}
    >
      <SlideDecor kind={theme.decor} photo={photo} />
      {cover && (
        <Icon
          icon={theme.icon}
          aria-hidden
          className="pointer-events-none absolute -bottom-[8vmin] -right-[6vmin] text-[58vmin] text-accent-cyan opacity-[0.07] rotate-[-12deg]"
        />
      )}

      {/* Positioned, so they paint above the decor. */}
      <div className="relative h-1 bg-bg-tertiary">
        <div className="h-full bg-accent-cyan transition-all duration-300" style={{ width: `${pct}%` }} />
      </div>

      <div className="relative z-20 flex items-center gap-2 px-4 py-3">
        <span className="flex-1 min-w-0 truncate text-sm font-bold text-text-muted">{name}</span>
        <div className="relative">
          <button onClick={() => toggleMenu('search')} aria-expanded={menu === 'search'} className={chip(menu === 'search')}
            title={intl.formatMessage({ id: 'collections.slidesSearchTitle' })}>
            <Icon icon="lucide:search" />
          </button>
          {menu === 'search' && (
            <SlideSearch
              words={words}
              current={slide - 1}
              onPick={(i) => { goTo(i + 1); setMenu(null); }}
              onClose={() => setMenu(null)}
            />
          )}
        </div>
        <div className="relative">
          <button onClick={() => toggleMenu('words')} aria-expanded={menu === 'words'} className={chip(menu === 'words' || setup.selection.mode !== 'all')}
            title={intl.formatMessage({ id: 'collections.wordsTitle' })}>
            <Icon icon={setup.selection.mode === 'random' ? 'lucide:dices' : 'lucide:list-checks'} />
            <span className="hidden sm:inline">
              {setup.selection.mode === 'all'
                ? <FormattedMessage id="collections.wordsButton" />
                : <FormattedMessage id="collections.wordsButtonSome" values={{ n: words.length, total: listWords.length }} />}
            </span>
          </button>
          {menu === 'words' && (
            <SlideWordsPanel
              words={listWords}
              selection={setup.selection}
              onChange={(selection) => setSetup((s) => ({ ...s, selection }))}
              presented={words.length}
              savedTo={setupSavedTo}
            />
          )}
        </div>
        <div className="relative">
          <button onClick={() => toggleMenu('flow')} aria-expanded={menu === 'flow'} className={chip(menu === 'flow')}
            title={intl.formatMessage({ id: 'collections.slidesFlowTitle' })}>
            <Icon icon="lucide:list-ordered" />
            <span className="hidden sm:inline"><FormattedMessage id="collections.slidesFlow" /></span>
          </button>
          {menu === 'flow' && (
            <SlideFlowPanel
              setup={setup}
              onChange={setSetup}
              word={word}
              scope={flowScope}
              onScope={setFlowScope}
              savedTo={setupSavedTo}
            />
          )}
        </div>
        <div className="relative">
          <button onClick={() => toggleMenu('download')} aria-expanded={menu === 'download'} disabled={exporting}
            className={`${chip(menu === 'download')} disabled:opacity-50`}
            title={intl.formatMessage({ id: 'collections.slidesDownload' })}>
            <Icon icon={exporting ? 'lucide:loader-circle' : 'lucide:download'} className={exporting ? 'animate-spin' : ''} />
          </button>
          {menu === 'download' && (
            <div data-deck-menu className="absolute right-0 top-full mt-2 z-10 w-72 rounded-xl border border-border bg-bg-card shadow-xl p-1.5 flex flex-col gap-0.5">
              {(['word', 'click'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => void download(m)}
                  className="flex items-start gap-2.5 px-2 py-2 rounded-lg text-left hover:bg-bg-tertiary transition-colors"
                >
                  <Icon icon={m === 'word' ? 'lucide:file-text' : 'lucide:files'} className="text-base shrink-0 mt-0.5 text-accent-cyan" />
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-bold text-text-primary"><FormattedMessage id={`collections.slidesDownload.${m}`} /></span>
                    <span className="block text-[11px] leading-snug text-text-muted"><FormattedMessage id={`collections.slidesDownloadHint.${m}`} /></span>
                  </span>
                </button>
              ))}
              <p className="px-2 pt-1.5 pb-1 mt-1 border-t border-border text-[11px] leading-snug text-text-muted">
                <FormattedMessage id="collections.slidesDownloadNote" />
              </p>
            </div>
          )}
        </div>
        <div className="relative">
          <button onClick={() => toggleMenu('theme')} aria-expanded={menu === 'theme'} className={chip(menu === 'theme')}
            title={intl.formatMessage({ id: 'collections.slidesTheme' })}>
            <Icon icon="lucide:palette" />
            <span className="hidden sm:inline"><FormattedMessage id="collections.slidesTheme" /></span>
          </button>
          {menu === 'theme' && (
            <div className="absolute right-0 top-full mt-2 z-10 w-56 max-h-[70vh] overflow-y-auto rounded-xl border border-border bg-bg-card shadow-xl p-1.5 flex flex-col gap-0.5">
              {themes.map((t) => (
                <button
                  key={t.id}
                  onClick={() => { pickTheme(t.id); setMenu(null); }}
                  aria-pressed={t.id === themeId}
                  className={`flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-sm font-bold text-left transition-colors ${
                    t.id === themeId ? 'bg-accent-cyan/10 text-accent-cyan' : 'text-text-secondary hover:bg-bg-tertiary'
                  }`}
                >
                  <Icon icon={t.icon} className="text-base shrink-0" />
                  <span className="flex-1"><FormattedMessage id={t.labelId} /></span>
                  {t.id === suggestedTheme && t.id !== themeId && (
                    <span className="text-[9px] font-extrabold uppercase tracking-wider px-1.5 py-px rounded bg-accent-cyan/15 text-accent-cyan">
                      <FormattedMessage id="collections.slidesThemeSuggested" />
                    </span>
                  )}
                  {t.id === themeId && <Icon icon="lucide:check" />}
                </button>
              ))}
            </div>
          )}
        </div>
        {/* The settings a presenter sets once and leaves — out of the way, so
            the bar stays quiet on the projector. */}
        <div className="relative">
          <button onClick={() => toggleMenu('options')} aria-expanded={menu === 'options'} className={chip(menu === 'options')}
            title={intl.formatMessage({ id: 'collections.slidesOptions' })}>
            <Icon icon="lucide:settings-2" />
          </button>
          {menu === 'options' && (
            <div className="absolute right-0 top-full mt-2 z-10 w-64 rounded-xl border border-border bg-bg-card shadow-xl p-1.5 flex flex-col gap-0.5">
              <OptionToggle icon="lucide:eye" on={revealFirst} onToggle={() => setRevealFirst((v) => !v)}
                labelId="collections.slidesShowMeaning" hintId="collections.slidesShowMeaningTitle" />
              <OptionToggle icon="lucide:volume-2" on={autoSpeak} onToggle={() => setAutoSpeak((v) => !v)}
                labelId="collections.slidesAutoSpeak" hintId="collections.slidesAutoSpeakTitle" />
              <OptionToggle icon="lucide:languages" on={showExampleTranslations} onToggle={toggleExampleTranslations}
                labelId="collections.slidesExampleTranslations" hintId="collections.slidesExampleTranslationsTitle" />
              {shareUrl && (
                <>
                  <div className="my-1 h-px bg-border" />
                  <button
                    onClick={() => { void copyLink(); setMenu(null); }}
                    className="flex items-center gap-2.5 px-2 py-2 rounded-lg text-sm font-bold text-left text-text-secondary hover:bg-bg-tertiary transition-colors"
                  >
                    <Icon icon="lucide:link" className="text-base shrink-0" />
                    <span className="flex-1"><FormattedMessage id="collections.slidesCopyLink" /></span>
                  </button>
                </>
              )}
            </div>
          )}
        </div>
        <button onClick={toggleFullscreen} className={chip(false)} title={intl.formatMessage({ id: 'collections.slidesFullscreen' })}>
          <Icon icon="lucide:maximize" />
        </button>
        <button onClick={onClose} className={chip(false)} title={intl.formatMessage({ id: 'collections.close' })}>
          <Icon icon="lucide:x" />
        </button>
      </div>

      {/* Clicking the stage advances, like a clicker — buttons inside it
          (speak the word, an example) stop that themselves. */}
      <div
        data-stage
        className="relative flex-1 min-h-0 overflow-y-auto flex flex-col px-6 py-8 cursor-pointer"
        onClick={(e) => {
          // A click away from an open menu only closes it.
          if (menu) { setMenu(null); return; }
          if (!(e.target as HTMLElement).closest('button')) next();
        }}
      >
        {cover && (
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 h-[min(18rem,60%)] bg-bg-card/55 border-y-2 border-border backdrop-blur-[2px]" />
        )}
        {/* Everything on a slide at 80%: the type and the doodle were sized
            for a projector across a room and crowded a laptop's screen. One
            zoom rather than every size by hand, so they keep their proportions. */}
        {/* `my-auto`, not `items-center` on the stage: a slide taller than the
            screen (every part of a word revealed) then scrolls, where centring
            would push its top and bottom out of reach. */}
        <div className="relative w-full my-auto" style={{ zoom: 0.8 }}>
          {slide === 0 ? (
            <div className="relative w-full max-w-3xl mx-auto text-center flex flex-col items-center gap-4">
              <Icon icon="lucide:presentation" className="text-5xl text-accent-cyan" />
              <h1 className="font-display font-extrabold text-text-primary text-4xl sm:text-6xl break-words">{name}</h1>
              {description && <p className="text-xl sm:text-2xl text-text-secondary">{description}</p>}
              <p className="text-lg text-text-muted"><FormattedMessage id="collections.wordCount" values={{ count: words.length }} /></p>
              <p className="text-sm text-text-muted mt-6"><FormattedMessage id="collections.slidesKeysHint" /></p>
            </div>
          ) : word ? (
            <WordSlide key={word} word={word} step={revealFirst ? Infinity : step} flow={flow} onSteps={setSteps} autoSpeak={autoSpeak}
              doodle={doodles[doodleKey(word)]} inkFilter={doodleFilter(theme)} theme={theme} showExampleTranslations={showExampleTranslations} />
          ) : (
            <div className="relative w-full max-w-3xl mx-auto text-center flex flex-col items-center gap-5">
              <Icon icon="lucide:party-popper" className="text-5xl text-accent-yellow" />
              <h2 className="font-display font-extrabold text-text-primary text-3xl sm:text-5xl">
                <FormattedMessage id="collections.slidesDone" values={{ count: words.length }} />
              </h2>
              <div className="flex flex-wrap justify-center gap-3">
                <button onClick={() => goTo(1)} className="btn-3d px-5 py-2.5 text-sm font-bold bg-accent-cyan text-bg-primary">
                  <FormattedMessage id="collections.slidesRestart" />
                </button>
                <button onClick={onClose} className="btn-3d px-5 py-2.5 text-sm font-bold bg-bg-tertiary text-text-primary">
                  <FormattedMessage id="collections.close" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="relative flex items-center justify-between gap-3 px-4 py-3">
        <button onClick={prev} disabled={slide === 0}
          className="w-11 h-11 rounded-xl border border-border bg-bg-tertiary text-text-secondary flex items-center justify-center hover:text-text-primary disabled:opacity-30"
          title={intl.formatMessage({ id: 'collections.slidesPrev' })}>
          <Icon icon="lucide:chevron-left" className="text-xl" />
        </button>
        {/* Backed, so a theme's grass or tablecloth never runs through it. */}
        <span className={`text-sm font-bold tabular-nums text-text-muted ${word ? 'px-2.5 py-0.5 rounded-full bg-bg-primary/80 backdrop-blur-sm' : ''}`}>
          {word ? `${slide} / ${words.length}` : ''}
          {word && setup.words[word] && (
            <Icon icon="lucide:file-pen" className="inline ml-1.5 -mt-0.5 text-accent-cyan"
              aria-label={intl.formatMessage({ id: 'collections.flowWordHasOwn' })} />
          )}
        </span>
        <button onClick={next} disabled={slide === last}
          className="w-11 h-11 rounded-xl border border-border bg-bg-tertiary text-text-secondary flex items-center justify-center hover:text-text-primary disabled:opacity-30"
          title={intl.formatMessage({ id: 'collections.next' })}>
          <Icon icon="lucide:chevron-right" className="text-xl" />
        </button>
      </div>
    </div>
  );
}
