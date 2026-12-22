import { describe, expect, it } from 'vitest';
import { CAROLS } from './carols';

describe('carols', () => {
  it.each(Object.entries(CAROLS))('%s: the tune fills its bars, and no note crosses a bar line', (_name, c) => {
    let beats = 0 - c.pickup;
    for (const [midi, len] of c.tune) {
      expect(midi).toBeGreaterThanOrEqual(72);
      expect(midi).toBeLessThanOrEqual(89);
      const start = beats;
      beats += len;
      if (start >= 0) expect(Math.floor(start / c.beatsPerBar)).toBe(Math.ceil(beats / c.beatsPerBar) - 1);
    }
    expect(beats).toBe(c.bass.length * c.beatsPerBar);
  });
});
