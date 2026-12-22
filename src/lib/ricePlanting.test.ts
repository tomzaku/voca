import { describe, expect, it } from 'vitest';
import { bringIn, gradeOf, seedlingOrder } from './ricePlanting';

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

describe('seedlingOrder', () => {
  const same = <T,>(a: T[]) => a;
  it('puts words already on the device first and caps the list', () => {
    const pool = Array.from({ length: 30 }, (_, i) => `w${i}`);
    const order = seedlingOrder(pool, (w) => w === 'w20' || w === 'w25', same);
    expect(order.slice(0, 2)).toEqual(['w20', 'w25']);
    expect(order).toHaveLength(16);
  });
  it('drops repeats', () => {
    expect(seedlingOrder(['a', 'b', 'a'], () => false, same)).toEqual(['a', 'b']);
  });
});
