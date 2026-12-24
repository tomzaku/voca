import type { LineScore } from './useLineScores';

// Knowing when a line of a shared dialogue has been read, from live captions
// alone. A caption is everything its speaker has said since recognition last
// restarted, and it's revised as it grows ("to take way" → "to take away"),
// so what was said for *this* line has to be cut out of it first.

/** A line counts as read once this much of it came through. */
export const LINE_PASS = 70;
/** Quiet after the line's last word before moving on: long enough for a late word. */
const DONE_MS = 900;
/** Most of the line heard but not its end: maybe a pause, so wait longer. */
const NEARLY_PASS = 85;
const NEARLY_MS = 2200;
/** Quiet this long with the line unfinished: offer a hand. */
export const STUCK_MS = 4000;
/** People come in before the turn has moved on; words this recent are for the new line. */
const EARLY_MS = 2500;

/** How long to stay quiet before the line is over; null while it isn't read yet. */
export function waitToFinish(score: LineScore | null): number | null {
  if (!score || score.pct < LINE_PASS) return null;
  const last = lastOf(score.words.filter((w) => /[\p{L}\p{N}]/u.test(w.word)));
  if (last?.ok) return DONE_MS;
  return score.pct >= NEARLY_PASS ? NEARLY_MS : null;
}

const lastOf = <T,>(xs: T[]): T | undefined => xs[xs.length - 1];
const split = (t: string) => t.split(/\s+/).filter(Boolean);
const plain = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

/** What `text` adds to `before`, though its last few words may have been
 *  revised or its start cut off. All of it when it doesn't carry on from there. */
export function freshWords(before: string, text: string): string {
  const b = split(before).map(plain), raw = split(text), t = raw.map(plain);
  if (!b.length) return text.trim();
  for (let drop = 0; drop <= 3 && drop < b.length; drop++) {
    const end = b.length - drop, from = Math.max(0, end - 5);
    const anchor = b.slice(from, end);
    // The place nearest where it was: the same words may be said again later.
    let found = -1;
    for (let i = 0; i + anchor.length <= t.length; i++) {
      if (from === 0 && i > 0) break; // too little to go on anywhere but the start
      if (anchor.every((w, k) => w === t[i + k]) && (found < 0 || Math.abs(i - from) < Math.abs(found - from))) found = i;
    }
    if (found >= 0) return raw.slice(found + anchor.length + drop).join(' ');
  }
  return text.trim();
}

/** One speaker's captions, and what of them was said for the line now being read. */
export class LineEar {
  private log: { t: number; text: string }[] = [];
  private base = '';
  /** Said for this line before recognition restarted part-way through it. */
  private kept = '';

  /** A new line starts. `early`: the other player had the last one, so this
   *  speaker's latest words may already be this line. Returns those words. */
  open(now: number, early: boolean): string {
    const cut = early ? now - EARLY_MS : now;
    this.base = lastOf(this.log.filter((l) => l.t <= cut))?.text ?? '';
    this.kept = '';
    return this.said();
  }

  hear(text: string, now: number): string {
    const last = lastOf(this.log)?.text ?? '';
    const had = split(last).length;
    if (had >= 3 && split(text).length < had / 2) {
      this.kept = this.said();
      this.base = '';
    }
    // Only recent captions matter, and the one just before them.
    const old = lastOf(this.log.filter((l) => l.t < now - EARLY_MS * 2));
    this.log = [...(old ? [old] : []), ...this.log.filter((l) => l.t >= now - EARLY_MS * 2), { t: now, text }];
    return this.said();
  }

  private said(): string {
    return `${this.kept} ${freshWords(this.base, lastOf(this.log)?.text ?? '')}`.trim();
  }
}
