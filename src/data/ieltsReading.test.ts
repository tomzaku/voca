import { describe, expect, it } from 'vitest';
import { around, isRight, letter, numbered, numeral, questionCount, rightCount, TRUTHS } from '../lib/readingRules';
import { readingPassages } from './ieltsReading';

// A wrong key teaches the wrong thing, so every answer is held to the passage.
describe.each(readingPassages.map((p) => [p.id, p] as const))('%s', (_, p) => {
  const all = numbered(p).flatMap((g) => g.questions.map((q) => ({ g, q })));

  it('is as long as the test’s, with 13 or 14 questions', () => {
    const words = p.paragraphs.join(' ').split(/\s+/).length;
    expect(words).toBeGreaterThan(520);
    expect(words).toBeLessThan(950);
    expect([13, 14]).toContain(questionCount(p));
  });

  it('proves every answer with the passage’s own words, found once', () => {
    for (const { q } of all) {
      const where = p.paragraphs.filter((x) => q.proof && x.split(q.proof).length === 2);
      if (q.answers[0] === 'NOT GIVEN') expect(q.proof, q.text).toBeUndefined();
      else expect(where, `${q.n} ${q.proof}`).toHaveLength(1);
    }
  });

  it('has answers its own kind of question can have', () => {
    for (const { g, q } of all) {
      const at = p.paragraphs.findIndex((x) => around(x, q.proof));
      const [a] = q.answers;
      if (g.kind === 'truth') expect(TRUTHS).toContain(a);
      if (g.kind === 'choice') {
        expect(q.options).toHaveLength(4);
        expect(['A', 'B', 'C', 'D']).toContain(a);
      }
      if (g.kind === 'paragraph') expect(letter(at), q.text).toBe(a);
      if (g.kind === 'headings') {
        expect(letter(at)).toBe(q.text);
        expect(g.headings!.map((_h, i) => numeral(i))).toContain(a);
      }
      if (g.kind === 'gaps') {
        expect(q.text.split('___')).toHaveLength(2);
        // The British spelling is the passage's; others are accepted beside it.
        expect(q.proof!.toLowerCase(), q.text).toContain(a.toLowerCase());
        for (const x of q.answers) expect(x.split(' ').length).toBeLessThanOrEqual(g.maxWords!);
      }
    }
    for (const g of p.groups.filter((x) => x.kind === 'headings')) {
      expect(new Set(g.questions.map((q) => q.answers[0])).size).toBe(g.questions.length);
      expect(g.headings!.length).toBeGreaterThan(g.questions.length);
    }
  });
});

it('has one of each id, ten or more at every level', () => {
  expect(new Set(readingPassages.map((p) => p.id)).size).toBe(readingPassages.length);
  for (const level of [1, 2, 3]) expect(readingPassages.filter((p) => p.level === level).length).toBeGreaterThanOrEqual(10);
});

it('marks spelling, not capitals or spaces', () => {
  const [p] = readingPassages;
  const gap = numbered(p).flatMap((g) => g.questions).find((q) => q.answers[0] === 'front wheel')!;
  expect(isRight(gap, ' Front  wheel. ')).toBe(true);
  expect(isRight(gap, 'front weel')).toBe(false);
  expect(isRight(gap, undefined)).toBe(false);
  expect(rightCount(p, { 1: 'FALSE', 2: 'TRUE', 3: 'TRUE' })).toBe(2);
});
