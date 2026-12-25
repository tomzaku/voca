import { describe, expect, it } from 'vitest';
import { writingFixes } from './writingFixes';

const c = (original: string, corrected: string, kind?: 'grammar' | 'vocabulary' | 'spelling') => ({ original, corrected, explanation: 'x', kind });
const phrases = (text: string, revised: string, corrections: ReturnType<typeof c>[]) =>
  writingFixes(text, { text: revised, corrections }).map((f) => `${f.said} > ${f.better}`);

describe('what to practise from a text', () => {
  it('is what was wrong and was written, not a nicer wording', () => {
    expect(phrases('It is a nice day in scool.', 'It is a lovely day in school.', [
      c('nice', 'lovely'), c('scool', 'school', 'spelling'), c('He go there', 'He goes there', 'grammar'),
    ])).toEqual(['scool > school']);
    expect(writingFixes('x', undefined)).toEqual([]);
  });

  it('gives a short fix the words around it, with only its own mistake in them', () => {
    expect(phrases('Yesterday I go to scool with my two brother. I am interested on learning.', 'Yesterday I went to school with my two brothers. I am interested in learning.', [
      c('go', 'went', 'grammar'), c('scool', 'school', 'spelling'), c('brother', 'brothers', 'grammar'), c('on', 'in', 'grammar'),
    ])).toEqual(['Yesterday I go to school > Yesterday I went to school', 'scool > school', 'my two brother > my two brothers', 'am interested on learning > am interested in learning']);
  });

  it('finds the one that was meant when the word is there twice', () => {
    const text = 'On Monday I sat on a chair. I am keen in tea and in sport.';
    expect(phrases(text, 'On Monday I sat on a chair. I am keen on tea and in sport.', [c('in', 'on', 'grammar')])).toEqual(['am keen in tea and > am keen on tea and']);
    // Reworded past recognising: left as it was given.
    expect(phrases(text, 'Something else.', [c('in', 'on', 'grammar')])).toEqual(['in > on']);
  });

  it('leaves a longer phrase alone', () => {
    expect(phrases('But she never listen me at all.', 'But she never listens to me at all.', [c('never listen me', 'never listens to me', 'grammar')])).toEqual(['never listen me > never listens to me']);
  });
});
