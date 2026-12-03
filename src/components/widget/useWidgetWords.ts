import { useMemo, useState } from 'react';
import { useVocabularyStore } from '../../hooks/useVocabulary';
import { wordBucket } from '../../lib/progress';
import { WORD_LIST } from '../../lib/wordService';

/**
 * A random word to practise: one you're still working on when there is one,
 * any of your words otherwise, and Voca's own list before you have any.
 */
export function useWidgetWords() {
  const progress = useVocabularyStore((s) => s.progress);
  const { own, words } = useMemo(() => {
    const kept = Object.values(progress).filter((p) => wordBucket(p) !== 'dismissed');
    const working = kept.filter((p) => wordBucket(p) !== 'mastered');
    // Sorted, so a word stays put when the list re-arrives from the server.
    const pool = (working.length ? working : kept).map((p) => p.word).sort();
    return { own: kept.length, words: pool.length ? pool : WORD_LIST.map((w) => w.word) };
  }, [progress]);

  const [seed, setSeed] = useState(Math.random);
  // Grading a word reshuffles the pool (it can leave it), so the answered word is held until Next.
  const [held, setHeld] = useState<string | null>(null);
  const word = held ?? words[Math.floor(seed * words.length)] ?? null;

  const hold = () => setHeld(word);
  const next = () => {
    setHeld(null);
    if (words.length < 2) return;
    let nextSeed = Math.random();
    while (words[Math.floor(nextSeed * words.length)] === word) nextSeed = Math.random();
    setSeed(nextSeed);
  };

  return { word, progress: word ? progress[word] : undefined, own, hold, next };
}
