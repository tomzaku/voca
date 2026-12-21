// The fishing game's rules, with no UI attached. Cast, wait for the bobber
// to dip, and tap while it's down: the fish is yours, and it brings up a word
// to learn. Too slow and it lets go.

export interface Fish {
  id: string;
  /** Its name in Vietnamese — the river's own. */
  name: string;
  /** And in English. */
  en: string;
  /** How often it bites, relative to the others. */
  weight: number;
  /** Size range, cm. */
  min: number;
  max: number;
  color: string;
}

export const FISH: Fish[] = [
  { id: 'ro', name: 'Cá rô', en: 'climbing perch', weight: 30, min: 8, max: 18, color: '#7a8a5a' },
  { id: 'diec', name: 'Cá diếc', en: 'crucian carp', weight: 26, min: 10, max: 22, color: '#b8b0a0' },
  { id: 'tra', name: 'Cá tra', en: 'catfish', weight: 16, min: 25, max: 60, color: '#8a98a8' },
  { id: 'loc', name: 'Cá lóc', en: 'snakehead', weight: 12, min: 30, max: 70, color: '#5a6048' },
  { id: 'bong', name: 'Cá bống', en: 'goby', weight: 9, min: 6, max: 14, color: '#c8a070' },
  { id: 'chep', name: 'Cá chép vàng', en: 'golden carp', weight: 4, min: 30, max: 80, color: '#e8a83a' },
  { id: 'chinh', name: 'Cá chình', en: 'eel', weight: 3, min: 50, max: 120, color: '#4a4038' },
];

/** The fish that bit, and its size: the rare ones by weight. */
export function biteFor(random = Math.random): { fish: Fish; size: number } {
  const total = FISH.reduce((t, f) => t + f.weight, 0);
  let r = random() * total;
  const fish = FISH.find((f) => (r -= f.weight) < 0) ?? FISH[FISH.length - 1];
  const size = Math.round(fish.min + (fish.max - fish.min) * random() ** 1.6);
  return { fish, size };
}

/** A random word from `words` to learn with the catch, or null if there are none. */
export function wordFor(words: readonly string[], random = Math.random): string | null {
  return words.length ? words[Math.floor(random() * words.length)] : null;
}

/** How long (ms) the bobber waits before a bite. */
export const waitFor = (random = Math.random) => 1200 + random() * 2800;
/** How long (ms) a bite lasts before the fish lets go. */
export const BITE_MS = 2200;
