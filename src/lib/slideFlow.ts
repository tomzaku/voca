// How a word's slide unfolds in the collection deck (CollectionSlides): which
// parts it shows, in what order, and how many presses that takes.
//
// A flow is an ordered list of parts. Each part is on or off, and either opens
// with a press of its own or arrives together with the part above it — so
// "picture, then word, then everything else" and "meaning first, guess the
// word" are both just orderings. Counts say how much of a list part to show.
//
// A setup is the deck's flow plus per-word flows: a word that needs more
// synonyms, or concept check questions the rest don't, gets a flow of its own.
//
// Kept on the collection for its owner (PATCH /collections/:id `slides`), so a
// shared deck opens the way its teacher set it up, and on the device for
// anyone else. The server sanitizes with the same rules — see
// supabase/functions/_shared/slides.ts. Change one, change the other.

export type SlidePart =
  | 'picture' | 'word' | 'meaning' | 'translation'
  | 'examples' | 'synonyms' | 'antonyms' | 'ccq';

export const SLIDE_PARTS: SlidePart[] = ['picture', 'word', 'meaning', 'translation', 'examples', 'synonyms', 'antonyms', 'ccq'];

export interface FlowItem {
  part: SlidePart;
  on: boolean;
  /** Opens on the same press as the part above it. */
  withPrev: boolean;
}

/** The list parts, and how many of each a slide shows. */
export type CountedPart = 'examples' | 'synonyms' | 'antonyms' | 'ccq';
export const COUNT_LIMITS: Record<CountedPart, { min: number; max: number }> = {
  examples: { min: 1, max: 5 },
  synonyms: { min: 1, max: 10 },
  antonyms: { min: 1, max: 8 },
  ccq: { min: 1, max: 5 },
};

/**
 * How a slide is laid out. `stack` is one column; `split` puts the picture and
 * the word on the left and everything else on the right, for a slide with too
 * much to fit one column on a projector; `auto` stacks until the slide no
 * longer fits the screen, then splits. On a narrow screen every slide stacks.
 */
export type SlideLayout = 'auto' | 'stack' | 'split';
export const SLIDE_LAYOUTS: SlideLayout[] = ['auto', 'stack', 'split'];

export interface SlideFlow {
  items: FlowItem[];
  counts: Record<CountedPart, number>;
  layout: SlideLayout;
}

/**
 * Which of the list's words the deck presents: all of them, the ones the
 * teacher picked (in the list's order), or a random handful. The random draw
 * is kept, not redrawn on every open, so a reload mid-lesson doesn't reshuffle
 * the class's slides; "new random set" draws again.
 */
export type SelectionMode = 'all' | 'pick' | 'random';
export const SELECTION_MODES: SelectionMode[] = ['all', 'pick', 'random'];

export interface SlideSelection {
  mode: SelectionMode;
  /** The teacher's picks, for `pick`. */
  picked: string[];
  /** How many words to draw, for `random`. */
  count: number;
  /** The current draw, in its random order. */
  drawn: string[];
}

export interface SlideSetup {
  flow: SlideFlow;
  /** Per-word flows, keyed by the word as the collection lists it. */
  words: Record<string, SlideFlow>;
  selection: SlideSelection;
}

/** What the deck did before it was configurable: word and picture, then the rest. */
export const DEFAULT_FLOW: SlideFlow = {
  items: [
    { part: 'picture', on: true, withPrev: false },
    { part: 'word', on: true, withPrev: true },
    { part: 'meaning', on: true, withPrev: false },
    { part: 'translation', on: true, withPrev: true },
    { part: 'examples', on: true, withPrev: true },
    { part: 'synonyms', on: true, withPrev: true },
    { part: 'antonyms', on: false, withPrev: true },
    { part: 'ccq', on: false, withPrev: false },
  ],
  counts: { examples: 2, synonyms: 5, antonyms: 3, ccq: 3 },
  layout: 'auto',
};

export const DEFAULT_SELECTION: SlideSelection = { mode: 'all', picked: [], count: 10, drawn: [] };

