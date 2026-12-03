// A sentence's IPA on the device, via eSpeak-in-WASM — the same package
// word/phonemize.ts runs server-side for single words. Imported only when a
// sentence asks for it, so nobody downloads the WASM until IPA is shown.
//
// `en-gb-x-rp`, not `en-gb`: eSpeak's short British code resolves to the
// American voice in this build (see word/phonemize.ts).

export type IpaAccent = 'us' | 'uk';

const VOICE: Record<IpaAccent, string> = { us: 'en-us', uk: 'en-gb-x-rp' };
const cache = new Map<string, string>();

/** `/…/` for `text`, read in `accent`. Throws if eSpeak can't load. */
export async function phonemizeSentence(text: string, accent: IpaAccent = 'uk'): Promise<string> {
  const key = `${accent}\n${text}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const { phonemize } = await import('phonemizer');
  const words = await phonemize(text, VOICE[accent]);
  const ipa = `/${words.join(' ')}/`;
  cache.set(key, ipa);
  return ipa;
}

export interface WordIpa {
  /** The word as written, punctuation and all. */
  word: string;
  /** Its IPA without slashes; '' for a token with nothing to say (a dash). */
  ipa: string;
}

const sayable = (w: string) => /[\p{L}\p{N}]/u.test(w);

/**
 * Pair each written word with eSpeak's IPA for the whole sentence, or null
 * when the two don't line up one-to-one — eSpeak runs "for a" together as
 * /fɚɹə/ and says "$25" as three words, and pairing those by position would
 * put every later transcription under the wrong word.
 */
export function alignWords(words: string[], ipaTokens: string[]): WordIpa[] | null {
  if (ipaTokens.length !== words.filter(sayable).length) return null;
  let k = 0;
  return words.map((word) => ({ word, ipa: sayable(word) ? ipaTokens[k++] : '' }));
}

const wordCache = new Map<string, WordIpa[]>();

/**
 * IPA word by word, to show each one under its word. Read as a sentence
 * first, so weak forms come out as said ("to" /tə/, not /tuː/); a sentence
 * that won't line up is read a word at a time instead.
 */
export async function phonemizeWords(sentence: string, accent: IpaAccent = 'uk'): Promise<WordIpa[]> {
  const key = `${accent}\n${sentence}`;
  const cached = wordCache.get(key);
  if (cached) return cached;
  const { phonemize } = await import('phonemizer');
  const words = sentence.split(/\s+/).filter(Boolean);
  const whole = (await phonemize(sentence, VOICE[accent])).join(' ').split(/\s+/).filter(Boolean);
  const out = alignWords(words, whole) ?? await Promise.all(words.map(async (word) => ({
    word,
    ipa: sayable(word) ? (await phonemize(word, VOICE[accent])).join(' ') : '',
  })));
  wordCache.set(key, out);
  return out;
}
