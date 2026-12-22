// Today's care for the buddy: treats earned, how often it was petted and fed,
// and whether a game round was won. A treat is earned by a correct answer
// (useVocabulary calls earnTreat), so the only way to feed a buddy is to
// study. A day where every chore is done becomes a friendship day.
//
// Per-device, like game points: it's play, not learning data, and losing it
// on a new device costs nothing a day of care can't win back.

import { create } from 'zustand';
import { localDateString } from './useStreak';

const KEY = 'voca-pet-care';

/** Pets and treats that fill the day's chores. */
export const PET_GOAL = 5;
export const FEED_GOAL = 5;

/** Friendship levels by friendship days (days with every chore done). */
export const FRIEND_LEVELS = [0, 1, 3, 7, 14, 30] as const;

interface Day { day: string; treats: number; pets: number; fed: number; played: boolean }

interface Saved extends Day { bondDays: string[] }

function fresh(day: string): Day {
  return { day, treats: 0, pets: 0, fed: 0, played: false };
}

function load(): Saved {
  const today = localDateString();
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Partial<Saved> | null;
    if (raw && typeof raw === 'object') {
      const bondDays = Array.isArray(raw.bondDays) ? raw.bondDays.filter((d) => typeof d === 'string') : [];
      // A new day starts the chores over; friendship days carry on.
      if (raw.day !== today) return { ...fresh(today), bondDays };
      return {
        day: today,
        treats: Math.max(0, Number(raw.treats) || 0),
        pets: Math.max(0, Number(raw.pets) || 0),
        fed: Math.max(0, Number(raw.fed) || 0),
        played: raw.played === true,
        bondDays,
      };
    }
  } catch { /* start over */ }
  return { ...fresh(today), bondDays: [] };
}

interface PetCareState extends Saved {
  earnTreat: () => void;
  pet: () => void;
  /** Feeds one treat when one is spare; false when there's nothing to give. */
  feed: () => boolean;
  markPlayed: () => void;
}

export const usePetCare = create<PetCareState>((set, get) => {
  /** Roll over to a new day if the page stayed open past midnight, apply the
   *  change, then count the day once all chores are done. */
  const update = (change: (d: Saved) => Partial<Saved>) => {
    const today = localDateString();
    let s: Saved = get();
    if (s.day !== today) s = { ...fresh(today), bondDays: s.bondDays };
    const next: Saved = { ...s, ...change(s) };
    if (choresDone(next) && !next.bondDays.includes(today)) {
      next.bondDays = [...next.bondDays, today].slice(-400);
    }
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
    set(next);
  };

  return {
    ...load(),
    earnTreat: () => update((d) => ({ treats: Math.min(d.treats + 1, 999) })),
    pet: () => update((d) => ({ pets: d.pets + 1 })),
    feed: () => {
      const d = get();
      if (d.day !== localDateString() || d.fed >= d.treats) return false;
      update((s) => ({ fed: s.fed + 1 }));
      return true;
    },
    markPlayed: () => {
      if (get().played && get().day === localDateString()) return;
      update(() => ({ played: true }));
    },
  };
});

export function choresDone(d: Pick<Day, 'pets' | 'fed' | 'played'>): boolean {
  return d.pets >= PET_GOAL && d.fed >= FEED_GOAL && d.played;
}

/** Friendship level 0–5 from friendship days, plus days to the next level. */
export function friendship(days: number): { level: number; toNext: number } {
  let level = 0;
  FRIEND_LEVELS.forEach((min, i) => { if (days >= min) level = i; });
  const next = FRIEND_LEVELS[level + 1];
  return { level, toNext: next === undefined ? 0 : next - days };
}
