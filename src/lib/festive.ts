// The festive seasons the app dresses up for: Christmas and Lunar New Year (Tết).
//
// "Auto" turns each on for its season: Christmas from 1 December through New
// Year's Day (before the earliest a Tết season starts); Tết three weeks before the first day of the
// new year, through Rằm tháng Giêng, the 15th day, when Tết traditionally
// winds down. Lunar dates move every year, so they're listed rather than
// computed — a lunisolar calendar is a lot of code to be wrong in, and a
// table is easy to check against any calendar.

export type Season = 'christmas' | 'lunar';
/** Follow the calendar, one season whatever the date, or none. */
export type FestiveMode = 'auto' | Season | 'off';
export const FESTIVE_MODES: FestiveMode[] = ['auto', 'christmas', 'lunar', 'off'];

/** A stored mode. `on` is from when Tết was the only season. */
export function parseFestiveMode(v: string | null): FestiveMode {
  if (v === 'on') return 'lunar';
  return FESTIVE_MODES.find((m) => m === v) ?? 'auto';
}

/** The first day of each Lunar New Year (Vietnam), local date. */
export const LUNAR_NEW_YEARS = [
  '2026-02-17',
  '2027-02-06',
  '2028-01-26',
  '2029-02-13',
  '2030-02-03',
  '2031-01-23',
  '2032-02-11',
  '2033-01-31',
  '2034-02-19',
  '2035-02-08',
] as const;

const DAY = 86_400_000;
/** Decorations go up about three weeks ahead… */
export const DAYS_BEFORE = 21;
/** …and come down after the 15th day (the first day is day 1). */
export const DAYS_AFTER = 14;

/** Midnight at the start of a `YYYY-MM-DD`, in local time. */
function localDay(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d).getTime();
}

/** Whether `now` falls in a Lunar New Year season. */
export function inLunarSeason(now: Date): boolean {
  const t = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return LUNAR_NEW_YEARS.some((iso) => {
    const day = localDay(iso);
    return t >= day - DAYS_BEFORE * DAY && t <= day + DAYS_AFTER * DAY;
  });
}

/** The next (or current) Lunar New Year's first day on or after the season's start, if listed. */
export function nextLunarNewYear(now: Date): Date | null {
  const t = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const iso = LUNAR_NEW_YEARS.find((d) => localDay(d) + DAYS_AFTER * DAY >= t);
  return iso ? new Date(localDay(iso)) : null;
}

/** Whether `now` falls in the Christmas season: December, and New Year's Day. */
export function inChristmasSeason(now: Date): boolean {
  return now.getMonth() === 11 || (now.getMonth() === 0 && now.getDate() === 1);
}

/** The season `now` falls in, if any. */
export function seasonAt(now: Date): Season | null {
  return inChristmasSeason(now) ? 'christmas' : inLunarSeason(now) ? 'lunar' : null;
}

/** The season whose decorations are up. */
export function festiveSeason(mode: FestiveMode, now: Date): Season | null {
  return mode === 'auto' ? seasonAt(now) : mode === 'off' ? null : mode;
}

/** The season now, or whichever comes next: Tết from New Year until it's over, else Christmas. */
export function comingSeason(now: Date): Season {
  const tet = nextLunarNewYear(now);
  return seasonAt(now) ?? (tet && tet.getFullYear() === now.getFullYear() ? 'lunar' : 'christmas');
}
