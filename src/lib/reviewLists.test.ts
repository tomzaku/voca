import { describe, expect, it } from 'vitest';
import { collectionReviewWords, recapSitting, recapToOffer, recapWords, reviewLists } from './reviewLists';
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

describe('recap', () => {
  // Local times, since a recap covers local days.
  const now = new Date(2026, 7, 6, 15).getTime();
  const answered = (w: string, day: number, hour: number, extra: Partial<WordProgress> = {}) =>
    word(w, 3, { lastReviewedAt: new Date(2026, 7, day, hour).toISOString(), ...extra });
  const progress = map(
    answered('morning', 6, 0), answered('noon', 6, 12, { status: 'skipped' }), answered('yesterday', 5, 23),
    answered('firstDay', 0, 0), answered('tooOld', -1, 23), answered('hidden', 6, 9, { status: 'dismissed' }),
  );
  const names = (r: 'today' | 'week') => recapWords(progress, r, now).map((p) => p.word);

  it('covers whole local days, newest first', () => {
    expect(names('today')).toEqual(['noon', 'morning']);
    expect(names('week')).toEqual(['noon', 'morning', 'yesterday', 'firstDay']);
  });

  it('reviews forgotten words first', () => {
    const words = map(answered('a', 6, 12), answered('b', 6, 11, { status: 'skipped' }));
    expect(recapSitting(recapWords(words, 'today', now))).toEqual(['b', 'a']);
  });

  it('offers the week on its last study day', () => {
    const day = (d: number) => new Date(2026, 7, d); // 9 August 2026 is a Sunday
    expect(recapToOffer(undefined, day(9))).toBe('week');
    expect(recapToOffer(undefined, day(8))).toBe('today');
    expect(recapToOffer([1, 3, 5], day(7))).toBe('week');
    expect(recapToOffer([0, 1], day(3))).toBe('today');
  });
});

describe('collectionReviewWords', () => {
  it('matches whatever the casing and returns the progress spelling, once', () => {
    const progress = map(word('Apple', 3), word('pear', -1));
    expect(collectionReviewWords(['apple', 'APPLE', 'pear', 'fig'], progress, NOW)).toEqual(['pear', 'Apple']);
  });
});