export const DEFAULT_SETUP: SlideSetup = { flow: DEFAULT_FLOW, words: {}, selection: DEFAULT_SELECTION };

/** Ready-made orders, for the teacher who wants one click rather than a list. */
export const FLOW_PRESETS: { id: string; labelId: string; items: FlowItem[] }[] = [
  { id: 'word-first', labelId: 'collections.flowPresetWordFirst', items: DEFAULT_FLOW.items },
  {
    id: 'picture-first', labelId: 'collections.flowPresetPictureFirst',
    items: [
      { part: 'picture', on: true, withPrev: false },
      { part: 'word', on: true, withPrev: false },
      { part: 'meaning', on: true, withPrev: false },
      { part: 'translation', on: true, withPrev: true },
      { part: 'examples', on: true, withPrev: false },
      { part: 'synonyms', on: true, withPrev: true },
      { part: 'antonyms', on: true, withPrev: true },
      { part: 'ccq', on: true, withPrev: false },
    ],
  },
  {
    id: 'meaning-first', labelId: 'collections.flowPresetMeaningFirst',
    items: [
      { part: 'meaning', on: true, withPrev: false },
      { part: 'picture', on: true, withPrev: true },
      { part: 'word', on: true, withPrev: false },
      { part: 'translation', on: true, withPrev: true },
      { part: 'examples', on: true, withPrev: false },
      { part: 'synonyms', on: true, withPrev: true },
      { part: 'antonyms', on: false, withPrev: true },
      { part: 'ccq', on: true, withPrev: false },
    ],
  },
  {
    id: 'all-at-once', labelId: 'collections.flowPresetAllAtOnce',
    items: DEFAULT_FLOW.items.map((it, i) => ({ ...it, withPrev: i > 0 })),
  },
];

/** Most per-word flows kept — more than any real deck customizes. */
const MAX_WORD_FLOWS = 500;
const MAX_WORD_KEY = 100;
/** A collection's own word limit. */
const MAX_SELECTED = 2000;

const asWordList = (v: unknown): string[] => uniqueWords(
  (Array.isArray(v) ? v : []).filter((w): w is string => typeof w === 'string' && !!w && w.length <= MAX_WORD_KEY),
).slice(0, MAX_SELECTED);

function uniqueWords(xs: string[]): string[] {
  return [...new Set(xs)];
}

export function asSelection(v: unknown): SlideSelection {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const n = typeof o.count === 'number' && Number.isFinite(o.count) ? Math.round(o.count) : DEFAULT_SELECTION.count;
  return {
    mode: SELECTION_MODES.includes(o.mode as SelectionMode) ? o.mode as SelectionMode : 'all',
    picked: asWordList(o.picked),
    count: Math.min(MAX_SELECTED, Math.max(1, n)),
    drawn: asWordList(o.drawn),
  };
}

const clamp = (n: unknown, part: CountedPart): number => {
  const { min, max } = COUNT_LIMITS[part];
  const v = typeof n === 'number' && Number.isFinite(n) ? Math.round(n) : DEFAULT_FLOW.counts[part];
  return Math.min(max, Math.max(min, v));
};

/**
 * Anything → a whole flow. Every part appears exactly once (a missing one is
 * added, off, at the end; a repeat or an unknown one is dropped), and the word
 * is always on — it's the slide.
 */
export function asFlow(v: unknown): SlideFlow {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const seen = new Set<SlidePart>();
  const items: FlowItem[] = [];
  for (const raw of Array.isArray(o.items) ? o.items : []) {
    const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
    const part = r.part as SlidePart;
    if (!SLIDE_PARTS.includes(part) || seen.has(part)) continue;
    seen.add(part);
    items.push({ part, on: part === 'word' || r.on === true, withPrev: r.withPrev === true });
  }
  const layout: SlideLayout = SLIDE_LAYOUTS.includes(o.layout as SlideLayout) ? o.layout as SlideLayout : 'auto';
  if (!items.length) return { items: DEFAULT_FLOW.items.map((i) => ({ ...i })), counts: { ...DEFAULT_FLOW.counts }, layout };
  for (const part of SLIDE_PARTS) {
    if (!seen.has(part)) items.push({ part, on: part === 'word', withPrev: true });
  }
  const c = (o.counts && typeof o.counts === 'object' ? o.counts : {}) as Record<string, unknown>;
  return {
    items,
    counts: {
      examples: clamp(c.examples, 'examples'),
      synonyms: clamp(c.synonyms, 'synonyms'),
      antonyms: clamp(c.antonyms, 'antonyms'),
      ccq: clamp(c.ccq, 'ccq'),
    },
    layout,
  };
}

