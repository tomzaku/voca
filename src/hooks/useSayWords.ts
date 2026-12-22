import { useEffect, useState } from 'react';
import { SAY_KEY, SAY_PASS, tasksFor } from '../lib/course';
import { sayQueue } from '../lib/sayWords';
import { playCorrect } from '../lib/sfx';
import { speakText, stopSpeaking } from '../lib/tts';
import { generateWordData } from '../lib/wordService';
import type { VocabularyWord } from '../types';
import { useCourse } from './useCourse';
import { useDailyGoal } from './useDailyGoal';
import { usePronunciationCheck } from './usePronunciationCheck';
import { localDateString } from './useStreak';
import { useVocabularyStore } from './useVocabulary';

/** Words asked for when there's no plan saying how many. */
const DEFAULT_NEEDED = 3;
/** How long a good score stays up before the next word. */
const NEXT_MS = 1400;

/**
 * The plan's say-words task, one word at a time: today's words first, then
 * `pool` (the collection you study). Every screen that runs it — the world,
 * the web page, the widget — draws its own look over this.
 */
export function useSayWords(pool: readonly string[]) {
  const today = localDateString();
  const said = useCourse((s) => (s.saidOn === today ? s.said : []));
  const course = useCourse((s) => s.course);
  const goal = useDailyGoal((s) => s.goal);
  const needed = (course && tasksFor(course, goal, today).find((t) => t.key === SAY_KEY)?.count) || DEFAULT_NEEDED;
  const [queue] = useState(() => sayQueue(useVocabularyStore.getState().progress, pool, today, said));
  const [at, setAt] = useState(0);
  const word = queue.length ? queue[at % queue.length] : null;
  return { word, turn: at, said: Math.min(said.length, needed), needed, done: said.length >= needed, next: () => setAt((i) => i + 1), prev: () => setAt((i) => Math.max(0, i - 1)) };
}

/**
 * One word to say: its data (spoken aloud once it's in, so you hear it before
 * you say it), the mic, and — once a try reaches SAY_PASS — on to the next
 * word by itself, unless `autoNext` is off: a screen with room to show the
 * breakdown keeps a good try up, so it can be listened to and improved on.
 * A word whose data won't load is skipped.
 */
export function useSayWord(word: string, onNext: () => void, { autoNext = true }: { autoNext?: boolean } = {}) {
  const [data, setData] = useState<VocabularyWord | null>(null);
  const ipas = Object.values(data?.phonetics ?? {});
  const take = usePronunciationCheck(ipas, word);
  const result = take.phase === 'idle' ? take.result : null;
  const passed = !!result && result.score >= SAY_PASS;

  useEffect(() => {
    let alive = true;
    generateWordData(word).then((d) => {
      if (!alive) return;
      setData(d);
      void speakText(d.headword || word, { phonetics: d.phonetics });
    }, () => { if (alive) onNext(); });
    return () => { alive = false; stopSpeaking(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per word
  }, [word]);

  useEffect(() => {
    if (!passed) return;
    playCorrect();
    if (!autoNext) return;
    const t = window.setTimeout(onNext, NEXT_MS);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per good try
  }, [result]);

  const headword = data?.headword || word;
  const listen = () => { stopSpeaking(); if (data) void speakText(headword, { phonetics: data.phonetics }); };
  return { data, headword, ipas, take, result, passed, listen };
}
