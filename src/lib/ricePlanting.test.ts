import { describe, expect, it } from 'vitest';
import { bringIn, gradeOf } from './ricePlanting';

describe('rice planting', () => {
  it('grades a harvest by the share of seedlings that took', () => {
    expect(gradeOf(12, 12)).toBe('bumper');
    expect(gradeOf(11, 12)).toBe('bumper');
    expect(gradeOf(10, 12)).toBe('good');
    expect(gradeOf(8, 12)).toBe('good');
    expect(gradeOf(7, 12)).toBe('thin');
    expect(gradeOf(0, 0)).toBe('thin');
  });

  it('adds a harvest to the granary and keeps the best', () => {
    const g = bringIn({ harvests: 2, sheaves: 15, best: 9 }, 11);
    expect(g).toEqual({ harvests: 3, sheaves: 26, best: 11 });
    expect(bringIn(g, 4).best).toBe(11);
  });
});
