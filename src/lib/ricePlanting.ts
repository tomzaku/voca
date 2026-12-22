// Cấy lúa, in the paddies out towards Vỹ Dạ: a paddy of twelve hills, each
// a seedling you plant by picking the word a definition means. A right
// answer takes and grows; a wrong one wilts. When the paddy's full the rice
// grows and ripens, and every seedling that took is a sheaf brought in. The
// granary — what you've harvested over time — is kept on this device.

/** Hills in a paddy: three rows of four, as the panel draws them. */
export const HILLS = 12;
export const ROWS = 3;

export type Hill = 'took' | 'wilted';
export type Grade = 'bumper' | 'good' | 'thin';

/** How a harvest of `sheaves` from `of` hills went. */
export function gradeOf(sheaves: number, of: number): Grade {
  if (of <= 0) return 'thin';
  const r = sheaves / of;
  return r >= 0.9 ? 'bumper' : r >= 0.6 ? 'good' : 'thin';
}

export interface Granary { harvests: number; sheaves: number; best: number }

const KEY = 'voca-granary';
const EMPTY: Granary = { harvests: 0, sheaves: 0, best: 0 };

export function loadGranary(): Granary {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Granary> | null;
    if (!v) return EMPTY;
    const n = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0);
    return { harvests: n(v.harvests), sheaves: n(v.sheaves), best: n(v.best) };
  } catch { return EMPTY; }
}

/** A harvest brought in: the granary after it, saved. */
export function bringIn(g: Granary, sheaves: number): Granary {
  const next = { harvests: g.harvests + 1, sheaves: g.sheaves + sheaves, best: Math.max(g.best, sheaves) };
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
  return next;
}

/** The words to try for a paddy, in the order to plant them: those already
 *  on this device first (they're ready at once), then the rest, each group
 *  shuffled. A few more than the hills, as not every word loads. */
export function seedlingOrder(pool: string[], isCached: (w: string) => boolean, shuffle: <T>(a: T[]) => T[]): string[] {
  const unique = [...new Set(pool)];
  const cached = shuffle(unique.filter(isCached)), rest = shuffle(unique.filter((w) => !isCached(w)));
  return [...cached, ...rest].slice(0, HILLS + 4);
}
