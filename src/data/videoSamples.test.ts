import { describe, expect, it } from 'vitest';
import { VIDEO_SAMPLES } from './videoSamples';

const RANK = { easy: 0, medium: 1, hard: 2 };

describe('VIDEO_SAMPLES', () => {
  it('lists each video once, by a real id', () => {
    const ids = VIDEO_SAMPLES.map((v) => v.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.filter((id) => !/^[\w-]{11}$/.test(id))).toEqual([]);
  });
  it('goes from easy to hard within each kind', () => {
    for (const kind of ['kids', 'song', 'talk'] as const) {
      const ranks = VIDEO_SAMPLES.filter((v) => v.kind === kind).map((v) => RANK[v.level]);
      expect(ranks).toEqual([...ranks].sort((a, b) => a - b));
    }
  });
});
