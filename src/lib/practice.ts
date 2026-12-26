// How this device's practice and the account's copy become one. The stores
// themselves are useSpeakingProgress and useListeningProgress.

import type { PracticeBank, PracticeMark } from '../../supabase/functions/_shared/practice.ts';

export { PRACTICE_BANKS, type PracticeBank, type PracticeMark } from '../../supabase/functions/_shared/practice.ts';

export interface QuestionProgress {
  /** Times marked practiced — answering out loud, or an AI session on it. */
  count: number;
  /** Epoch ms of the last practice; absent once unmarked. */
  practicedAt?: number;
  saved?: boolean;
  /** Last result, for banks that grade an attempt (Listening's quizzes). */
  score?: { correct: number; total: number };
  /** Epoch ms it last changed; absent on what was kept before it synced. */
  at?: number;
}

export type BankProgress = Record<string, QuestionProgress>;

export const toMark = (bank: PracticeBank, id: string, p: QuestionProgress): PracticeMark => ({
  bank, id, count: p.count, saved: !!p.saved, at: p.at ?? p.practicedAt ?? 0,
  ...(p.practicedAt !== undefined && { practicedAt: p.practicedAt }),
  ...(p.score && { score: p.score }),
});

const fromMark = ({ count, practicedAt, saved, score, at }: PracticeMark): QuestionProgress => ({
  count, saved, at,
  ...(practicedAt !== undefined && { practicedAt }),
  ...(score && { score }),
});

/**
 * One bank from both copies: the newer of each item, and which of this
 * device's the account hasn't got. An item from before syncing can't say when
 * it was saved, so there the two are added together instead.
 */
export function mergeBank(bank: PracticeBank, local: BankProgress, server: PracticeMark[], now: number): { all: BankProgress; unsaved: PracticeMark[] } {
  const all: BankProgress = { ...local };
  const theirs = new Set<string>();
  const changed: string[] = [];
  for (const m of server) {
    if (m.bank !== bank) continue;
    theirs.add(m.id);
    const mine = local[m.id];
    if (!mine) { all[m.id] = fromMark(m); continue; }
    const at = toMark(bank, m.id, mine).at;
    const winner = at > m.at ? mine : fromMark(m);
    if (mine.at === undefined && !!mine.saved !== m.saved) {
      all[m.id] = { ...winner, saved: true, at: now };
      changed.push(m.id);
    } else {
      all[m.id] = winner;
      if (at > m.at) changed.push(m.id);
    }
  }
  const unsaved = [...Object.keys(local).filter((id) => !theirs.has(id)), ...changed].map((id) => toMark(bank, id, all[id]));
  return { all, unsaved };
}
