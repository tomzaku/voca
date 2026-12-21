import { describe, expect, it } from 'vitest';
import type { WordProgress } from '../types';
import { sayQueue } from './sayWords';

const seen = (word: string, at: Date): WordProgress => ({ word, seenAt: at.toISOString() } as WordProgress);
const today = new Date(2026, 11, 21, 10);
const yesterday = new Date(2026, 11, 20, 10);

describe('sayQueue', () => {
  it('offers the words met today before the rest of the collection', () => {
    const progress = { river: seen('river', today), boat: seen('boat', yesterday) };
    const queue = sayQueue(progress, ['net', 'boat', 'river'], '2026-12-21', []);
    expect(queue[0]).toBe('river');
    expect(queue.slice(1).sort()).toEqual(['boat', 'net']);
  });

  it('leaves out words already said well today', () => {
    const progress = { river: seen('river', today) };
    expect(sayQueue(progress, ['river', 'net'], '2026-12-21', ['River'])).toEqual(['net']);
  });

  it('still has words to offer when nothing was met today', () => {
    expect(sayQueue({}, ['net', 'boat'], '2026-12-21', []).sort()).toEqual(['boat', 'net']);
  });
});
