import { describe, expect, it } from 'vitest';
import { alignWords, dictionaryIpa, fitWords, phonemizeWords } from './sentenceIpa';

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

describe('fitWords', () => {
  it('cuts words run together, keeping how the sentence said them', () => {
    expect(fitWords(['fˈɔːɹ', 'ˈeɪ', 'bˈʊk'], ['fɚɹˈə', 'bˈʊk'])).toEqual(['fɚɹ', 'ˈə', 'bˈʊk']);
    expect(fitWords(['lˈʊk', 'ˈɪn', 'ðˈə', 'bˈɑːks'], ['lˈʊk', 'ɪnðə', 'bˈɑːks'])).toEqual(['lˈʊk', 'ɪn', 'ðə', 'bˈɑːks']);
  });

  it('gives a number all the words it is read as', () => {
    expect(fitWords(['ˈɪts', 'twˈɛnti fˈaɪv', 'nˈaʊ'], ['ɪts', 'twˈɛnti', 'fˈaɪv', 'nˈaʊ'])).toEqual(['ɪts', 'twˈɛnti fˈaɪv', 'nˈaʊ']);
  });
});

describe('phonemizeWords', () => {
  it('keeps little words weak where eSpeak runs them together', async () => {
    const said = async (s: string) => Object.fromEntries((await phonemizeWords(s, 'us')).map((w) => [w.word, w.ipa]));
    expect(await said('I looked in the box for a book.')).toMatchObject({ in: 'ɪn', the: 'ðə', a: 'ə' });
    expect((await said('It was $25 — for a book!'))['—']).toBe('');
  });
});

describe('dictionaryIpa', () => {
  it('writes it as a dictionary does', () => {
    expect(['fɹˈɛndz', 'dᵻskɹˈaɪb', 'tʃˈɪkɪn', 'kəmjˈuːnᵻkˌeɪt', 'hˈæpɪli', 'ɐbˈaʊt', 'ˈæktʃuːəli', 'ðˈə', 'kləʊs', 'ɹɪmˈɛmbɚ', 'twˈɛnti fˈaɪv'].map(dictionaryIpa))
      .toEqual(['frendz', 'dɪˈskraɪb', 'ˈtʃɪkɪn', 'kəˈmjuːnɪˌkeɪt', 'ˈhæpɪli', 'əˈbaʊt', 'ˈæktʃuːəli', 'ðə', 'kləʊs', 'rɪˈmembɚ', 'ˈtwenti faɪv']);
  });
});
