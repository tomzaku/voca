import { describe, expect, it } from 'vitest';
import { readResults } from '../../supabase/functions/_shared/ieltsResults.ts';
import { MAX_KEPT, mergeResults, unsavedResults, type IeltsResult } from './ieltsResults';

const r = (at: number, extra: Partial<IeltsResult> = {}): IeltsResult => ({ skill: 'reading', itemId: 'p', at, score: { correct: 5, total: 13 }, ...extra });
const score = { bandFluency: 6, bandLexical: 6, bandGrammar: 5.5, summary: 'ok', strengths: [], fixes: [], improved: null };

describe('mergeResults', () => {
  it('is newest first with no attempt twice', () => {
    expect(mergeResults([r(1), r(3)], [r(2), r(3)]).map((x) => x.at)).toEqual([3, 2, 1]);
  });
  it("keeps the copy that has the examiner's words, and only the newest ones' here", () => {
    const said = (at: number): IeltsResult => ({ skill: 'speaking', itemId: 'c', at, band: { low: 6, high: 6.5 }, feedback: { score, pronunciation: 80 } });
    const bare = { ...said(1), feedback: undefined };
    expect(mergeResults([bare], [said(1)])[0].feedback).toBeDefined();
    const many = mergeResults(Array.from({ length: 70 }, (_, i) => said(i)), []);
    expect(many.filter((x) => x.feedback)).toHaveLength(60);
    expect(many[69].band).toEqual({ low: 6, high: 6.5 });
  });
});

describe('unsavedResults', () => {
  it("is what the account hasn't got", () => {
    expect(unsavedResults([r(1), r(2)], [r(2)])).toEqual([r(1)]);
  });
  it("leaves alone what's older than a full page of the account's", () => {
    const server = Array.from({ length: MAX_KEPT }, (_, i) => r(5000 - i));
    expect(unsavedResults([r(9000), r(10)], server)).toEqual([r(9000)]);
  });
});

describe('readResults', () => {
  it('drops an attempt without the mark its skill needs', () => {
    expect(readResults([r(1), r(2, { score: undefined }), { ...r(3), skill: 'writing' }, { skill: 'nope' }, null], 10)).toEqual([r(1)]);
  });
  it('clamps a fast clock and rounds a band to the half', () => {
    const [w] = readResults([{ skill: 'writing', itemId: 'w', at: 99, band: { low: 6.2, high: 6.2 } }], 10);
    expect(w).toEqual({ skill: 'writing', itemId: 'w', at: 10, band: { low: 6, high: 6 } });
  });
});
