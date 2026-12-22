import { describe, expect, it } from 'vitest';
import { comingSeason, festiveSeason, inLunarSeason, LUNAR_NEW_YEARS, DAYS_BEFORE, nextLunarNewYear, parseFestiveMode, seasonAt } from './festive';

const at = (y: number, m: number, d: number) => new Date(y, m - 1, d, 12);

describe('inLunarSeason', () => {
  it('runs from three weeks before Tết 2027 (6 Feb) to the 15th day', () => {
    expect(inLunarSeason(at(2027, 1, 15))).toBe(false);  // 22 days before
    expect(inLunarSeason(at(2027, 1, 16))).toBe(true);   // 21 days before
    expect(inLunarSeason(at(2027, 2, 6))).toBe(true);
    expect(inLunarSeason(at(2027, 2, 20))).toBe(true);   // the 15th day
    expect(inLunarSeason(at(2027, 2, 21))).toBe(false);
  });

  it('is off in the rest of the year', () => {
    expect(inLunarSeason(at(2026, 11, 2))).toBe(false);
    expect(inLunarSeason(at(2027, 7, 1))).toBe(false);
  });
});

describe('festiveSeason', () => {
  it('follows the calendar on auto, and the setting otherwise', () => {
    expect(festiveSeason('auto', at(2027, 2, 6))).toBe('lunar');
    expect(festiveSeason('auto', at(2026, 12, 22))).toBe('christmas');
    expect(festiveSeason('auto', at(2026, 11, 2))).toBe(null);
    expect(festiveSeason('lunar', at(2026, 12, 22))).toBe('lunar');
    expect(festiveSeason('christmas', at(2026, 7, 1))).toBe('christmas');
    expect(festiveSeason('off', at(2026, 12, 25))).toBe(null);
  });
});

describe('Christmas', () => {
  it('runs from 1 December through New Year’s Day', () => {
    expect(seasonAt(at(2026, 11, 30))).toBe(null);
    expect(seasonAt(at(2026, 12, 1))).toBe('christmas');
    expect(seasonAt(at(2027, 1, 1))).toBe('christmas');
    expect(seasonAt(at(2027, 1, 2))).toBe(null);
  });

  it('is over before any Tết season starts', () => {
    for (const iso of LUNAR_NEW_YEARS) {
      const [y, m, d] = iso.split('-').map(Number);
      expect(new Date(y, m - 1, d - DAYS_BEFORE).getTime()).toBeGreaterThan(new Date(y, 0, 1).getTime());
    }
  });
});

describe('comingSeason', () => {
  it('is the one now, or the next one round', () => {
    expect(comingSeason(at(2026, 12, 22))).toBe('christmas');
    expect(comingSeason(at(2027, 1, 5))).toBe('lunar');
    expect(comingSeason(at(2027, 2, 10))).toBe('lunar');
    expect(comingSeason(at(2027, 6, 1))).toBe('christmas');
  });
});

describe('parseFestiveMode', () => {
  it('keeps an old “on” as Tết, and defaults to auto', () => {
    expect(parseFestiveMode('on')).toBe('lunar');
    expect(parseFestiveMode('christmas')).toBe('christmas');
    expect(parseFestiveMode(null)).toBe('auto');
    expect(parseFestiveMode('halloween')).toBe('auto');
  });
});

describe('nextLunarNewYear', () => {
  it('names the coming Tết, and keeps the current one through its season', () => {
    expect(nextLunarNewYear(at(2026, 11, 2))?.getTime()).toBe(new Date(2027, 1, 6).getTime());
    expect(nextLunarNewYear(at(2027, 2, 18))?.getTime()).toBe(new Date(2027, 1, 6).getTime());
  });
});
