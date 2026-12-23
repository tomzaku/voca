// The word duel's rules, with no UI attached. Two players get the same
// questions — a definition, four words — and answer at their own pace: a
// right answer scores 100, plus up to 50 more the quicker it came; a wrong
// one, or none before the time's up, scores nothing. Most points wins.
// Nothing is written to anyone's progress.
//
// Before it starts the host picks how many words, and each player picks where
// their half comes from — their struggling words or one of their collections.

export const DUEL_SECONDS = 12;
/** How many words the host can pick, and the one picked to start with. */
export const DUEL_COUNTS = [5, 10, 15, 20] as const;
export const DUEL_DEFAULT = 10;
const DUEL_MAX = DUEL_COUNTS[DUEL_COUNTS.length - 1];

/** Where a player's half comes from, as the other player is shown it. */
export interface DuelPick { kind: 'struggling' | 'collection'; name: string; size: number }

/** Each player's share of `count` words — the host takes the odd one. */
export function duelHalves(count: number): { host: number; guest: number } {
  return { host: Math.ceil(count / 2), guest: Math.floor(count / 2) };
}

/** Twice the words a half needs, as spares: not every word has a definition.
 *  The chosen source first, then the player's other words to make up the rest. */
export function fillHalf(chosen: string[], others: string[], n: number): string[] {
  return [...new Set([...chosen, ...others])].slice(0, n * 2);
}

export function parseCount(raw: unknown, counts: readonly number[] = DUEL_COUNTS): number | null {
  return counts.find((c) => c === raw) ?? null;
}

export function parsePick(raw: unknown): DuelPick | null {
  const { kind, name, size } = (raw ?? {}) as Record<string, unknown>;
  if ((kind !== 'struggling' && kind !== 'collection') || typeof name !== 'string' || !Number.isInteger(size)) return null;
  return { kind, name: name.slice(0, 60), size: Math.max(0, Math.min(100000, Number(size))) };
}

/** The other player's words: strings only, each short, no repeats, and no more than a half's spares
 *  (`max`: the most words the game can be set to). */
export function parseWords(raw: unknown, max: number = DUEL_MAX): string[] {
  if (!Array.isArray(raw)) return [];
  const words = raw.filter((w): w is string => typeof w === 'string').map((w) => w.trim().slice(0, 40)).filter(Boolean);
  return [...new Set(words)].slice(0, max);
}

export interface DuelQuestion { word: string; prompt: string; options: string[] }

/** Points for an answer `ms` after the question appeared. */
export function duelPoints(correct: boolean, ms: number): number {
  if (!correct) return 0;
  return 100 + Math.round(50 * Math.max(0, 1 - ms / (DUEL_SECONDS * 1000)));
}

export function duelResult(me: number, them: number): 'won' | 'lost' | 'draw' {
  return me > them ? 'won' : me < them ? 'lost' : 'draw';
}

/** The questions as the other player sent them, or null if they're not
 *  questions: each a prompt and two to six options, the word among them —
 *  no more than `max` (Word Caro's big board sends more than a duel). */
export function parseQuestions(raw: unknown, max: number = DUEL_MAX): DuelQuestion[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > max) return null;
  const out: DuelQuestion[] = [];
  for (const q of raw) {
    const { word, prompt, options } = (q ?? {}) as Record<string, unknown>;
    if (typeof word !== 'string' || typeof prompt !== 'string' || !Array.isArray(options)) return null;
    const opts = options.filter((o): o is string => typeof o === 'string').map((o) => o.slice(0, 40));
    if (opts.length < 2 || opts.length > 6 || !opts.includes(word)) return null;
    out.push({ word, prompt: prompt.slice(0, 400), options: opts });
  }
  return out;
}
