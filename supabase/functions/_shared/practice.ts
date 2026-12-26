// Which practice items a learner has done or saved: the shape the `practice`
// function keeps, shared with the app. Free of Deno imports so vitest can pin
// it (src/lib/practice.test.ts).

export const PRACTICE_BANKS = ['speaking', 'podcast', 'comprehension', 'ielts-listening', 'ielts-reading'] as const;
export type PracticeBank = (typeof PRACTICE_BANKS)[number];

export interface PracticeMark {
  bank: PracticeBank;
  id: string;
  /** Times marked practised. */
  count: number;
  /** Epoch ms of the last practice; absent once unmarked. */
  practicedAt?: number;
  saved: boolean;
  /** The last result, for banks that grade an attempt. */
  score?: { correct: number; total: number };
  /** Epoch ms it last changed: the newer copy wins between two devices. */
  at: number;
}

/** The most one request may save. */
export const MAX_BATCH = 200;
const MAX_ID = 100;
const MAX_COUNT = 100_000;
const MAX_TOTAL = 200;

export const markKey = (m: Pick<PracticeMark, 'bank' | 'id'>) => `${m.bank}:${m.id}`;

/** A key back into its two halves; null when it isn't one. */
export function splitKey(key: string): Pick<PracticeMark, 'bank' | 'id'> | null {
  const at = key.indexOf(':');
  const bank = PRACTICE_BANKS.find((b) => b === key.slice(0, at));
  const id = key.slice(at + 1);
  return bank && id ? { bank, id } : null;
}

const time = (v: unknown, latest: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(Math.max(0, Math.round(v)), latest) : null);

export function readScore(v: unknown): { correct: number; total: number } | undefined {
  const { correct, total } = (v ?? {}) as Record<string, unknown>;
  return Number.isInteger(correct) && Number.isInteger(total) && (total as number) >= 1 && (total as number) <= MAX_TOTAL
    && (correct as number) >= 0 && (correct as number) <= (total as number)
    ? { correct: correct as number, total: total as number } : undefined;
}

/** The caller's marks, clamped, one of each; unreadable ones are dropped. */
export function readMarks(v: unknown, now: number): PracticeMark[] {
  if (!Array.isArray(v)) return [];
  const out = new Map<string, PracticeMark>();
  for (const m of v.slice(0, MAX_BATCH)) {
    const bank = PRACTICE_BANKS.find((b) => b === m?.bank);
    const id = typeof m?.id === 'string' ? m.id.trim() : '';
    // A clock that runs fast mustn't make its copy unbeatable.
    const at = time(m?.at, now);
    if (!bank || !id || id.length > MAX_ID || at === null) continue;
    const practicedAt = time(m.practicedAt, now);
    const score = readScore(m.score);
    const mark: PracticeMark = {
      bank, id, at, saved: m.saved === true,
      count: Number.isInteger(m.count) ? Math.min(Math.max(0, m.count), MAX_COUNT) : 0,
      ...(practicedAt !== null && { practicedAt }),
      ...(score && { score }),
    };
    const key = markKey(mark);
    if ((out.get(key)?.at ?? -1) <= at) out.set(key, mark);
  }
  return [...out.values()];
}
