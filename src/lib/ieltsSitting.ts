// A whole mock IELTS test in progress, with no UI: what's on the paper, and
// what's been answered so far.

import type { QuestionProgress } from './practice';
import type { IeltsSkill } from './ieltsResults';
import type { ReadingAnswers } from './readingRules';

export interface Sitting {
  /** When it was started; the results it leaves carry it (`mock`). */
  id: string;
  /** Handed in. */
  done: IeltsSkill[];
  // Each part's paper is drawn when it's opened, so the page needn't load every bank.
  listening?: { ids: string[]; answers: (number | null)[][]; /** Sections already played: each is heard once. */ heard: number; at: number };
  reading?: { ids: string[]; answers: ReadingAnswers[]; seconds: number };
  writing?: { ids: [string, string]; essays: [string, string]; seconds: number; /** Null until marked. */ bands: [number | null, number | null] };
}

export const newSitting = (now: number): Sitting => ({ id: String(now), done: [] });

/** Handing in twice (the clock and the button at once) is handing in once. */
export const withDone = (s: Sitting, skill: IeltsSkill): Sitting => (s.done.includes(skill) ? s : { ...s, done: [...s.done, skill] });

export const EXAM_MINUTES: Record<IeltsSkill, number> = { listening: 15, reading: 60, writing: 60, speaking: 14 };

/**
 * One from the pool for a test: something never done if there is any, else what
 * was done longest ago. Having seen it before is the one thing an exam never
 * allows. `random` is a parameter for the tests.
 */
export function pickFresh<T extends { id: string }>(pool: T[], done: Record<string, QuestionProgress | undefined>, random: () => number = Math.random): T {
  const when = (x: T) => done[x.id]?.practicedAt ?? 0;
  const oldest = Math.min(...pool.map(when));
  const of = pool.filter((x) => when(x) === oldest);
  return of[Math.min(of.length - 1, Math.floor(random() * of.length))];
}

/** Read this fast, and nothing was: speech that fails is passed over silently. */
const WORDS_PER_SECOND = 7;
export const playedThrough = (lines: { text: string }[], seconds: number): boolean =>
  seconds >= lines.reduce((n, l) => n + l.text.split(/\s+/).length, 0) / WORDS_PER_SECOND;
