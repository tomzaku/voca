// What band a learner is at in each IELTS skill, worked out from what they've
// had marked, with no UI. Estimates all: the practice here is shorter than the
// exam, and no examiner has heard them.

import type { IeltsResult, IeltsSkill } from './ieltsResults';

/** An essay's band; the essays themselves are the `ielts-submissions` resource. */
export interface Essay { task: 1 | 2; band: number; at: number }

type Counted = Extract<IeltsSkill, 'listening' | 'reading'>;

// Fewest right out of 40 for each band, as the test's owners publish them (the
// lower Listening ones are the usual estimates). Reading is Academic's: every
// passage here is.
const BAND_FROM: Record<Counted, [right: number, band: number][]> = {
  listening: [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [11, 4], [8, 3.5], [6, 3], [4, 2.5]],
  reading: [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5]],
};
const LOWEST = 2;
const QUESTIONS = 40;

/** The band for a count of right answers, however many questions there were. */
export function countedBand(skill: Counted, { correct, total }: { correct: number; total: number }): number {
  const right = Math.round((correct / total) * QUESTIONS);
  return BAND_FROM[skill].find(([from]) => right >= from)?.[1] ?? LOWEST;
}

/** To the nearest half, a quarter going up: how IELTS rounds an overall band. */
export const roundBand = (n: number) => Math.floor(n * 2 + 0.5) / 2;

const mean = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length;

/** Task 2 counts double, as it does in the exam. */
export function writingBand(task1: number | null, task2: number | null): number | null {
  if (task1 === null || task2 === null) return task1 ?? task2;
  return roundBand((task1 + task2 * 2) / 3);
}

/** An essay too short to send to be marked still has a band: nothing is 0, a line or two is 1. */
export const shortEssayBand = (words: number) => (words === 0 ? 0 : 1);

export interface Point { at: number; band: number }
export interface Estimate {
  band: number;
  /** Speaking is a half band wide: marked from a transcript, it can't be surer. */
  high?: number;
  /** The estimate after each attempt, oldest first. */
  trend: Point[];
}

/** Seeing a passage again soon after is a test of memory. */
const REPEAT_MS = 60 * 86_400_000;
const POINTS = 12;

/** Attempts at something not seen lately, oldest first. */
function fresh(results: IeltsResult[]): IeltsResult[] {
  const last = new Map<string, number>();
  return [...results].sort((a, b) => a.at - b.at).filter((r) => {
    const before = last.get(r.itemId);
    last.set(r.itemId, r.at);
    return before === undefined || r.at - before > REPEAT_MS;
  });
}

/** `estimate` after each attempt; a mock's parts are one. */
function follow<T extends { at: number; mock?: string }>(oldestFirst: T[], estimate: (soFar: T[]) => { band: number; high?: number }): Estimate | null {
  if (!oldestFirst.length) return null;
  const ends = oldestFirst.flatMap((r, i) => (r.mock && oldestFirst[i + 1]?.mock === r.mock ? [] : [i])).slice(-POINTS);
  return {
    ...estimate(oldestFirst),
    trend: ends.map((i) => ({ at: oldestFirst[i].at, band: estimate(oldestFirst.slice(0, i + 1)).band })),
  };
}

/** The newest attempts, back until there are as many questions as the exam has. */
function pooled(skill: Counted, soFar: IeltsResult[]) {
  let correct = 0, total = 0;
  for (let i = soFar.length - 1; i >= 0 && total < QUESTIONS; i--) {
    correct += soFar[i].score!.correct;
    total += soFar[i].score!.total;
  }
  return { band: countedBand(skill, { correct, total }) };
}

/** The last few of each, so one bad day passes. */
const RECENT = 3;

export type Picture = Record<IeltsSkill, Estimate | null>;

