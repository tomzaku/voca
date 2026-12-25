import { useEffect, useMemo, useState } from 'react';
import { knownWords, phonemizeWords, type WordIpa } from '../lib/sentenceIpa';
import { splitSentences } from '../lib/speechChunks';
import { useIpaChoice, type IpaChoice } from './useIpaChoice';

/** Each sentence's words with their IPA, filled in top to bottom as eSpeak gets
 *  to them. Undefined: not there yet. Null: it couldn't be read. */
export function useSentenceIpa(sentences: string[], accent: IpaChoice): (WordIpa[] | null | undefined)[] {
  // Tagged with what it was made for, so a new text or accent never shows the old one's.
  const [got, setGot] = useState<{ for: string[]; accent: IpaChoice; ipa: (WordIpa[] | null)[] }>({ for: [], accent: 'off', ipa: [] });
  useEffect(() => {
    if (accent === 'off' || sentences.every((s) => knownWords(s, accent))) return;
    let alive = true;
    void (async () => {
      const out: (WordIpa[] | null)[] = [];
      for (const s of sentences) {
        out.push(await phonemizeWords(s, accent).catch(() => null));
        if (!alive) return;
        setGot({ for: sentences, accent, ipa: [...out] });
      }
    })();
    return () => { alive = false; };
  }, [sentences, accent]);
  if (accent === 'off') return [];
  const mine = got.for === sentences && got.accent === accent ? got.ipa : [];
  return sentences.map((s, i) => mine[i] ?? knownWords(s, accent) ?? mine[i]);
}

const words = (sentence: string) => sentence.split(/\s+/).filter(Boolean);

/** `text` as lines of words, each with its IPA ('' until it's ready); null with IPA off. */
export function useWordIpa(text: string): WordIpa[][] | null {
  const accent = useIpaChoice((s) => s.choice);
  const lines = useMemo(() => text.split('\n').map(splitSentences), [text]);
  const flat = useMemo(() => lines.flat(), [lines]);
  const ipa = useSentenceIpa(flat, accent);
  if (accent === 'off') return null;
  let n = 0;
  return lines.map((line) => line.flatMap((s) => ipa[n++] ?? words(s).map((word) => ({ word, ipa: '' }))));
}
