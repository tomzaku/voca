// What was wrong in a text, as things to practise: from the corrections of one
// revision (Improve Writing) to phrases that make sense on their own.

import type { MistakeSort } from '../../supabase/functions/_shared/mistakes.ts';
import { sayable, type Fix } from './mistakes';

interface Correction extends MistakeSort { original: string; corrected: string; explanation: string }
interface Revision { text: string; corrections: Correction[] }

/** Longer than this already says what it's about. */
const SHORT = 2;
/** Words taken from each side of a short one. */
const AROUND = 2;

const tokens = (s: string) => s.split(/\s+/).filter(Boolean);
const bare = (s: string) => s.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, '');
const same = (a: string[], b: string[]) => a.length === b.length && a.every((w, i) => bare(w) === bare(b[i]));

/** `words` with each of `others` put right where it's found. */
function putRight(words: string[], others: Correction[]): string[] {
  let out = words;
  for (const o of others) {
    const was = tokens(o.original);
    const at = out.findIndex((_, i) => same(out.slice(i, i + was.length), was));
    if (was.length && at >= 0) out = [...out.slice(0, at), ...tokens(o.corrected), ...out.slice(at + was.length)];
  }
  return out;
}

/**
 * "on" → "in" is nothing to learn; "am interested on learning new" is. The
 * other mistakes nearby are put right on both sides, so each has just its own.
 * Null when it can't be told which "on" was meant.
 */
function inContext(c: Correction, text: string, revision: Revision): Pick<Fix, 'said' | 'better'> | null {
  const was = tokens(c.original);
  const others = revision.corrections.filter((o) => o !== c && o.kind && o.original);
  const revised = ` ${tokens(revision.text).map(bare).join(' ')} `;
  const found = text.split(/(?<=[.!?])\s+|\n+/).flatMap((sentence) => {
    const all = tokens(sentence);
    return all.flatMap((_, i) => {
      if (!same(all.slice(i, i + was.length), was)) return [];
      const before = putRight(all.slice(Math.max(0, i - AROUND), i), others);
      const after = putRight(all.slice(i + was.length, i + was.length + AROUND), others);
      const phrase = (middle: string) => bare([...before, middle, ...after].join(' '));
      return [{ said: phrase(bare(c.original)), better: phrase(bare(c.corrected)) }];
    });
  });
  const sure = found.filter((f) => revised.includes(` ${tokens(f.better).map(bare).join(' ')} `));
  return sure[0] ?? (found.length === 1 ? found[0] : null);
}

/** Only what was wrong: not the nicer wordings, nor anything the text never said. */
export function writingFixes(text: string, revision: Revision | undefined): Fix[] {
  return (revision?.corrections ?? []).flatMap((c) => {
    if (!c.kind || !c.original || !text.includes(c.original)) return [];
    // A misspelt word is itself the thing to learn.
    const alone = c.kind === 'spelling' || tokens(c.original).length > SHORT;
    const phrase = alone ? null : inContext(c, text, revision!);
    return [{ said: c.original, better: c.corrected, ...phrase, why: c.explanation, kind: c.kind, lesson: c.lesson }];
  }).filter(sayable);
}
