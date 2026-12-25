// One review sitting: a fixed set of due words, one at a time. Word shown,
// meaning hidden; the learner recalls it, looks, and says honestly how it went.
//
// Self-graded rather than another guessing game because the point is speed: a
// backlog of hundreds only shrinks if a word takes seconds. The Quiz on the
// same page is there for a harder test.

import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useAuth } from '../hooks/useAuth';
import { useHotkey } from '../hooks/useHotkey';
import { useVocabularyStore } from '../hooks/useVocabulary';
import { generateWordData, warmWordData } from '../lib/wordService';
import { speakText, stopSpeaking } from '../lib/tts';
import { playCorrect, playWrong } from '../lib/sfx';
import type { VocabularyWord } from '../types';

export interface SittingResult {
  word: string;
  /** Remembered the first time it was asked. */
  kept: boolean;
}

export function ReviewSitting({ words, onDone, onQuit }: {
  words: string[];
  onDone: (results: SittingResult[]) => void;
  onQuit: () => void;
}) {
  const intl = useIntl();
  const { user } = useAuth();
  const markWord = useVocabularyStore((s) => s.markWord);
  // A forgotten word rejoins the end of the queue until it's remembered.
  const [queue, setQueue] = useState(words);
  const [results, setResults] = useState<SittingResult[]>([]);
  /** Counts cards shown, so a word asked twice running still gets a new card. */
  const [turn, setTurn] = useState(0);

  // The last answer is held back until the next one, so Undo never has to take
  // back something already saved. Leaving in any way saves it.
  const held = useRef<{ save?: () => void; queue: string[]; results: SittingResult[] } | null>(null);
  const [canUndo, setCanUndo] = useState(false);
  const saveHeld = useCallback(() => {
    const save = held.current?.save;
    held.current = null;
    save?.();
  }, []);
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState !== 'hidden') return;
      saveHeld();
      setCanUndo(false);
    };
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      saveHeld();
    };
  }, [saveHeld]);

  const word = queue[0];
  const missed = results.some((r) => r.word === word && !r.kept);

  // The next card's data loads while this one is being thought about.
  const upNext = queue[1];
  useEffect(() => { if (upNext) warmWordData(upNext); }, [upNext]);
  useEffect(() => () => stopSpeaking(), []);

  const advance = (nextQueue: string[], nextResults: SittingResult[]) => {
    stopSpeaking();
    if (!nextQueue.length) { saveHeld(); onDone(nextResults); return; }
    setResults(nextResults);
    setQueue(nextQueue);
    setTurn((n) => n + 1);
  };

  const grade = (kept: boolean) => {
    if (kept) playCorrect(); else playWrong();
    // A second miss in the same sitting says nothing new, so it isn't recorded.
    // Remembering it on the way back is: that moves it on to tomorrow.
    const save = kept || !missed
      ? () => markWord(word, kept ? 'known' : 'skipped', user?.id, kept ? 0 : 1, 'meaning')
      : undefined;
    saveHeld();
    held.current = { save, queue, results };
    setCanUndo(true);
    const rest = queue.slice(1);
    advance(kept ? rest : [...rest, word], missed ? results : [...results, { word, kept }]);
  };

  const undo = () => {
    const last = held.current;
    if (!last) return;
    held.current = null;
    setCanUndo(false);
    stopSpeaking();
    setQueue(last.queue);
    setResults(last.results);
    setTurn((n) => n + 1);
  };

  // Leaving part way still sums up the words that were answered.
  const leave = () => {
    saveHeld();
    if (results.length) onDone(results); else onQuit();
  };

  const done = words.length - new Set(queue).size;

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-8">
        <button
          type="button"
          onClick={leave}
          aria-label={intl.formatMessage({ id: 'review.close' })}
          className="w-9 h-9 shrink-0 rounded-lg flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-bg-tertiary transition-colors"
        >
          <Icon icon="lucide:x" className="text-xl" />
        </button>
        <div className="flex-1 h-3 rounded-full bg-bg-tertiary overflow-hidden">
          <div
            className="h-full rounded-full bg-accent-green transition-[width] duration-300"
            style={{ width: `${(done / words.length) * 100}%` }}
          />
        </div>
        <span className="text-sm font-bold tabular-nums text-text-muted">{done}/{words.length}</span>
      </div>

      <RecallCard
        key={turn}
        word={word}
        again={missed}
        onGrade={grade}
        onSkip={() => { saveHeld(); setCanUndo(false); advance(queue.slice(1), results); }}
      />

      {canUndo && (
        <button
          type="button"
          onClick={undo}
          className="mt-4 mx-auto min-h-11 px-3 flex items-center gap-1.5 text-sm font-bold text-text-muted hover:text-text-primary transition-colors"
        >
          <Icon icon="lucide:undo-2" className="text-base" />
          <FormattedMessage id="review.undo" />
        </button>
      )}
    </div>
  );
}

