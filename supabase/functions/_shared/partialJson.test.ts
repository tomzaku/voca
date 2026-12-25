import { describe, expect, it } from 'vitest';
import { finishedFields, finishedItems, partialText } from './partialJson';

describe('partialText', () => {
  it('is null before the text has started', () => {
    expect(partialText('{"options": [{')).toBeNull();
    expect(partialText('{"options": [{"te')).toBeNull();
  });

  it('reads the text as far as it has come', () => {
    expect(partialText('{"options": [{"text": "I have fin')).toBe('I have fin');
  });

  it('stops at the end of the text, ignoring what follows', () => {
    expect(partialText('{"options":[{"text":"Done.","corrections":[{"original":"x","text":"no"}]}]}')).toBe('Done.');
  });

  it('decodes escapes, and waits on one cut in half', () => {
    expect(partialText('{"text": "Line one\\nHe said \\"hi\\" \\u00e9')).toBe('Line one\nHe said "hi" é');
    expect(partialText('{"text": "Half \\')).toBe('Half ');
    expect(partialText('{"text": "Half \\u00')).toBe('Half ');
  });

  it('reads a reply wrapped in a code fence', () => {
    expect(partialText('```json\n{"options": [{"text": "Hello')).toBe('Hello');
  });
});

describe('finishedFields', () => {
  it('is empty before the object has started', () => {
    expect(finishedFields('```json\n')).toEqual({});
  });

  it('keeps only the values that are whole', () => {
    expect(finishedFields('{"word": "run", "definition": "To move fa')).toEqual({ word: 'run' });
    expect(finishedFields('{"word":"run","examples":["One.","Tw')).toEqual({ word: 'run' });
    expect(finishedFields('{"word":"run","examples":["One.","Two."],')).toEqual({ word: 'run', examples: ['One.', 'Two.'] });
  });

  it('reads past fences, nested objects and escaped quotes', () => {
    const raw = '```json\n{"phonetics": {"en-US": "/rʌn/"}, "definition": "Say \\"go, now\\", fast", "level": "beginner"}';
    expect(finishedFields(raw)).toEqual({
      phonetics: { 'en-US': '/rʌn/' },
      definition: 'Say "go, now", fast',
      level: 'beginner',
    });
  });

  it('does not mistake a string value for a key', () => {
    expect(finishedFields('{"a": "b", "c": "d:e"')).toEqual({ a: 'b' });
  });
});

describe('finishedItems', () => {
  it('gives the whole objects of a list still being written', () => {
    expect(finishedItems('{"lines": [ { "speaker": "a", "text": "Hi {you}" }, { "speaker": "b", "te', 'lines')).toEqual([{ speaker: 'a', text: 'Hi {you}' }]);
  });
  it('gives the whole strings of a list still being written', () => {
    expect(finishedItems('{"title":"x"', 'lines')).toEqual([]);
    expect(finishedItems('{"lines": ["a: Hi, \\"you\\"", "b: He', 'lines')).toEqual(['a: Hi, "you"']);
    expect(finishedItems('{"lines":["a: Hi","b: [[Hello]]"],"more":["x"]}', 'lines')).toEqual(['a: Hi', 'b: [[Hello]]']);
  });
});
