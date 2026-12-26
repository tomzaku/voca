// What a learner got wrong and is practising to get right: the shape the
// `mistakes` function keeps, shared with the app. Free of Deno imports so
// vitest can pin it (src/lib/mistakes.test.ts).

import { lessonId } from './grammarLessons.ts';

export const MISTAKE_SOURCES = ['speaking', 'writing'] as const;
export type MistakeSource = (typeof MISTAKE_SOURCES)[number];

/** Grammar; the wrong word, or words that don't go together; right, but not how anyone says it; or, in writing, misspelt. */
export const MISTAKE_KINDS = ['grammar', 'vocabulary', 'phrasing', 'spelling'] as const;
export type MistakeKind = (typeof MISTAKE_KINDS)[number];

/** What sort of mistake, and for grammar the lesson that teaches it, as far as anyone said. */
export interface MistakeSort { kind?: MistakeKind; lesson?: string }

/** An AI's or a caller's word for it, checked: a lesson only goes with grammar. */
export function readSort(kind: unknown, lesson: unknown): MistakeSort {
  const known = MISTAKE_KINDS.find((k) => k === kind);
  const taught = known === 'grammar' ? lessonId(lesson) : undefined;
  return { ...(known && { kind: known }), ...(taught && { lesson: taught }) };
}

/** Right this many times, days apart, and it's learned. */
export const LEARNED = 5;
/** The most one request may save; the app keeps no more than MAX_KEPT. */
export const MAX_BATCH = 100;
export const MAX_KEPT = 200;
const MAX_PHRASE = 200;
const MAX_WHY = 300;
const YEAR = 366 * 86_400_000;

export interface Mistake extends MistakeSort {
  /** Their own words, as they came out. */
  said: string;
  better: string;
  why: string;
  source: MistakeSource;
  /** Times said right in a row, 0 to LEARNED. */
  step: number;
  /** Epoch ms it comes round again. */
  dueAt: number;
  /** Epoch ms it last changed: the newer copy wins between two devices. */
  at: number;
}

const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}' ]/gu, ' ').replace(/\s+/g, ' ').trim();

/** The same slip, fixed the same way, is one mistake however often it's made. */
export const mistakeKey = (m: Pick<Mistake, 'said' | 'better'>) => `${plain(m.said)} > ${plain(m.better)}`;

const line = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '');
const time = (v: unknown, latest: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(Math.max(0, Math.round(v)), latest) : null);

/** One thing an examiner put right. */
export interface Fix extends MistakeSort { said: string; better: string; why: string }

/** The most kept with one essay: what the examiner is asked for. */
const MAX_FIXES = 8;

/** An essay's fixes, trimmed and clamped; ones that change nothing are dropped. */
export function readFixList(v: unknown): Fix[] {
  if (!Array.isArray(v)) return [];
  return v.slice(0, MAX_FIXES).flatMap((f): Fix[] => {
    const said = line(f?.said, MAX_PHRASE), better = line(f?.better, MAX_PHRASE);
    return said && better && said !== better ? [{ said, better, why: line(f.why, MAX_WHY), ...readSort(f.kind, f.lesson) }] : [];
  });
}

/** The caller's mistakes, trimmed and clamped, one of each; unreadable ones are dropped. */
export function readMistakes(v: unknown, now: number): Mistake[] {
  if (!Array.isArray(v)) return [];
  const out = new Map<string, Mistake>();
  for (const m of v.slice(0, MAX_BATCH)) {
    const said = line(m?.said, MAX_PHRASE);
    const better = line(m?.better, MAX_PHRASE);
    // A clock that runs fast mustn't make its copy unbeatable.
    const at = time(m?.at, now);
    const dueAt = time(m?.dueAt, now + YEAR);
    if (!plain(said) || !plain(better) || at === null || dueAt === null) continue;
    const source = MISTAKE_SOURCES.find((s) => s === m.source) ?? 'speaking';
    const step = Number.isInteger(m.step) ? Math.min(Math.max(0, m.step), LEARNED) : 0;
    const read = { said, better, why: line(m.why, MAX_WHY), source, ...readSort(m.kind, m.lesson), step, dueAt, at };
    const key = mistakeKey(read);
    if ((out.get(key)?.at ?? -1) <= at) out.set(key, read);
  }
  return [...out.values()];
}