export function ieltsPicture(results: IeltsResult[], essays: Essay[]): Picture {
  const counted = (skill: Counted, list: IeltsResult[]) => follow(fresh(list.filter((r) => r.skill === skill && r.score)), (soFar) => pooled(skill, soFar));
  const oldestFirst = [...essays].sort((a, b) => a.at - b.at);
  const speaking = results.filter((r) => r.skill === 'speaking' && r.band).sort((a, b) => a.at - b.at);
  return {
    // Practising a section shows its transcript, so only a mock says what they can hear.
    listening: counted('listening', results.filter((r) => r.mock)),
    reading: counted('reading', results),
    writing: follow(oldestFirst, (soFar) => {
      const lately = (task: 1 | 2) => {
        const bands = soFar.filter((e) => e.task === task).slice(-RECENT).map((e) => e.band);
        return bands.length ? mean(bands) : null;
      };
      return { band: roundBand(writingBand(lately(1), lately(2)) ?? 0) };
    }),
    speaking: follow(speaking, (soFar) => {
      const low = Math.min(8.5, Math.floor(mean(soFar.slice(-RECENT).map((r) => (r.band!.low + r.band!.high) / 2)) * 2) / 2);
      return { band: low, high: low + 0.5 };
    }),
  };
}

const middle = (b: { band: number; high?: number }) => (b.band + (b.high ?? b.band)) / 2;

/** The overall band — only once all four skills have one, as three of them say little about it. */
export function overallBand(skills: Record<IeltsSkill, { band: number; high?: number } | null>): number | null {
  const all = Object.values(skills);
  return all.every((s) => s !== null) ? roundBand(mean(all.map(middle))) : null;
}

/** The skill holding the overall band back: the lowest, when it's under the target and not all level. */
export function weakest(skills: Picture, target: number | null): IeltsSkill | null {
  const known = (Object.entries(skills) as [IeltsSkill, Estimate | null][]).flatMap(([skill, e]) => (e ? [{ skill, band: middle(e) }] : []));
  if (known.length < 2) return null;
  const low = known.reduce((a, b) => (b.band < a.band ? b : a));
  if (target !== null && low.band >= target) return null;
  return known.some((k) => k.band > low.band) ? low.skill : null;
}

const SPEAKING_PARTS = 3;

export interface MockReport {
  id: string;
  at: number;
  skills: Record<IeltsSkill, { band: number; high?: number } | null>;
  /** Right answers, for the two that count them. */
  scores: Partial<Record<IeltsSkill, { correct: number; total: number }>>;
  overall: number | null;
}

/** One mock test's bands, from the results it left. */
export function mockReport(id: string, results: IeltsResult[]): MockReport {
  const own = results.filter((r) => r.mock === id);
  const scores: MockReport['scores'] = {};
  const counted = (skill: Counted) => {
    const list = own.filter((r) => r.skill === skill && r.score);
    if (!list.length) return null;
    const score = list.reduce((n, r) => ({ correct: n.correct + r.score!.correct, total: n.total + r.score!.total }), { correct: 0, total: 0 });
    scores[skill] = score;
    return { band: countedBand(skill, score) };
  };
  const latest = (skill: 'writing' | 'speaking', n: number) => own.filter((r) => r.skill === skill && r.band).sort((a, b) => b.at - a.at).slice(0, n).map((r) => r.band!);
  const [essays] = latest('writing', 1);
  // Two parts out of three aren't a Speaking test. Sat again, the last time counts.
  const parts = latest('speaking', SPEAKING_PARTS);
  const spoken = Math.floor(mean(parts.map((b) => (b.low + b.high) / 2)) * 2) / 2;
  const skills = { listening: counted('listening'), reading: counted('reading'), writing: essays ? { band: essays.low } : null, speaking: parts.length < SPEAKING_PARTS ? null : { band: spoken, high: spoken + 0.5 } };
  return { id, at: Number(id) || Math.min(...own.map((r) => r.at)), skills, scores, overall: overallBand(skills) };
}

/** Every mock test sat, newest first. */
export const mockReports = (results: IeltsResult[]): MockReport[] =>
  [...new Set(results.flatMap((r) => (r.mock ? [r.mock] : [])))].map((id) => mockReport(id, results)).sort((a, b) => b.at - a.at);
