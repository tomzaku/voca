import { describe, expect, it } from 'vitest';
import { readMarks, splitKey } from '../../supabase/functions/_shared/practice.ts';
import { mergeBank, type PracticeMark } from './practice';

const NOW = 1_000_000;
const mark = (m: Partial<PracticeMark>): PracticeMark => ({ bank: 'podcast', id: 'a', count: 1, practicedAt: 100, saved: false, at: 100, ...m });

describe('mergeBank', () => {
  it('keeps the newer copy of an item, and sends only what the account lacks', () => {
    const { all, unsaved } = mergeBank('podcast', {
      a: { count: 2, practicedAt: 300, at: 300 },
      b: { count: 1, practicedAt: 100, at: 100 },
      c: { count: 1, practicedAt: 50, at: 50 },
    }, [mark({ id: 'a' }), mark({ id: 'b', count: 5, practicedAt: 400, at: 400 })], NOW);
    expect(all.a.count).toBe(2);
    expect(all.b.count).toBe(5);
    expect(unsaved.map((m) => m.id).sort()).toEqual(['a', 'c']);
  });

  it('brings down what only the account has, and leaves other banks alone', () => {
    const { all, unsaved } = mergeBank('podcast', {}, [mark({ score: { correct: 3, total: 4 } }), mark({ bank: 'speaking', id: 'x' })], NOW);
    expect(all).toEqual({ a: { count: 1, practicedAt: 100, saved: false, at: 100, score: { correct: 3, total: 4 } } });
    expect(unsaved).toEqual([]);
  });

  it('an unmark made later wins over the practice before it', () => {
    const { all } = mergeBank('podcast', { a: { count: 1, practicedAt: 100, at: 100 } }, [mark({ count: 0, practicedAt: undefined, at: 200 })], NOW);
    expect(all.a.practicedAt).toBeUndefined();
  });

  it('never loses a save from before items had a time', () => {
    const { all, unsaved } = mergeBank('podcast', { a: { count: 0, saved: true } }, [mark({ at: 100 })], NOW);
    expect(all.a).toMatchObject({ count: 1, saved: true, at: NOW });
    expect(unsaved).toHaveLength(1);
  });
});

describe('readMarks', () => {
  it('clamps a fast clock and drops what it cannot read', () => {
    const read = readMarks([mark({ at: NOW * 2 }), mark({ bank: 'nope' as never }), { bank: 'podcast' }, mark({ id: 'b', score: { correct: 9, total: 4 } })], NOW);
    expect(read.map((m) => m.id)).toEqual(['a', 'b']);
    expect(read[0].at).toBe(NOW);
    expect(read[1].score).toBeUndefined();
  });

  it('splits a key at its first colon only', () => {
    expect(splitKey('ielts-reading:p:1')).toEqual({ bank: 'ielts-reading', id: 'p:1' });
    expect(splitKey('nope:1')).toBeNull();
  });
});
