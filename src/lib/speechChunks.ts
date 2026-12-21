// How a read-aloud becomes clips: cut short first so playback starts quickly,
// then sentence-sized, and named by a hash of what each says. Its own module,
// free of browser APIs, because scripts/pregen-speech.mjs must reproduce all
// of it exactly — a pre-recorded clip is found by that hash, so one differing
// space is a miss. The speech function hashes the same way (speech/index.ts).

const FIRST_CHUNK_CHARS = 120;
const MAX_CHUNK_CHARS = 300;

export function splitIntoChunks(text: string): string[] {
  const paragraphs = text.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const chunks: string[] = [];
  for (const para of paragraphs) {
    const limit = chunks.length === 0 ? FIRST_CHUNK_CHARS : MAX_CHUNK_CHARS;
    if (para.length <= limit) { chunks.push(para); continue; }
    const sentences = para.match(/[^.!?]+[.!?]+\s*/g) || [para];
    let current = '';
    for (const sentence of sentences) {
      const curLimit = chunks.length === 0 && current === '' ? FIRST_CHUNK_CHARS : MAX_CHUNK_CHARS;
      if (current.length + sentence.length > curLimit && current) { chunks.push(current.trim()); current = ''; }
      current += sentence;
    }
    if (current.trim()) chunks.push(current.trim());
  }
  return chunks.length > 0 ? chunks : [text];
}

/** IPA without its slashes — the form sent to the server and hashed. */
export function bareIpa(ipa: string): string {
  return ipa.replace(/^\/|\/$/g, '').trim();
}

/**
 * What a clip's name is the SHA-256 of: the chunk with whitespace collapsed,
 * plus the IPA when one was sent, so each reading of "live" is its own clip.
 */
export function clipHashInput(text: string, ipa?: string): string {
  const t = text.replace(/\s+/g, ' ').trim();
  return ipa ? `${t}\n${ipa}` : t;
}

/**
 * IPA as Kokoro's tokenizer wants it: eSpeak's style, which it was trained on.
 * The stored IPA is dictionary style, with stress marks at the start of a
 * syllable (/ˌpɜːrsɪˈkjuːʃən/); eSpeak puts them on the vowel
 * (pˌɜːsɪkjˈuːʃən). A mark left in front of a consonant makes Kokoro add a
 * sound there: "persecution" came out with something extra at the front.
 * Syllable dots go too; Kokoro reads "." as a pause.
 * The rest are the substitutions kokoro-js makes to eSpeak output itself.
 */
export function kokoroPhonemes(ipa: string): string {
  return stressOnVowels(ipa).replace(/ʲ/g, 'j').replace(/r/g, 'ɹ').replace(/x/g, 'k').replace(/ɬ/g, 'l');
}

const VOWEL = /[aeiouyæɑɒɔəɚɛɜɝɞɪʊʌʏøœɐɘɵɤɯɨʉᵻ]/;

/** Each ˈ/ˌ moved past the consonants after it to sit before its vowel. */
function stressOnVowels(ipa: string): string {
  const out = ipa.split('');
  for (let i = 0; i < out.length; i++) {
    const mark = out[i];
    if (mark !== 'ˈ' && mark !== 'ˌ') continue;
    let j = i + 1;
    while (j < out.length && !VOWEL.test(out[j]) && !/[\sˈˌ.]/.test(out[j])) j++;
    // A syllable with no vowel letter (a syllabic n̩) keeps its mark.
    if (j >= out.length || !VOWEL.test(out[j]) || j === i + 1) continue;
    out.splice(i, 1);
    out.splice(j - 1, 0, mark);
    i = j - 1;
  }
  return out.join('').replace(/\./g, '');
}

/** A long script as its sentences, so it can be played — and followed — one
 *  sentence at a time. Paragraph breaks end a sentence too. */
export function splitSentences(text: string): string[] {
  return text
    .split(/\n+/)
    .flatMap((para) => para.match(/[^.!?]+(?:[.!?]+["”’)]*|$)\s*/g) ?? [])
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * What a recorded podcast episode is named by the SHA-256 of: its sentences,
 * as the player shows them. Editing a single word of the script names a new
 * recording, so a stale one is never played against the new text. The
 * version goes up if the way episodes are assembled changes.
 */
export function episodeHashInput(sentences: string[]): string {
  return ['podcast-v1', ...sentences].join('\n');
}
