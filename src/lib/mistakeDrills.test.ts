import { describe, expect, it } from 'vitest';
import { DRILLS_EACH, readDrills, readGood } from '../../supabase/functions/_shared/mistakeDrills.ts';
import { drillAt, LEARNED, saidPhrase } from './mistakes';

const asked = { said: 'two brother', better: 'two brothers' };

describe('new sentences for an old mistake', () => {
  it('reads a pair a line', () => {
    expect(readDrills('SLIP: a plural\nShe has three cat. | She has three cats.\n| He has two car. | **He has two cars.** |', asked)).toEqual([
      { said: 'She has three cat.', better: 'She has three cats.' },
      { said: 'He has two car.', better: 'He has two cars.' },
    ]);
  });

  it('drops what can’t be practised', () => {
    const bad = [
      'Here you go:', 'I have two dogs. | I have two dogs!', 'two brother | Two brothers.', 'I have two dog. | I have two dogs / cats.',
      'I have two dog and I walk them every single day. | I have two dogs and I walk them every single day.',
    ];
    expect(readDrills(bad.join('\n'), asked)).toEqual([]);
  });

  it('wants one fix to find, not a reworded sentence', () => {
    const raw = 'Kids who enjoy to read. | People who enjoy reading.\nMy son enjoy to swim. | My son enjoys swimming.\nThe tea have a good quality of taste. | The tea tastes good.\nWhen I was child. | When I was a child.';
    expect(readDrills(raw, asked).map((d) => d.better)).toEqual(['My son enjoys swimming.', 'When I was a child.']);
  });

  it('keeps each once, and no more than are used', () => {
    const line = (n: number) => `I have ${n} dog. | I have ${n} dogs.`;
    expect(readDrills([line(2), line(2)].join('\n'), asked)).toHaveLength(1);
    expect(readDrills([2, 3, 4, 5, 6, 7].map(line).join('\n'), asked)).toHaveLength(DRILLS_EACH);
  });

  it('keeps only what the checker passed', () => {
    expect(readGood('1 good\n2 bad\n**3** | Good\n4 not good')).toEqual(new Set([1, 3]));
    expect(readGood('')).toEqual(new Set());
  });

  it('is short enough that saying the slip again is never close enough', () => {
    const [d] = readDrills('My aunt has two dog and three black cats. | My aunt has two dogs and three black cats.', asked);
    expect(saidPhrase(d.better, d.said)).toBe(false);
  });

  it('asks their own sentence first, then a new one every time', () => {
    const drills = Array.from({ length: DRILLS_EACH }, (_, i) => ({ said: `${i}`, better: `${i}` }));
    expect(drillAt(0, drills)).toBeUndefined();
    expect(drillAt(2, [])).toBeUndefined();
    expect(new Set(Array.from({ length: LEARNED - 1 }, (_, i) => drillAt(i + 1, drills)))).toEqual(new Set(drills));
  });
});
