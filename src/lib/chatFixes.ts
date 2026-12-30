// What an AI chat reply says about the learner's English, apart from what it
// says to them. The `chat` function ends each reply with a ~~~learnings block;
// here it's cut off and read into fixes for the message it answers.

import { readSort } from '../../supabase/functions/_shared/mistakes.ts';
import { normalizeWords } from './listeningRules';

export type FixKind = 'grammar' | 'vocabulary' | 'rephrase' | 'tip' | 'improved';

export interface ChatFix {
  kind: FixKind;
  /** The learner's words; empty for a tip, and for the whole answer said better. */
  said: string;
  /** For `improved`, the whole answer again. */
  better: string;
  why: string;
  /** For grammar, the lesson that teaches it. */
  lesson?: string;
}

const KINDS: FixKind[] = ['grammar', 'vocabulary', 'rephrase', 'tip', 'improved'];
const MARK = '~~~';

/** Each whole {…} in a JSON list. A reply cut short leaves the last one open: the ones before it still count. */
function objects(json: string): unknown[] {
  try {
    const all: unknown = JSON.parse(json);
    if (Array.isArray(all)) return all;
  } catch { /* cut short, or a stray comma: read what's whole */ }
  return (json.match(/\{[^{}]*\}/g) ?? []).flatMap((one) => {
    try { return [JSON.parse(one) as unknown]; } catch { return []; }
  });
}

const words = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

/** A reply as what to show and what it corrects. Nothing from the block's mark on is ever shown. */
export function readReply(raw: string): { text: string; fixes: ChatFix[] } {
  const at = raw.indexOf(MARK);
  if (at < 0) return { text: raw.trim(), fixes: [] };
  const block = raw.slice(at + MARK.length).replace(/^\w*/, '').split(MARK)[0];
  const fixes = objects(block).flatMap((o): ChatFix[] => {
    const r = o as { category?: unknown; original?: unknown; corrected?: unknown; explanation?: unknown; lesson?: unknown } | null;
    const kind = KINDS.find((k) => k === r?.category);
    const better = words(r?.corrected);
    return kind && better ? [{ kind, said: words(r?.original), better, why: words(r?.explanation), ...(kind === 'grammar' && { lesson: readSort(kind, r?.lesson).lesson }) }] : [];
  });
  return { text: raw.slice(0, at).trim(), fixes };
}

const plain = (s: string) => normalizeWords(s).join(' ');
const quotes = (answer: string, said: string) => !!plain(said) && ` ${plain(answer)} `.includes(` ${plain(said)} `);

/**
 * The fixes worth showing under an answer: ones that quote it, and that change
 * a word. Speech has no commas or capitals to correct, and a model sometimes
 * "corrects" what was never said. Tips quote nothing, and stay; so does the
 * answer said better, once, unless it only says the same words back.
 */
export function fixesFor(answer: string, fixes: ChatFix[]): ChatFix[] {
  const improved = fixes.find((f) => f.kind === 'improved' && plain(f.better) !== plain(answer));
  return fixes.filter((f) => f.kind === 'tip' || f === improved
    || (f.kind !== 'improved' && quotes(answer, f.said) && plain(f.said) !== plain(f.better)));
}

/** The ones about a phrase that was said. A tip isn't, and waits for the recap; the whole answer said better has a place of its own. */
export const spokenFixes = (fixes: ChatFix[] | undefined) => (fixes ?? []).filter((f) => f.kind !== 'tip' && f.kind !== 'improved');

/** The whole answer, the way to say it next time. */
export const improvedIn = (fixes: ChatFix[] | undefined) => fixes?.find((f) => f.kind === 'improved');

/** Real mistakes, to practise later. A smoother sentence is a suggestion, not one of these. */
export const mistakesIn = (fixes: ChatFix[]) =>
  fixes.flatMap(({ kind, ...f }) => (kind === 'grammar' || kind === 'vocabulary' ? [{ ...f, kind }] : []));
