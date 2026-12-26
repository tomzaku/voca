// Practising your own mistakes, with no UI: which fixes are worth keeping, when
// each comes round again, and whether it was said right this time.

import { LEARNED, MAX_KEPT, MISTAKE_KINDS, mistakeKey, type Fix, type Mistake, type MistakeKind, type MistakeSort, type MistakeSource } from '../../supabase/functions/_shared/mistakes.ts';
import { lessonId } from '../../supabase/functions/_shared/grammarLessons.ts';
import type { Drill } from '../../supabase/functions/_shared/mistakeDrills.ts';
import { DICTATION_PASS, gradeDictation, normalizeWords } from './listeningRules';

export { LEARNED, MAX_KEPT, MISTAKE_KINDS, mistakeKey };
export type { Fix, Mistake, MistakeKind };

/** A few a day, not a backlog to get through. */
export const PER_SESSION = 5;
/** Days until it's asked again, by how many times it's been right. */
const DAYS = [1, 3, 7, 16];
/** Longer than this is a whole answer rewritten, not a phrase to get right. */
const MAX_WORDS = 14;

/** Its kind and lesson, or the ones known before when this copy has none. */
const sortOf = (m: MistakeSort, before?: MistakeSort): MistakeSort => {
  const { kind, lesson } = m.kind ? m : before ?? {};
  return { ...(kind && { kind }), ...(lesson && { lesson }) };
};

/** Midnight `days` from now, on the learner's clock: due from the morning, not at the same hour. */
function dayStart(now: number, days: number): number {
  const d = new Date(now);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + days).getTime();
}

/** One thing to say: no "a / b" choices or "[noun]" gaps, and a change you can hear. */
export function sayable({ said, better }: Pick<Fix, 'said' | 'better'>): boolean {
  const words = normalizeWords(better);
  return words.length > 0 && words.length <= MAX_WORDS && !/[/()[\]…]|\.\.\./.test(better)
    && normalizeWords(said).join(' ') !== words.join(' ');
}

/** The list with these fixes in it, due now. One made before starts over. */
export function addFixes(list: Mistake[], fixes: Fix[], now: number, source: MistakeSource = 'speaking'): Mistake[] {
  const byKey = new Map(list.map((m) => [mistakeKey(m), m]));
  for (const fix of fixes.filter(sayable)) {
    const { said, better, why } = fix;
    const key = mistakeKey(fix);
    byKey.set(key, { said, better, why, source, ...sortOf(fix, byKey.get(key)), step: 0, dueAt: now, at: now });
  }
  return trim([...byKey.values()]);
}

/** Learned ones go first when there are too many, then the ones left longest. */
const trim = (list: Mistake[]) => (list.length <= MAX_KEPT ? list
  : [...list].sort((a, b) => Number(a.step >= LEARNED) - Number(b.step >= LEARNED) || b.at - a.at).slice(0, MAX_KEPT));

export const dueMistakes = (list: Mistake[], now: number) =>
  list.filter((m) => m.step < LEARNED && m.dueAt <= now).sort((a, b) => a.dueAt - b.dueAt || b.at - a.at);

/** Everything to look back over, the ones still being learned first. */
export const keptMistakes = (list: Mistake[]) =>
  list.filter((m) => !isDismissed(m)).sort((a, b) => Number(a.step >= LEARNED) - Number(b.step >= LEARNED) || b.at - a.at);

/** The next few to practise: what's due, or with nothing due, the ones left longest. */
export function nextMistakes(list: Mistake[], now: number): Mistake[] {
  const due = dueMistakes(list, now);
  return (due.length ? due : keptMistakes(list).sort((a, b) => a.at - b.at)).slice(0, PER_SESSION);
}

