// Practising your own mistakes, with no UI: which fixes are worth keeping, when
// each comes round again, and whether it was said right this time.

import { LEARNED, MAX_KEPT, mistakeKey, type Mistake, type MistakeSource } from '../../supabase/functions/_shared/mistakes.ts';
import { DICTATION_PASS, gradeDictation, normalizeWords } from './listeningRules';

export { LEARNED, mistakeKey };
export type { Mistake };

/** A few a day, not a backlog to get through. */
export const PER_SESSION = 5;
/** Days until it's asked again, by how many times it's been right. */
const DAYS = [1, 3, 7, 16];
/** Longer than this is a whole answer rewritten, not a phrase to get right. */
const MAX_WORDS = 14;

interface Fix { said: string; better: string; why: string }

/** Midnight `days` from now, on the learner's clock: due from the morning, not at the same hour. */
function dayStart(now: number, days: number): number {
  const d = new Date(now);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days).getTime();
}

/** One thing to say: no "a / b" choices or "[noun]" gaps, and a change you can hear. */
function sayable({ said, better }: Fix): boolean {
  const words = normalizeWords(better);
  return words.length > 0 && words.length <= MAX_WORDS && !/[/()[\]…]|\.\.\./.test(better)
    && normalizeWords(said).join(' ') !== words.join(' ');
}

/** The list with these fixes in it, due now. One made before starts over. */
export function addFixes(list: Mistake[], fixes: Fix[], now: number, source: MistakeSource = 'speaking'): Mistake[] {
  const byKey = new Map(list.map((m) => [mistakeKey(m), m]));
  for (const { said, better, why } of fixes.filter(sayable)) {
    byKey.set(mistakeKey({ said, better }), { said, better, why, source, step: 0, dueAt: now, at: now });
  }
  return trim([...byKey.values()]);
}

/** Learned ones go first when there are too many, then the ones left longest. */
const trim = (list: Mistake[]) => (list.length <= MAX_KEPT ? list
  : [...list].sort((a, b) => Number(a.step >= LEARNED) - Number(b.step >= LEARNED) || b.at - a.at).slice(0, MAX_KEPT));

export const dueMistakes = (list: Mistake[], now: number) =>
  list.filter((m) => m.step < LEARNED && m.dueAt <= now).sort((a, b) => a.dueAt - b.dueAt || b.at - a.at);

/** Right moves it further off each time; wrong brings it back tomorrow. */
export function answered(m: Mistake, right: boolean, now: number): Mistake {
  const step = right ? Math.min(m.step + 1, LEARNED) : 0;
  return { ...m, step, dueAt: dayStart(now, right ? DAYS[Math.min(m.step, DAYS.length - 1)] : DAYS[0]), at: now };
}

/** Not theirs: the recogniser misheard, say. Never asked again unless it's made again. */
export const dismissed = (m: Mistake, now: number): Mistake => ({ ...m, step: LEARNED, at: now });

/** Both copies as one, the newer of each; and what the server hasn't got yet. */
export function mergeMistakes(mine: Mistake[], server: Mistake[]): { all: Mistake[]; unsaved: Mistake[] } {
  const theirs = new Map(server.map((m) => [mistakeKey(m), m]));
  const unsaved = mine.filter((m) => m.at > (theirs.get(mistakeKey(m))?.at ?? -1));
  for (const m of unsaved) theirs.set(mistakeKey(m), m);
  return { all: trim([...theirs.values()]), unsaved };
}

/** Whether these words were said, on their own or inside a longer sentence. */
export function saidPhrase(phrase: string, heard: string): boolean {
  const want = ` ${normalizeWords(phrase).join(' ')} `;
  if (want.trim() === '') return false;
  return ` ${normalizeWords(heard).join(' ')} `.includes(want) || gradeDictation(phrase, heard).accuracy >= DICTATION_PASS;
}

/** What became of last time's fixes in a new answer. Ones that never came up say nothing either way. */
export function settleFixes(fixes: Fix[], answer: string): { said: string; better: string; fixed: boolean }[] {
  const has = (phrase: string) => ` ${normalizeWords(answer).join(' ')} `.includes(` ${normalizeWords(phrase).join(' ')} `);
  return fixes.flatMap(({ said, better }) => {
    const fixed = has(better);
    return fixed || has(said) ? [{ said, better, fixed }] : [];
  });
}
