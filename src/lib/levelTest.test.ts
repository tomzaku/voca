import { describe, expect, it } from 'vitest';
import { CEFR_WORDS } from '../data/cefrWords';
import { buildPhase, FAKES_PER_PHASE, goesOn, PHASES, recommendLevel, WORDS_PER_BAND, type PhaseWord } from './levelTest';

const phases = PHASES.map(buildPhase);
const real = (list: PhaseWord[], upTo = 6) => list.filter((w) => w.band !== null && w.band <= upTo).map((w) => w.word);
const fakes = (list: PhaseWord[]) => list.filter((w) => w.band === null).map((w) => w.word);
const level = (shown: PhaseWord[], known: string[]) => recommendLevel(shown, new Set(known)).collectionId;

describe('level test', () => {
  it('hides a few made-up words in each round, none of them in the word list', () => {
    const words = new Set(CEFR_WORDS.map((w) => w.word.toLowerCase()));
    for (const p of phases) {
      expect(fakes(p)).toHaveLength(FAKES_PER_PHASE);
      expect(p).toHaveLength(WORDS_PER_BAND * 2 + FAKES_PER_PHASE);
    }
    const all = PHASES.flatMap((p) => p.fakes);
    expect(all.filter((w) => words.has(w))).toEqual([]);
    expect(new Set(all).size).toBe(all.length);
  });

  it('believes someone who leaves the made-up words alone', () => {
    expect(goesOn(phases[0], new Set(real(phases[0])))).toBe(true);
    expect(level(phases.flat(), real(phases.flat()))).toBe('level-6');
    expect(level(phases.slice(0, 2).flat(), real(phases.flat(), 3))).toBe('level-3');
  });

  it('forgives one slip', () => {
    const known = [...real(phases[0]), fakes(phases[0])[0]];
    expect(goesOn(phases[0], new Set(known))).toBe(true);
    expect(level(phases[0], known)).toBe('level-2');
  });

  it("doesn't believe someone who taps everything", () => {
    const all = phases[0].map((w) => w.word);
    expect(goesOn(phases[0], new Set(all))).toBe(false);
    expect(level(phases[0], all)).toBe('level-1');
  });

  it('starts at the beginning when nothing is known, or only a few hard words', () => {
    expect(level(phases[0], [])).toBe('level-1');
    expect(level(phases.flat(), phases[2].filter((w) => w.band === 6).map((w) => w.word))).toBe('level-1');
  });
});