/** The lessons behind the grammar still being got wrong, most mistakes first, the latest breaking a tie. */
export function mistakeLessons(list: Mistake[]): { lesson: string; n: number }[] {
  const tally = new Map<string, { n: number; at: number }>();
  for (const m of list) {
    const lesson = lessonId(m.lesson);
    if (!lesson || m.step >= LEARNED) continue;
    const { n, at } = tally.get(lesson) ?? { n: 0, at: 0 };
    tally.set(lesson, { n: n + 1, at: Math.max(at, m.at) });
  }
  return [...tally].sort(([, a], [, b]) => b.n - a.n || b.at - a.at).map(([lesson, { n }]) => ({ lesson, n }));
}

/**
 * The one to take next; none without any. One already passed only counts
 * mistakes made since: it was taught, so older ones just need practising.
 */
export function weakLesson(list: Mistake[], passedAt: (lesson: string) => number | null): string | undefined {
  return mistakeLessons(list.filter((m) => {
    const lesson = lessonId(m.lesson);
    const passed = lesson ? passedAt(lesson) : null;
    return passed === null || (m.step === 0 && m.at > passed);
  }))[0]?.lesson;
}

/** Right moves it further off each time; wrong brings it back tomorrow. Right
 *  before it's due is only extra practice: remembering it that soon proves little. */
export function answered(m: Mistake, right: boolean, now: number): Mistake {
  if (right && m.dueAt > now) return { ...m, at: now };
  const step = right ? Math.min(m.step + 1, LEARNED) : 0;
  return { ...m, step, dueAt: dayStart(now, right ? DAYS[Math.min(m.step, DAYS.length - 1)] : DAYS[0]), at: now };
}

/** The new sentence to ask, a different one each time round; none the first time, which is their own. */
export const drillAt = (step: number, drills: Drill[]): Drill | undefined =>
  (step > 0 && drills.length ? drills[(step - 1) % drills.length] : undefined);

/** Not theirs: the recogniser misheard, say. Never asked again unless it's made again. */
export const dismissed = (m: Mistake, now: number): Mistake => ({ ...m, step: LEARNED, dueAt: 0, at: now });
/** A learned one is always set for later than it was answered; a dismissed one never is. */
const isDismissed = (m: Mistake) => m.step >= LEARNED && m.dueAt <= m.at;

/** Taken back: as it was, but newer than the dismissal everywhere. */
export const restored = (m: Mistake, now: number): Mistake => ({ ...m, at: now });

/** Both copies as one, the newer of each; and what the server hasn't got yet. */
export function mergeMistakes(mine: Mistake[], server: Mistake[]): { all: Mistake[]; unsaved: Mistake[] } {
  const theirs = new Map(server.map((m) => [mistakeKey(m), m]));
  const unsaved = mine.filter((m) => m.at > (theirs.get(mistakeKey(m))?.at ?? -1));
  for (const m of unsaved) theirs.set(mistakeKey(m), { ...m, ...sortOf(m, theirs.get(mistakeKey(m))) });
  return { all: trim([...theirs.values()]), unsaved };
}

/** Whether these words were said, on their own or inside a longer sentence. */
export function saidPhrase(phrase: string, heard: string): boolean {
  const want = ` ${normalizeWords(phrase).join(' ')} `;
  if (want.trim() === '') return false;
  return ` ${normalizeWords(heard).join(' ')} `.includes(want) || gradeDictation(phrase, heard).accuracy >= DICTATION_PASS;
}

/** Whether it was typed right: every word spelt as it should be, on its own or in a longer sentence. */
export function wrotePhrase(phrase: string, typed: string): boolean {
  const want = normalizeWords(phrase).join(' ');
  return want !== '' && ` ${normalizeWords(typed).join(' ')} `.includes(` ${want} `);
}

/** What became of last time's fixes in a new answer. Ones that never came up say nothing either way. */
export function settleFixes(fixes: Fix[], answer: string): { said: string; better: string; fixed: boolean }[] {
  const has = (phrase: string) => ` ${normalizeWords(answer).join(' ')} `.includes(` ${normalizeWords(phrase).join(' ')} `);
  return fixes.flatMap(({ said, better }) => {
    const fixed = has(better);
    return fixed || has(said) ? [{ said, better, fixed }] : [];
  });
}
