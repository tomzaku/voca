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

/** A look back over the words answered lately: today, or the last seven days. */
export type Recap = 'today' | 'week';
export const RECAPS: Recap[] = ['today', 'week'];
export const RECAP_LABEL: Record<Recap, string> = { today: 'review.recapToday', week: 'review.recapWeek' };
export const isRecap = (v: string | null): v is Recap => RECAPS.includes(v as Recap);
export const recapHref = (recap: Recap) => `/review?recap=${recap}`;

/** The words given a graded answer in that time, newest first. Whole local
 *  days, today included, so it holds the same words the daily goal counts. */
export function recapWords(progress: Record<string, WordProgress>, recap: Recap, now = Date.now()): WordProgress[] {
  const from = new Date(now);
  from.setHours(0, 0, 0, 0);
  if (recap === 'week') from.setDate(from.getDate() - 6);
  return Object.values(progress)
    .filter((p) => reviewable(p) && p.lastReviewedAt && Date.parse(p.lastReviewedAt) >= from.getTime())
    .sort((a, b) => Date.parse(b.lastReviewedAt!) - Date.parse(a.lastReviewedAt!));
}

/** The order to review a recap in: what was forgotten comes first. */
export function recapSitting(words: WordProgress[]): string[] {
  const missed = words.filter((p) => p.status === 'skipped');
  const kept = words.filter((p) => p.status !== 'skipped');
  return [...missed, ...kept].map((p) => p.word);
}

/** Which recap to offer when the day's words are done: the week on its last
 *  study day (weeks end on Sunday), otherwise just today. `studyDays` are
 *  weekdays with 0 = Sunday; absent means every day. */
export function recapToOffer(studyDays: number[] | undefined, today = new Date()): Recap {
  const fromMonday = (d: number) => (d + 6) % 7;
  const last = studyDays?.length ? Math.max(...studyDays.map(fromMonday)) : 6;
  return fromMonday(today.getDay()) === last ? 'week' : 'today';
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
