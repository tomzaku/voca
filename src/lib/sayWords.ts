// Which words the plan's say-words task offers: today's words first (the ones
// you met today and haven't said well yet), then the rest of the collection
// you study, in a random order so each visit isn't the same list.

import type { WordProgress } from '../types';

/** `iso`'s local calendar day, YYYY-MM-DD. */
const localDay = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export function sayQueue(
  progress: Record<string, WordProgress>,
  pool: readonly string[],
  today: string,
  said: readonly string[],
  random = Math.random,
): string[] {
  const done = new Set(said.map((w) => w.toLowerCase()));
  const todays = Object.values(progress)
    .filter((p) => p.seenAt && localDay(p.seenAt) === today && !done.has(p.word.toLowerCase()))
    .map((p) => p.word);
  const seen = new Set(todays.map((w) => w.toLowerCase()));
  const rest = pool.filter((w) => !done.has(w.toLowerCase()) && !seen.has(w.toLowerCase()));
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return [...todays, ...rest];
}
