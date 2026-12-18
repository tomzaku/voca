import { describe, expect, it } from 'vitest';
import { spellSounds, spokenLetters } from './spellSounds';

/** "th·i·n·k" — each group's letters, silent ones in brackets. */
const show = (word: string, phones: string[]) =>
  spellSounds(word, phones)?.map((g) => g.letters.map((l) => (l.silent ? `(${l.text})` : l.text)).join('') + ':' + g.phones.map((j) => phones[j]).join('')).join(' ');

describe('spellSounds', () => {
  it('lines up letters with sounds', () => {
    expect(show('think', ['θ', 'ɪ', 'ŋ', 'k'])).toBe('th:θ i:ɪ n:ŋ k:k');
    expect(show('ship', ['ʃ', 'ɪ', 'p'])).toBe('sh:ʃ i:ɪ p:p');
    expect(show('church', ['tʃ', 'ɜː', 'tʃ'])).toBe('ch:tʃ ur:ɜː ch:tʃ');
  });
  it('keeps silent letters with the sound before them', () => {
    expect(show('make', ['m', 'eɪ', 'k'])).toBe('m:m a:eɪ k(e):k');
    expect(show('knife', ['n', 'aɪ', 'f'])).toBe('kn:n i:aɪ f(e):f');
  });
  it('lets one letter carry two sounds', () => {
    expect(show('box', ['b', 'ɑː', 'k', 's'])).toBe('b:b o:ɑː x:ks');
    expect(show('use', ['j', 'uː', 'z'])).toBe('u:juː se:z');
  });
  it('handles eSpeak symbols and r-colouring', () => {
    expect(show('water', ['w', 'ɔː', 'ɾ', 'ɚ'])).toBe('w:w a:ɔː t:ɾ er:ɚ');
    expect(show('car', ['k', 'ɑː', 'ɹ'])).toBe('c:k a:ɑː r:ɹ');
  });
  it('gives up on an IPA that is not this word', () => {
    expect(spellSounds('cat', ['θ', 'ɪ', 'ŋ', 'k', 's', 'p'])).toBeNull();
  });
  it('reads the spoken letters back', () => {
    expect(spellSounds('make', ['m', 'eɪ', 'k'])!.map(spokenLetters)).toEqual(['m', 'a', 'k']);
  });
});