function RecallCard({ word, again, onGrade, onSkip }: {
  word: string;
  again: boolean;
  onGrade: (kept: boolean) => void;
  /** Leave the word ungraded — for one whose data won't load. */
  onSkip: () => void;
}) {
  const intl = useIntl();
  const [data, setData] = useState<VocabularyWord | null>(null);
  const [failed, setFailed] = useState(false);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    let live = true;
    generateWordData(word)
      .then((d) => { if (live) setData(d); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [word]);

  const spoken = data?.headword || word;
  const say = () => { stopSpeaking(); void speakText(spoken); };
  const reveal = () => {
    if (!data || shown) return;
    setShown(true);
    say();
  };

  useHotkey(' ', reveal);
  useHotkey('1', () => { if (shown) onGrade(false); });
  useHotkey('2', () => { if (shown) onGrade(true); });

  const ipa = data?.phonetics?.['en-US'] || data?.phonetics?.['en-GB'];
  const example = data?.examples?.[0];

  return (
    <div className="animate-fade-in">
      <div className="min-h-80 rounded-2xl border-2 border-border bg-bg-card p-6 sm:p-8 flex flex-col items-center justify-center text-center">
        {again && (
          <span className="mb-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold bg-accent-orange/10 text-accent-orange">
            <Icon icon="lucide:rotate-ccw" />
            <FormattedMessage id="review.again" />
          </span>
        )}
        <h1 className="font-title font-black text-4xl text-text-primary break-words max-w-full">{spoken}</h1>
        <button
          type="button"
          onClick={say}
          aria-label={intl.formatMessage({ id: 'review.quickHearWord' })}
          className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-text-muted hover:text-accent-cyan hover:bg-bg-tertiary transition-colors"
        >
          <Icon icon="lucide:volume-2" className="text-lg" />
          {ipa && <span className="font-code text-sm">{ipa}</span>}
        </button>

        {failed && (
          <p className="mt-6 text-sm text-text-muted"><FormattedMessage id="review.quickLoadFailed" values={{ word }} /></p>
        )}
        {shown && data && (
          <div className="mt-6 pt-6 border-t border-border w-full animate-fade-in">
            {data.translation && <p className="text-lg font-bold text-accent-cyan">{data.translation}</p>}
            <p className="mt-1 text-text-primary leading-relaxed">{data.shortDefinition?.trim() || data.definition}</p>
            {example && (
              <p className="mt-4 text-sm text-text-secondary italic">
                {example}
                {data.exampleTranslations?.[0] && (
                  <span className="block mt-1 not-italic text-text-muted">{data.exampleTranslations[0]}</span>
                )}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="mt-5">
        {failed ? (
          <button type="button" onClick={onSkip} className="btn-3d w-full py-3.5 bg-bg-card text-text-secondary">
            <FormattedMessage id="review.skipWord" />
          </button>
        ) : !shown ? (
          <button type="button" onClick={reveal} disabled={!data} className="btn-3d w-full py-3.5 bg-accent-cyan text-bg-primary">
            {data
              ? <FormattedMessage id="review.show" />
              : <Icon icon="lucide:loader-circle" className="mx-auto text-2xl animate-spin" />}
          </button>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => onGrade(false)} className="btn-3d py-3.5 bg-bg-card text-accent-red flex items-center justify-center gap-2">
              <Icon icon="lucide:x" /><FormattedMessage id="review.forgot" />
            </button>
            <button type="button" onClick={() => onGrade(true)} className="btn-3d py-3.5 bg-accent-green text-bg-primary flex items-center justify-center gap-2">
              <Icon icon="lucide:check" /><FormattedMessage id="review.remembered" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
