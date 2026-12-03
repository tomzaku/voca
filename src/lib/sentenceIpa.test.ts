import { describe, expect, it } from 'vitest';
import { alignWords } from './sentenceIpa';

describe('alignWords', () => {
  it('pairs each word with its transcription', () => {
    expect(alignWords(['Shall', 'we', 'go?'], ['ʃˌæl', 'wiː', 'ɡˈoʊ'])).toEqual([
      { word: 'Shall', ipa: 'ʃˌæl' }, { word: 'we', ipa: 'wiː' }, { word: 'go?', ipa: 'ɡˈoʊ' },
    ]);
  });

  it('leaves a dash without IPA and keeps the rest in place', () => {
    expect(alignWords(['stop', '—', 'now'], ['stˈɑːp', 'nˈaʊ'])).toEqual([
      { word: 'stop', ipa: 'stˈɑːp' }, { word: '—', ipa: '' }, { word: 'now', ipa: 'nˈaʊ' },
    ]);
  });

  it("gives up when eSpeak runs words together or splits one", () => {
    expect(alignWords(['for', 'a', 'book'], ['fɚɹə', 'bˈʊk'])).toBeNull();
    expect(alignWords(['$25'], ['dˈɑːlɚ', 'twˈɛnti', 'fˈaɪv'])).toBeNull();
  });
});
