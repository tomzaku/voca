import { describe, expect, it } from 'vitest';
import { collectionReviewWords, reviewLists } from './reviewLists';
import type { WordProgress } from '../types';

const NOW = Date.parse('2026-08-02T12:00:00.000Z');
const at = (days: number) => new Date(NOW + days * 86_400_000).toISOString();
const map = (...ps: WordProgress[]) => Object.fromEntries(ps.map((p) => [p.word, p]));
const word = (w: string, dueIn: number, extra: Partial<WordProgress> = {}): WordProgress =>
  ({ word: w, status: 'known', correct: 1, seenAt: at(-1), dueAt: at(dueIn), ...extra });

describe('reviewLists', () => {
  it('leaves out words never answered and words skipped for good', () => {
    const lists = reviewLists(map(
      word('ok', -1, { bookmarked: true }),
      { word: 'unanswered', bookmarked: true, seenAt: at(0) },
      word('dismissed', -1, { status: 'dismissed', bookmarked: true }),
    ), NOW);
    expect(lists.saved).toEqual(['ok']);
    expect(lists.recent).toEqual(['ok']);
    expect(lists.due).toEqual(['ok']);
  });

  it('puts due words first, then the next to fall due', () => {
    const lists = reviewLists(map(
      word('later', 9, { bookmarked: true }), word('soon', 2, { bookmarked: true }), word('due', -3, { bookmarked: true }),
    ), NOW);
    expect(lists.saved).toEqual(['due', 'soon', 'later']);
    expect(lists.due).toEqual(['due']);
  });

  it('orders recent by when a word was seen, not by when it is due', () => {
    const lists = reviewLists(map(word('old', -5, { seenAt: at(-9) }), word('new', 5, { seenAt: at(0) })), NOW);
    expect(lists.recent).toEqual(['new', 'old']);
  });

  it('sorts words into struggling and mastered', () => {
    const lists = reviewLists(map(word('hard', -1, { status: 'skipped' }), word('done', 30, { mastered: true })), NOW);
    expect(lists.struggling).toEqual(['hard']);
    expect(lists.mastered).toEqual(['done']);
  });
});

describe('collectionReviewWords', () => {
  it('matches whatever the casing and returns the progress spelling, once', () => {
    const progress = map(word('Apple', 3), word('pear', -1));
    expect(collectionReviewWords(['apple', 'APPLE', 'pear', 'fig'], progress, NOW)).toEqual(['pear', 'Apple']);
  });
});
