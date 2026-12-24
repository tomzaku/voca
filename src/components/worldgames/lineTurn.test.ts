import { describe, expect, it } from 'vitest';
import { dialogues } from '../../data/englishDialogues';
import { LineEar, freshWords, waitToFinish } from './lineTurn';
import { scoreLine } from './useLineScores';

const wait = (line: string, heard: string) => waitToFinish(scoreLine(line, heard));

describe('waitToFinish', () => {
  const line = 'Morning. Could I get a large iced latte, please?';
  it('waits only briefly once the end of the line is heard', () => {
    expect(wait(line, 'morning could I get a large iced latte please')).toBe(900);
    expect(wait("That's four fifty.", "that's $4.50")).toBe(900);
  });
  it('waits longer when only the end is missing, and not at all early on', () => {
    expect(wait(line, 'morning could I get a large iced latte')).toBe(2200);
    expect(wait(line, 'morning could I get')).toBeNull();
    expect(wait(line, 'what time is it please')).toBeNull();
    expect(waitToFinish(null)).toBeNull();
  });
  it('can finish every line in the dialogues', () => {
    expect(dialogues.flatMap((d) => d.lines).filter((l) => wait(l.text, l.text) !== 900)).toEqual([]);
  });
});

describe('freshWords', () => {
  it('takes what was added', () => {
    expect(freshWords('Hi there', 'hi there, what can I get')).toBe('what can I get');
  });
  it('copes with earlier words being revised or cut off', () => {
    expect(freshWords('I would like it to take way', 'I would like it to take away yes please')).toBe('yes please');
    expect(freshWords('alpha bravo charlie delta echo foxtrot golf hotel', '…charlie delta echo foxtrot golf hotel thank you')).toBe('thank you');
  });
  it('keeps a line read a second time', () => {
    expect(freshWords('so to take away please thanks', 'so to take away please thanks so to take away please thanks')).toBe('so to take away please thanks');
  });
  it('takes everything after a restart', () => {
    expect(freshWords('something else entirely was said', 'no problem')).toBe('no problem');
  });
});

describe('LineEar', () => {
  it('leaves out what was said for an earlier line', () => {
    const ear = new LineEar();
    ear.hear('to take away please', 0);
    expect(ear.open(10_000, true)).toBe('');
    expect(ear.hear('to take away please thank you', 11_000)).toBe('thank you');
  });
  it('keeps words said just before the turn moved on', () => {
    const ear = new LineEar();
    ear.hear('to take away please', 0);
    ear.hear('to take away please no problem', 9_500);
    expect(ear.open(10_000, true)).toBe('no problem');
  });
  it('keeps the first half of a line when recognition restarts in the middle', () => {
    const ear = new LineEar();
    ear.open(0, true);
    ear.hear('could I get a large', 1000);
    expect(ear.hear('iced latte', 4000)).toBe('could I get a large iced latte');
  });
});
