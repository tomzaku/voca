import { useEffect, useState } from 'react';
import { generateWordData } from '../../lib/wordService';
import { speakText, stopSpeaking } from '../../lib/tts';
import type { VocabularyWord } from '../../types';
import { PixelIcon } from './pixel';

/** The word a catch brought up: shown at once, its meaning filled in as it loads. */
export function FishWord({ word }: { word: string }) {
  const [data, setData] = useState<{ for: string; word: VocabularyWord } | null>(null);
  const shown = data?.for === word ? data.word : null;

  useEffect(() => {
    const ctrl = new AbortController();
    generateWordData(word, ctrl.signal).then((w) => setData({ for: word, word: w }), () => { /* the word alone still teaches */ });
    return () => ctrl.abort();
  }, [word]);

  const headword = shown?.headword ?? word;
  const ipa = shown?.phonetics?.['en-US'] || shown?.phonetics?.['en-GB'];
  const say = () => { stopSpeaking(); void speakText(headword, { phonetics: shown?.phonetics }); };

  return (
    <div className="px-notch px-inset p-3 text-center">
      <button
        className="inline-flex items-center gap-2 px-title !text-[24px] text-[var(--px-gold)] hover:underline"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={say}
      >
        <PixelIcon name="speaker" size={2} /> {headword}
      </button>
      {(ipa || shown?.partOfSpeech) && (
        <p className="text-[13px] text-[var(--px-muted)]">{[ipa && `/${ipa.replace(/^\/|\/$/g, '')}/`, shown?.partOfSpeech].filter(Boolean).join(' · ')}</p>
      )}
      {shown?.translation && <p className="text-[16px] mt-1">{shown.translation}</p>}
      {shown && <p className="text-[13px] mt-1">{shown.shortDefinition || shown.definition}</p>}
      {shown?.examples[0] && <p className="text-[13px] italic text-[var(--px-muted)] mt-1">“{shown.examples[0]}”</p>}
    </div>
  );
}
