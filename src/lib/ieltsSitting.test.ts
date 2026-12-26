import { describe, expect, it } from 'vitest';
import { newSitting, pickFresh, playedThrough, withDone } from './ieltsSitting';

const pool = ['a', 'b', 'c'].map((id) => ({ id }));
const done = (practicedAt: number) => ({ count: 1, practicedAt });

describe('pickFresh', () => {
  it('takes something never done while there is any', () => {
    expect(pickFresh(pool, { a: done(1), c: done(2) }, () => 0.99).id).toBe('b');
  });
  it('then what was done longest ago', () => {
    expect(pickFresh(pool, { a: done(5), b: done(3), c: done(9) }, () => 0.99).id).toBe('b');
  });
});

it('hands a part in once', () => {
  const s = withDone(withDone(newSitting(5), 'reading'), 'reading');
  expect(s).toEqual({ id: '5', done: ['reading'] });
});

it('knows audio that never played from audio that did', () => {
  const lines = [{ text: 'one two three four five six seven' }, { text: 'one two three four five six seven' }];
  expect(playedThrough(lines, 0.3)).toBe(false);
  expect(playedThrough(lines, 5)).toBe(true);
});
