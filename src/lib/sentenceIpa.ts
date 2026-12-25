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
 * put every later transcription under the wrong word. `fitWords` sorts those out.
 */
export function alignWords(words: string[], ipaTokens: string[]): WordIpa[] | null {
  if (ipaTokens.length !== words.filter(sayable).length) return null;
  let k = 0;
  return words.map((word) => ({ word, ipa: sayable(word) ? ipaTokens[k++] : '' }));
}

const bare = (ipa: string) => ipa.replace(/[ˈˌː]/g, '');

/** How many sounds differ between two transcriptions. */
function distance(a: string, b: string): number {
  let row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

/** A token eSpeak ran two words together in, cut where each half sounds most like its word. */
function cut(token: string, a: string, b: string): { parts: [string, string]; cost: number } {
  let best = { parts: [token, ''] as [string, string], cost: Infinity };
  for (let i = 1; i < token.length; i++) {
    // A stress or length mark belongs with the sound beside it.
    if (/[ˈˌ]/.test(token[i - 1]) || token[i] === 'ː') continue;
    const cost = distance(bare(token.slice(0, i)), bare(a)) + distance(bare(token.slice(i)), bare(b));
    if (cost < best.cost) best = { parts: [token.slice(0, i), token.slice(i)], cost };
  }
  return best;
}

/** The most tokens one written word is read as: "$1,250" is five. */
const MAX_TOKENS = 8;

/**
 * Pair words with a sentence's tokens where the counts differ, using how each
 * word sounds by itself (`alone`) to find which were run together or split.
 * The sentence's own reading is kept, so weak forms stay weak: "for a book"
 * is /fɚɹ ə bʊk/, not /fɔːɹ eɪ bʊk/. Null when nothing fits.
 */
export function fitWords(alone: string[], tokens: string[]): string[] | null {
  type Fit = { cost: number; ipa: string[] };
  const best: (Fit | undefined)[][] = Array.from({ length: alone.length + 1 }, () => []);
  best[0][0] = { cost: 0, ipa: [] };
  const offer = (i: number, j: number, from: Fit, cost: number, ipa: string[]) => {
    const total = from.cost + cost;
    if (total < (best[i][j]?.cost ?? Infinity)) best[i][j] = { cost: total, ipa: [...from.ipa, ...ipa] };
  };
  for (let i = 0; i < alone.length; i++) {
    for (let j = 0; j < tokens.length; j++) {
      const from = best[i][j];
      if (!from) continue;
      for (let n = 1; n <= MAX_TOKENS && j + n <= tokens.length; n++) {
        const said = tokens.slice(j, j + n);
        offer(i + 1, j + n, from, distance(bare(said.join('')), bare(alone[i]).replace(/ /g, '')), [said.join(' ')]);
      }
      if (i + 2 <= alone.length) {
        const { parts, cost } = cut(tokens[j], alone[i], alone[i + 1]);
        offer(i + 2, j + 1, from, cost, parts);
      }
    }
  }
  return best[alone.length][tokens.length]?.ipa ?? null;
}

const VOWEL = 'aeiouæɑɒɔəɚɛɜɪʊʌ';
/** What can start a syllable: "str", "pl", "tʃ", or one consonant. */
const ONSET = new RegExp(`(?:s?[ptkbdɡfθʃmnhv][rljw]|s[ptkmnlw]|tʃ|dʒ|[^${VOWEL}ːˈˌ ])$`);

/**
 * eSpeak's IPA as a learner's dictionary, and the app's own chart, write it:
 * /r/ and /e/, one schwa and never a stressed one, and the stress mark before
 * the syllable (/dɪˈskraɪb/) — eSpeak puts it before the vowel. A word of one
 * syllable needs none.
 */
export function dictionaryIpa(ipa: string): string {
  return ipa.split(' ').map((word) => {
    const s = word.replace(/ɐ/g, 'ə').replace(/ᵻ/g, 'ɪ').replace(/ɹ/g, 'r').replace(/ɛ/g, 'e').replace(/[ˈˌ](?=ə(?!ʊ))/g, '');
    // One run of vowels is one syllable, or near enough ("fire", "our").
    if ((s.replace(/[ˈˌ]/g, '').match(new RegExp(`[${VOWEL}ː]+`, 'g')) ?? []).length < 2) return s.replace(/[ˈˌ]/g, '');
    return s.split(/(?=[ˈˌ])/).reduce((before, part) => {
      if (!/^[ˈˌ]/.test(part)) return before + part;
      const first = !new RegExp(`[${VOWEL}]`).test(before);
      const onset = first ? before : before.match(ONSET)?.[0] ?? '';
      return before.slice(0, before.length - onset.length) + part[0] + onset + part.slice(1);
    }, '');
  }).join(' ');
}

const wordCache = new Map<string, WordIpa[]>();
const aloneCache = new Map<string, string>();

/** What `phonemizeWords` already worked out, without waiting. */
export const knownWords = (sentence: string, accent: IpaAccent) => wordCache.get(`${accent}\n${sentence}`);

/**
 * IPA word by word, to show each one under its word. Read as a sentence, so
 * weak forms come out as said ("to" /tə/, not /tuː/); only a sentence that
 * can't be paired up at all is read a word at a time instead.
 */
export async function phonemizeWords(sentence: string, accent: IpaAccent = 'uk'): Promise<WordIpa[]> {
  const key = `${accent}\n${sentence}`;
  const cached = wordCache.get(key);
  if (cached) return cached;
  const { phonemize } = await import('phonemizer');
  const words = sentence.split(/\s+/).filter(Boolean);
  const whole = (await phonemize(sentence, VOICE[accent])).join(' ').split(/\s+/).filter(Boolean);
  let pairs = alignWords(words, whole);
  if (!pairs) {
    const alone: string[] = [];
    for (const word of words.filter(sayable)) {
      const at = `${accent}\n${word}`;
      const ipa = aloneCache.get(at) ?? (await phonemize(word, VOICE[accent])).join(' ');
      aloneCache.set(at, ipa);
      alone.push(ipa);
    }
    pairs = alignWords(words, fitWords(alone, whole) ?? alone)!;
  }
  const out = pairs.map((w) => ({ ...w, ipa: dictionaryIpa(w.ipa) }));
  wordCache.set(key, out);
  return out;
}
