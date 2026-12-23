import { describe, expect, it } from 'vitest';
import { DUEL_SECONDS, duelHalves, duelPoints, duelResult, fillHalf, parseCount, parsePick, parseQuestions, parseWords } from './wordDuel';

describe('duelPoints', () => {
  it('scores right answers, more for quick ones, and nothing for wrong', () => {
    expect(duelPoints(true, 0)).toBe(150);
    expect(duelPoints(true, DUEL_SECONDS * 500)).toBe(125);
    expect(duelPoints(true, DUEL_SECONDS * 2000)).toBe(100);
    expect(duelPoints(false, 0)).toBe(0);
  });

  it('decides the duel', () => {
    expect(duelResult(300, 200)).toBe('won');
    expect(duelResult(200, 300)).toBe('lost');
    expect(duelResult(250, 250)).toBe('draw');
  });
});

describe('parseQuestions', () => {
  const q = { word: 'calm', prompt: 'not excited', options: ['calm', 'loud', 'fast', 'red'] };

  it('takes questions as sent', () => {
    expect(parseQuestions([q])).toEqual([q]);
  });

  it('turns away anything that is not a question', () => {
    expect(parseQuestions('hi')).toBeNull();
    expect(parseQuestions([])).toBeNull();
    expect(parseQuestions([{ ...q, options: ['loud', 'fast'] }])).toBeNull();
    expect(parseQuestions([{ ...q, prompt: 3 }])).toBeNull();
    expect(parseQuestions(Array(21).fill(q))).toBeNull();
  });
});

describe('the setup', () => {
  it('splits the words, the host taking the odd one', () => {
    expect(duelHalves(10)).toEqual({ host: 5, guest: 5 });
    expect(duelHalves(15)).toEqual({ host: 8, guest: 7 });
  });

  it('fills a half from the chosen words first, then the rest, with spares', () => {
    expect(fillHalf(['a', 'b'], ['b', 'c', 'd', 'e', 'f'], 2)).toEqual(['a', 'b', 'c', 'd']);
  });

  it('only takes a count the host could pick', () => {
    expect(parseCount(10)).toBe(10);
    expect(parseCount(11)).toBeNull();
    expect(parseCount('10')).toBeNull();
  });

  it('turns away a pick or words that are not one', () => {
    expect(parsePick({ kind: 'struggling', name: 'Struggling', size: 3 })).toEqual({ kind: 'struggling', name: 'Struggling', size: 3 });
    expect(parsePick({ kind: 'everything', name: 'x', size: 3 })).toBeNull();
    expect(parseWords(['calm', 3, ' calm ', '', 'loud'])).toEqual(['calm', 'loud']);
    expect(parseWords(Array.from({ length: 50 }, (_, i) => `w${i}`))).toHaveLength(20);
    expect(parseWords('calm')).toEqual([]);
  });
});
