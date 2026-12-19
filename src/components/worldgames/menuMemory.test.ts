import { beforeEach, describe, expect, it } from 'vitest';
import { loadMenuMemory, recordPlay, starsFor } from './menuMemory';

const store = new Map<string, string>();
globalThis.localStorage ??= {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => { store.set(k, v); },
  removeItem: (k: string) => { store.delete(k); },
  clear: () => store.clear(),
  key: () => null,
  length: 0,
} as Storage;

describe('menuMemory', () => {
  beforeEach(() => localStorage.clear());

  it('counts plays and keeps the best round', () => {
    recordPlay('quizzes', { right: 6, total: 10 });
    recordPlay('quizzes', { right: 9, total: 10 });
    recordPlay('quizzes', { right: 5, total: 10 });
    expect(loadMenuMemory().quizzes).toMatchObject({ plays: 3, best: { right: 9, total: 10 } });
  });

  it("doesn't let a tiny round set the best", () => {
    recordPlay('review', { right: 7, total: 10 });
    recordPlay('review', { right: 1, total: 1 });
    expect(loadMenuMemory().review.best).toEqual({ right: 7, total: 10 });
  });

  it('records a play with no answers, without a best', () => {
    recordPlay('search', { right: 0, total: 0 });
    expect(loadMenuMemory().search).toMatchObject({ plays: 1 });
    expect(loadMenuMemory().search.best).toBeUndefined();
  });

  it('gives stars at 90% and 70%', () => {
    expect(starsFor(undefined)).toBe(0);
    expect(starsFor({ right: 9, total: 10 })).toBe(3);
    expect(starsFor({ right: 7, total: 10 })).toBe(2);
    expect(starsFor({ right: 3, total: 10 })).toBe(1);
  });
});