export function asSetup(v: unknown): SlideSetup {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const words: Record<string, SlideFlow> = {};
  const w = (o.words && typeof o.words === 'object' && !Array.isArray(o.words) ? o.words : {}) as Record<string, unknown>;
  for (const key of Object.keys(w).slice(0, MAX_WORD_FLOWS)) {
    if (key && key.length <= MAX_WORD_KEY) words[key] = asFlow(w[key]);
  }
  return { flow: o.flow ? asFlow(o.flow) : asFlow(DEFAULT_FLOW), words, selection: asSelection(o.selection) };
}

/** The flow a word's slide follows: its own, or the deck's. */
export function flowFor(setup: SlideSetup, word: string): SlideFlow {
  return setup.words[word] ?? setup.flow;
}

/** `count` of `words`, in random order. */
export function drawWords(words: string[], count: number, random: () => number = Math.random): string[] {
  const pool = [...words];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, Math.min(count, pool.length));
}

/**
 * Whether the stored draw still answers its settings for this list — the
 * right size, and every word still in it. If not, the deck draws again.
 */
export function drawIsCurrent(sel: SlideSelection, words: string[]): boolean {
  const all = new Set(words);
  return sel.drawn.length === Math.min(sel.count, words.length) && sel.drawn.every((w) => all.has(w));
}

/**
 * The words the deck presents, in the order it presents them. A pick with
 * nothing left in the list (every picked word since removed) shows the whole
 * list rather than an empty deck.
 */
export function selectedWords(sel: SlideSelection, words: string[]): string[] {
  if (sel.mode === 'pick') {
    const picked = new Set(sel.picked);
    const out = words.filter((w) => picked.has(w));
    return out.length ? out : words;
  }
  if (sel.mode === 'random') {
    const all = new Set(words);
    const out = sel.drawn.filter((w) => all.has(w));
    return out.length ? out : words;
  }
  return words;
}

/**
 * The flow as presses: each group is the parts one press reveals. Parts with
 * nothing to show (no picture drawn, a word without antonyms) are left out by
 * `has`, and a group left empty isn't a press at all — the class never clicks
 * into a blank. The first group is what the slide opens on.
 */
export function flowSteps(flow: SlideFlow, has: (part: SlidePart) => boolean = () => true): SlidePart[][] {
  const steps: SlidePart[][] = [];
  for (const it of flow.items) {
    if (!it.on) continue;
    const last = steps[steps.length - 1];
    if (it.withPrev && last) last.push(it.part);
    else steps.push([it.part]);
  }
  return steps.map((s) => s.filter(has)).filter((s) => s.length > 0);
}

const SETUP_KEY = (collectionId: string) => `voca:slides:setup:${collectionId}`;

/** This device's setup for a deck — for built-in topics, and lists that aren't yours. */
export function loadLocalSetup(collectionId: string): SlideSetup | null {
  try {
    const raw = localStorage.getItem(SETUP_KEY(collectionId));
    return raw ? asSetup(JSON.parse(raw)) : null;
  } catch { return null; }
}

export function saveLocalSetup(collectionId: string, setup: SlideSetup): void {
  try { localStorage.setItem(SETUP_KEY(collectionId), JSON.stringify(setup)); } catch { /* storage unavailable */ }
}

export function clearLocalSetup(collectionId: string): void {
  try { localStorage.removeItem(SETUP_KEY(collectionId)); } catch { /* storage unavailable */ }
}
