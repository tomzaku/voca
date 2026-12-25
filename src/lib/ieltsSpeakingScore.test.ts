import { describe, expect, it } from 'vitest';
import { bandRange, rangeLabel, spokenRun } from './ieltsSpeakingScore';

const lines = [
  { speaker: 'a' as const, text: 'Do you like your home town?' },
  { speaker: 'b' as const, text: 'I love it, because the river runs right through the middle of the old town.' },
  { speaker: 'a' as const, text: 'Would you ever move away?' },
  { speaker: 'b' as const, text: 'Perhaps for work, but I would always come back in the end.' },
];
const take = (heard: string, score: number | null = null, seconds: number | null = null) => ({ heard, score, seconds });
const long = Array(35).fill('really').join(' ');

describe('spokenRun', () => {
  it('pairs each answer with its question, in script order', () => {
    const run = spokenRun(lines, new Map([[3, take('no I never leave', 60)], [1, take(long, 80, 20)]]));
    expect(run.turns).toEqual([
      { question: lines[0].text, answer: long, seconds: 20 },
      { question: lines[2].text, answer: 'no I never leave' },
    ]);
    expect(run.pronunciation).toBe(70);
    expect(run.enough).toBe(true);
  });

  it('leaves out the model answer read aloud, and turns with nothing heard', () => {
    const run = spokenRun(lines, new Map([[1, take(lines[1].text, 90)], [3, take(' ')]]));
    expect(run).toEqual({ turns: [], readModel: 1, pronunciation: null, enough: false });
  });

  it('never marks the examiner’s lines', () => {
    expect(spokenRun(lines, new Map([[0, take(long)]])).turns).toEqual([]);
  });
});

describe('bandRange', () => {
  const of = (a: number, b: number, c: number) => rangeLabel(bandRange({ bandFluency: a, bandLexical: b, bandGrammar: c }));
  it('is the half band the mean falls in, topping out at 9', () => {
    expect(of(6, 6, 7)).toBe('6.0–6.5');
    expect(of(6.5, 6.5, 7)).toBe('6.5–7.0');
    expect(of(9, 9, 9)).toBe('8.5–9.0');
    expect(of(0, 0, 0)).toBe('0.0–0.5');
  });
});
