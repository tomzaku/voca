import { describe, expect, it } from 'vitest';
import { bareWord, drawRound, drillAnswer, GRAMMAR_LESSONS, GRAMMAR_TOPICS, lessonMatches, ROUND_SIZE, type Drill, type GrammarLesson } from '.';

// Lesson content is hand-written, so these catch the slips that would break a
// drill on screen: a gap with no blank, an answer index off the end, a
// "wrong word" the player can't tap because it isn't there (or is there twice).
describe('Grammar lessons', () => {
  it('have unique ids the server accepts', () => {
    const ids = GRAMMAR_LESSONS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z0-9-]{1,60}$/);
  });

  it.each(GRAMMAR_LESSONS.map((l) => [l.id, l] as const))('%s has well-formed drills', (_, lesson) => {
    expect(lesson.drills.length).toBeGreaterThanOrEqual(15);
    expect(lesson.examples.length).toBeGreaterThan(0);
    expect(lesson.icon).toMatch(/^lucide:[a-z0-9-]+$/);
    for (const d of lesson.drills) {
      if (d.kind === 'choice') {
        expect(d.prompt.split('___').length, d.prompt).toBe(2);
        expect(d.options[d.answer], d.prompt).toBeDefined();
        expect(new Set(d.options).size, d.prompt).toBe(d.options.length);
      } else if (d.kind === 'error') {
        const hits = d.sentence.split(' ').filter((t) => bareWord(t) === d.wrong);
        expect(hits.length, d.sentence).toBe(1);
        expect(d.correct, d.sentence).not.toBe(d.sentence);
      } else {
        expect(d.chunks.length, d.chunks.join(' ')).toBeGreaterThanOrEqual(3);
      }
    }
  });

  it('puts every lesson under a topic the page lists', () => {
    const topics = new Set(GRAMMAR_TOPICS.map((t) => t.topic));
    for (const l of GRAMMAR_LESSONS) expect(topics.has(l.topic), l.id).toBe(true);
    for (const t of topics) expect(GRAMMAR_LESSONS.some((l) => l.topic === t), t).toBe(true);
  });

  it('searches in either language, with or without accents', () => {
    const find = (q: string) => GRAMMAR_LESSONS.filter((l) => lessonMatches(l, q)).map((l) => l.id);
    expect(find('present perfect')).toContain('present-perfect-experience');
    expect(find('cau dieu kien')).toEqual(expect.arrayContaining(['first-conditional', 'second-conditional', 'third-conditional']));
    expect(find('Câu bị động')).toContain('passive');
    expect(find('')).toHaveLength(GRAMMAR_LESSONS.length);
    expect(find('zzzz')).toEqual([]);
  });

  it('fills a "no word" gap without leaving a dash behind', () => {
    expect(drillAnswer({ kind: 'choice', prompt: 'I love ___ music.', options: ['the', '—'], answer: 1 })).toBe('I love music.');
    expect(drillAnswer({ kind: 'choice', prompt: '___ dogs bark.', options: ['The', '—'], answer: 1 })).toBe('Dogs bark.');
  });

  describe('a round', () => {
    // A seeded generator, so a failure replays.
    const seeded = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    const pool = (choice: number, error: number, order: number): GrammarLesson => ({
      ...GRAMMAR_LESSONS[0],
      drills: [
        ...Array.from({ length: choice }, (_, i): Drill => ({ kind: 'choice', prompt: `c${i} ___`, options: ['a', 'b'], answer: 0 })),
        ...Array.from({ length: error }, (_, i): Drill => ({ kind: 'error', sentence: `e${i} x`, wrong: 'x', correct: `e${i} y` })),
        ...Array.from({ length: order }, (_, i): Drill => ({ kind: 'order', chunks: [`o${i}`, 'b', 'c'] })),
      ],
    });

    it('asks ROUND_SIZE questions from a bigger pool, none twice, every kind there', () => {
      for (let seed = 1; seed <= 50; seed++) {
        const round = drawRound(pool(7, 4, 4), seeded(seed));
        expect(round).toHaveLength(ROUND_SIZE);
        expect(new Set(round).size).toBe(ROUND_SIZE);
        expect(new Set(round.map((d) => d.kind))).toEqual(new Set(['choice', 'error', 'order']));
      }
    });

    it('runs gap-fill → spot the error → build the sentence', () => {
      const rank = { choice: 0, error: 1, order: 2 };
      const kinds = drawRound(pool(7, 4, 4), seeded(7)).map((d) => rank[d.kind]);
      expect(kinds).toEqual([...kinds].sort((a, b) => a - b));
    });

    it('keeps a kind with a single drill, and asks everything from a small pool', () => {
      expect(drawRound(pool(12, 2, 1), seeded(3)).filter((d) => d.kind === 'order')).toHaveLength(1);
      expect(drawRound(pool(3, 2, 2), seeded(3))).toHaveLength(7);
    });

    it('varies between rounds', () => {
      const lesson = pool(7, 4, 4);
      const a = drawRound(lesson, seeded(1)), b = drawRound(lesson, seeded(2));
      expect(a).not.toEqual(b);
    });
  });
});
