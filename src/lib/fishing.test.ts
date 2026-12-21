import { describe, expect, it } from 'vitest';
import { FISH, biteFor, wordFor } from './fishing';

const seq = (...xs: number[]) => { let i = 0; return () => xs[i++ % xs.length]; };

describe('biteFor', () => {
  it('brings up the commonest fish on a low roll and the rarest on a high one', () => {
    expect(biteFor(seq(0, 0.5)).fish.id).toBe(FISH[0].id);
    expect(biteFor(seq(0.9999, 0.5)).fish.id).toBe(FISH[FISH.length - 1].id);
  });

  it('sizes a fish within its range', () => {
    for (let i = 0; i < 200; i++) {
      const { fish, size } = biteFor();
      expect(size).toBeGreaterThanOrEqual(fish.min);
      expect(size).toBeLessThanOrEqual(fish.max);
    }
  });
});

describe('wordFor', () => {
  it('picks a word from the list', () => {
    expect(wordFor(['river', 'boat', 'net'], () => 0.5)).toBe('boat');
    expect(wordFor(['river', 'boat', 'net'], () => 0.9999)).toBe('net');
  });

  it('gives nothing for an empty list', () => {
    expect(wordFor([])).toBeNull();
  });
});
