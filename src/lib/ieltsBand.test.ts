import { describe, expect, it } from 'vitest';
import { countedBand, ieltsPicture, mockReport, mockReports, overallBand, roundBand, weakest, writingBand, type Essay } from './ieltsBand';
import type { IeltsResult } from './ieltsResults';

const DAY = 86_400_000;
const reading = (itemId: string, day: number, correct: number, total = 13): IeltsResult => ({ skill: 'reading', itemId, at: day * DAY, score: { correct, total } });
const speaking = (day: number, low: number, extra: Partial<IeltsResult> = {}): IeltsResult => ({ skill: 'speaking', itemId: `s${day}`, at: day * DAY, band: { low, high: low + 0.5 }, ...extra });

describe('countedBand', () => {
  it('reads the published tables', () => {
    expect(countedBand('reading', { correct: 30, total: 40 })).toBe(7);
    expect(countedBand('reading', { correct: 29, total: 40 })).toBe(6.5);
    expect(countedBand('listening', { correct: 26, total: 40 })).toBe(6.5);
    expect(countedBand('listening', { correct: 40, total: 40 })).toBe(9);
    expect(countedBand('reading', { correct: 0, total: 40 })).toBe(2);
  });
  it('scales a shorter test up to forty', () => {
    expect(countedBand('listening', { correct: 12, total: 16 })).toBe(7);
  });
});

describe('overall', () => {
  it('rounds a quarter up to the half, and three quarters to the next band', () => {
    expect([6.125, 6.25, 6.5, 6.75, 7].map(roundBand)).toEqual([6, 6.5, 6.5, 7, 7]);
  });
  it('needs all four skills', () => {
    expect(overallBand({ listening: { band: 7 }, reading: { band: 7 }, writing: null, speaking: { band: 6, high: 6.5 } })).toBeNull();
    expect(overallBand({ listening: { band: 6.5 }, reading: { band: 6.5 }, writing: { band: 5 }, speaking: { band: 7 } })).toBe(6.5);
  });
  it('counts Task 2 double', () => {
    expect(writingBand(5, 6.5)).toBe(6);
    expect(writingBand(null, 6.5)).toBe(6.5);
    expect(writingBand(null, null)).toBeNull();
  });
});

describe('ieltsPicture', () => {
  const none = ieltsPicture([], []);
  it('has nothing to say before anything is marked', () => {
    expect(none).toEqual({ listening: null, reading: null, writing: null, speaking: null });
    expect(weakest(none, 7)).toBeNull();
  });

  it('pools the newest passages up to a test, and follows each', () => {
    const p = ieltsPicture([reading('a', 1, 0), reading('b', 2, 13), reading('c', 3, 13), reading('d', 4, 13), reading('e', 5, 13)], []);
    expect(p.reading!.band).toBe(9);
    expect(p.reading!.trend).toHaveLength(5);
    expect(p.reading!.trend[0].band).toBe(2);
  });

  it("doesn't count a passage seen again soon after", () => {
    const p = ieltsPicture([reading('a', 1, 5), reading('a', 3, 13)], []);
    expect(p.reading!.trend).toHaveLength(1);
    expect(ieltsPicture([reading('a', 1, 5), reading('a', 90, 13)], []).reading!.trend).toHaveLength(2);
  });

  it('counts Listening only from a mock test, whose sections are one point', () => {
    const section = (n: number, mock?: string): IeltsResult => ({ skill: 'listening', itemId: `l${n}`, at: DAY + n, score: { correct: 3, total: 4 }, ...(mock && { mock }) });
    expect(ieltsPicture([section(1)], []).listening).toBeNull();
    const p = ieltsPicture([1, 2, 3, 4].map((n) => section(n, 'm')), []);
    expect(p.listening).toEqual({ band: 7, trend: [{ at: DAY + 4, band: 7 }] });
  });

  it('gives Speaking a half band range from the last three', () => {
    const p = ieltsPicture([speaking(1, 3), speaking(2, 6), speaking(3, 6), speaking(4, 6)], []);
    expect(p.speaking).toMatchObject({ band: 6, high: 6.5 });
  });

  it('weighs essays by task', () => {
    const essays: Essay[] = [{ task: 1, band: 5, at: 1 }, { task: 2, band: 6.5, at: 2 }];
    expect(ieltsPicture([], essays).writing).toEqual({ band: 6, trend: [{ at: 1, band: 5 }, { at: 2, band: 6 }] });
  });

  it('names the skill holding the band back, unless it already meets the target', () => {
    const p = ieltsPicture([reading('a', 1, 13), speaking(1, 6)], []);
    expect(weakest(p, 7)).toBe('speaking');
    expect(weakest(p, 6)).toBeNull();
    expect(weakest(p, null)).toBe('speaking');
  });
});

describe('mockReport', () => {
  const results: IeltsResult[] = [
    ...[1, 2, 3, 4].map((n): IeltsResult => ({ skill: 'listening', itemId: `l${n}`, at: n, mock: '100', score: { correct: 3, total: 4 } })),
    ...[1, 2, 3].map((n): IeltsResult => ({ skill: 'reading', itemId: `r${n}`, at: n, mock: '100', score: { correct: 10, total: 13 } })),
    { skill: 'writing', itemId: 'w', at: 9, mock: '100', band: { low: 6, high: 6 } },
    speaking(1, 6, { mock: '100' }), speaking(2, 7, { mock: '100' }), speaking(3, 6.5, { mock: '100' }),
  ];
  it('puts the four skills together', () => {
    expect(mockReport('100', results)).toEqual({
      id: '100', at: 100, overall: 6.5,
      skills: { listening: { band: 7 }, reading: { band: 7 }, writing: { band: 6 }, speaking: { band: 6.5, high: 7 } },
      scores: { listening: { correct: 12, total: 16 }, reading: { correct: 30, total: 39 } },
    });
  });
  it('lists the newest first, unfinished ones without an overall band', () => {
    const list = mockReports([...results, { ...speaking(1, 5), mock: '200' }]);
    expect(list.map((m) => m.id)).toEqual(['200', '100']);
    expect(list[0].overall).toBeNull();
  });
});
