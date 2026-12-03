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
