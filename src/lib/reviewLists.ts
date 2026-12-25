// The lists a review set can be drawn from, and how a set is picked from one.
//
// Only words with a review schedule are ever listed: one never answered has
// nothing to recall yet, and belongs to Flashcards.

import type { WordProgress } from '../types';
import { progressLookup, wordBucket } from './progress';
import { dueTime, dueWords, inReview, isDue, pickSitting } from './spacedRepetition';

export type ReviewListId = 'due' | 'struggling' | 'saved' | 'recent' | 'mastered';
export const REVIEW_LISTS: ReviewListId[] = ['due', 'struggling', 'saved', 'recent', 'mastered'];

const reviewable = (p: WordProgress) => p.status !== 'dismissed' && inReview(p);

/** Due words first (mixed as `pickSitting` does), then whatever falls due next. */
function dueFirst(words: WordProgress[], now: number): WordProgress[] {
  const due = words.filter((p) => isDue(p, now)).sort((a, b) => dueTime(a) - dueTime(b));
  const later = words.filter((p) => !isDue(p, now)).sort((a, b) => dueTime(a) - dueTime(b));
  return [...pickSitting(due, due.length), ...later];
}

/** Every built-in list, each in the order a set is taken from it. */
export function reviewLists(progress: Record<string, WordProgress>, now = Date.now()): Record<ReviewListId, string[]> {
  const all = Object.values(progress).filter(reviewable);
  const names = (list: WordProgress[]) => list.map((p) => p.word);
  const due = dueWords(progress, now);
  return {
    due: names(pickSitting(due, due.length)),
    struggling: names(dueFirst(all.filter((p) => wordBucket(p) === 'difficult'), now)),
    saved: names(dueFirst(all.filter((p) => p.bookmarked), now)),
    // Newest first and not due first, or a backlog would make it the due list again.
    recent: names([...all].sort((a, b) => b.seenAt.localeCompare(a.seenAt))),
    mastered: names(dueFirst(all.filter((p) => p.mastered), now)),
  };
}

/** The words of a collection that can be reviewed, under the spelling their
 *  progress is kept by (a collection may use another casing). */
export function collectionReviewWords(words: string[], progress: Record<string, WordProgress>, now = Date.now()): string[] {
  const find = progressLookup(progress);
  const found = new Map<string, WordProgress>();
  for (const w of words) {
    const p = find(w);
    if (p && reviewable(p)) found.set(p.word, p);
  }
  return dueFirst([...found.values()], now).map((p) => p.word);
}
