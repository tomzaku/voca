import { describe, expect, it } from 'vitest';
import { kokoroPhonemes } from './speechChunks';

describe('kokoroPhonemes', () => {
  it('moves stress marks onto the vowel, as eSpeak writes them', () => {
    expect(kokoroPhonemes('ˌpɜːrsɪˈkjuːʃən')).toBe('pˌɜːɹsɪkjˈuːʃən');
    expect(kokoroPhonemes('ˈstrɛŋθ')).toBe('stɹˈɛŋθ');
    expect(kokoroPhonemes('əˈbaʊt')).toBe('əbˈaʊt');
  });

  it('leaves a mark already on its vowel, and drops syllable dots', () => {
    expect(kokoroPhonemes('ˈæp.əl')).toBe('ˈæpəl');
    expect(kokoroPhonemes('lɪv')).toBe('lɪv');
  });
});
