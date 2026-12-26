// New sentences to practise an old mistake with: the same slip in other words,
// so what sticks is the rule and not the one phrase. Shared by the function
// that writes them and the app. Free of Deno imports so vitest can pin it
// (src/lib/mistakeDrills.test.ts).

/** One for each time a mistake comes round after the first (LEARNED - 1). */
export const DRILLS_EACH = 4;
/** The most mistakes one request may ask about: a round's worth. */
export const MAX_ASKED = 5;
/** Short enough to say in one go; and past nine words, one wrong word in the
 *  sentence is still 90% right, which is what saying it counts as a pass. */
const MAX_WORDS = 9;
const MIN_WORDS = 3;

/** `said` has the slip in it, `better` is how it should be. */
export interface Drill { said: string; better: string }

const plain = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}' ]/gu, ' ').replace(/\s+/g, ' ').trim();

/** The fix is one short stretch: with a word changed elsewhere, or the whole thing reworded, nobody could guess it. */
const MAX_CHANGED = 3;
function oneFix(said: string, better: string): boolean {
  const a = plain(said).split(' ');
  const b = plain(better).split(' ');
  let from = 0;
  while (from < Math.min(a.length, b.length) && a[from] === b[from]) from++;
  let end = 0;
  while (end < Math.min(a.length, b.length) - from && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;
  return Math.max(a.length, b.length) - from - end <= MAX_CHANGED;
}

/** The model's `wrong | right` lines for one mistake; unusable ones are dropped. */
export function readDrills(raw: string, asked: Drill): Drill[] {
  const out: Drill[] = [];
  for (const line of raw.split('\n')) {
    const cells = line.split('|').map((c) => c.replace(/[*`"]/g, '').replace(/\s+/g, ' ').trim()).filter(Boolean);
    if (cells.length !== 2 || out.length >= DRILLS_EACH) continue;
    const [said, better] = cells;
    if (/[/()[\]…]|\.\.\./.test(said + better)) continue;
    const right = plain(better);
    const words = right.split(' ').length;
    if (words < MIN_WORDS || words > MAX_WORDS || !plain(said) || plain(said) === right || !oneFix(said, better)) continue;
    // Their own sentence again, or one twice, isn't a new one.
    if (right === plain(asked.better) || out.some((d) => plain(d.better) === right)) continue;
    out.push({ said, better });
  }
  return out;
}

/** The numbers the checker passed; one it said nothing of didn't pass. */
export const readGood = (raw: string): Set<number> =>
  new Set([...raw.matchAll(/^\W*(\d+)\W+good\b/gim)].map((m) => Number(m[1])));
