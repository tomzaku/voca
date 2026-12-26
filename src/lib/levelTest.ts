// Three-round "tap the words you know" level test — shared by onboarding, the
// Find-my-level page and the world. Each round just displays words (no data
// loading, so it's instant): simple → everyday → advanced.
//
// Tapping is easy to overdo, and the whole plan is built on the answer, so each
// round hides a few words that don't exist. Someone who taps those is tapping
// words they only half recognise, and the real ones count for less.

import { CEFR_WORDS, type CefrLevel } from '../data/cefrWords';
import { getCollection } from './collections';

export interface PhaseSpec {
  /** Message ids — formatted at render time so the language can change. */
  nameId: string;
  descriptionId: string;
  bands: [CefrLevel, CefrLevel];
  /** Made up: in no dictionary, but shaped like the real words of the round. */
  fakes: string[];
}

export const PHASES: PhaseSpec[] = [
  {
    nameId: 'levelTest.phaseSimple', descriptionId: 'levelTest.phaseSimpleDesc', bands: [1, 2],
    fakes: ['plonder', 'grebble', 'snove', 'flomp', 'dreek', 'chorple', 'mabbit', 'drenny', 'clasten', 'frape', 'tashy', 'skonder', 'mendry', 'brundle'],
  },
  {
    nameId: 'levelTest.phaseEveryday', descriptionId: 'levelTest.phaseEverydayDesc', bands: [3, 4],
    fakes: ['prestive', 'contrade', 'hobrant', 'perlane', 'revality', 'condular', 'mestive', 'fortend', 'sumpious', 'clandage', 'pernative', 'disparal', 'harrowly', 'fluctive'],
  },
  {
    nameId: 'levelTest.phaseAdvanced', descriptionId: 'levelTest.phaseAdvancedDesc', bands: [5, 6],
    fakes: ['abrascent', 'veridious', 'perspilant', 'obfusion', 'mendacrity', 'lugubrant', 'incalitous', 'pertinacle', 'quiverous', 'susperate', 'ineffant', 'recrudity', 'dolorant', 'equivolous'],
  },
];

export const WORDS_PER_BAND = 5;
export const FAKES_PER_PHASE = 3; // 2 bands × 5 + 3 = 13 word chips per round
const KNOWN_THRESHOLD = 0.5;      // "mostly knows" a band → half its words
/** Below this the next round's words would only be guesses. */
const NEXT_THRESHOLD = 0.6;

export interface PhaseWord {
  word: string;
  /** Null for a word that doesn't exist. */
  band: CefrLevel | null;
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** One round's word chips: WORDS_PER_BAND from each of its two bands, and a few that don't exist. */
export function buildPhase(spec: PhaseSpec): PhaseWord[] {
  const out: PhaseWord[] = shuffle(spec.fakes).slice(0, FAKES_PER_PHASE).map((word) => ({ word, band: null }));
  for (const band of spec.bands) {
    const pool = CEFR_WORDS.filter((w) => w.level === band);
    out.push(...shuffle(pool).slice(0, WORDS_PER_BAND).map((w) => ({ word: w.word, band })));
  }
  return shuffle(out);
}

/**
 * What share of taps to disbelieve. One more than there were made-up words, so
 * a single slip costs little and tapping everything costs nearly all of it.
 */
function overclaimed(shown: PhaseWord[], known: Set<string>): number {
  const fakes = shown.filter((w) => w.band === null);
  return fakes.filter((w) => known.has(w.word)).length / (fakes.length + 1);
}

/** Known share of some real words, less what's disbelieved. */
function believed(words: PhaseWord[], known: Set<string>, less: number): number {
  return words.length ? words.filter((w) => known.has(w.word)).length / words.length - less : 0;
}

/** Whether a round went well enough to ask harder words. */
export const goesOn = (words: PhaseWord[], known: Set<string>): boolean =>
  believed(words.filter((w) => w.band !== null), known, overclaimed(words, known)) >= NEXT_THRESHOLD;

/**
 * Recommend a Level collection from everything shown across the rounds played:
 * the deepest band the user knows at least half of, and half of all before it
 * too — a few lucky taps far up don't make a level. Nothing known → Level 1.
 */
export function recommendLevel(shown: PhaseWord[], known: Set<string>): { collectionId: string; label: string } {
  const less = overclaimed(shown, known);
  let comfort: CefrLevel = 1;
  for (const band of [1, 2, 3, 4, 5, 6] as CefrLevel[]) {
    const own = shown.filter((w) => w.band === band);
    const upTo = shown.filter((w) => w.band !== null && w.band <= band);
    if (believed(own, known, less) >= KNOWN_THRESHOLD && believed(upTo, known, less) >= KNOWN_THRESHOLD) comfort = band;
  }
  const collectionId = `level-${comfort}`;
  return { collectionId, label: getCollection(collectionId).name };
}
