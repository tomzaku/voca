import { describe, expect, it } from 'vitest';
import { ieltsWritingQuestions } from '../data/ieltsWriting';
import { axisTicks } from './chartAxis';

describe('axisTicks', () => {
  it('lands on round numbers that cover the data', () => {
    expect(axisTicks(0, 83)).toEqual([0, 20, 40, 60, 80, 100]);
    expect(axisTicks(0, 450)).toEqual([0, 100, 200, 300, 400, 500]);
    expect(axisTicks(0, 1.4)).toEqual([0, 0.5, 1, 1.5]);
    expect(axisTicks(-3, 8)).toEqual([-5, -2.5, 0, 2.5, 5, 7.5, 10]);
  });
  it('covers every chart in the bank with a readable number of marks', () => {
    for (const { id, chartData: d } of ieltsWritingQuestions) {
      if (d?.kind !== 'line' && d?.kind !== 'bar') continue;
      const v = d.series.flatMap((s) => s.values);
      const t = axisTicks(Math.min(0, ...v), Math.max(0, ...v));
      expect(t[t.length - 1], id).toBeGreaterThanOrEqual(Math.max(...v));
      expect(t.length, id).toBeLessThanOrEqual(8);
    }
  });
});
