import { useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { useAuth } from '../../hooks/useAuth';
import { useVocabularyStore } from '../../hooks/useVocabulary';
import { BUCKET_META, wordBucket } from '../../lib/progress';
import type { WordStatus } from '../../types';
import { useWidgetLookup } from './useWidgetLookup';
import { useWidgetWords } from './useWidgetWords';
import { WidgetClue } from './WidgetClue';
import { WidgetHeadword, WidgetMeaning } from './WidgetWordCard';

/** How the round ended: guessed it, picked a wrong choice, or revealed it unasked. */
type Revealed = { word: string; outcome: 'correct' | 'wrong' | 'gaveUp' };

/** Voca's flash card in miniature: guess the word from its meaning, then see it. */
export function WidgetWord() {
  const intl = useIntl();
  const { user } = useAuth();
  const markWord = useVocabularyStore((s) => s.markWord);
  const { word, progress, own, next } = useWidgetWords();
  const { result, failed, loading } = useWidgetLookup(word);
  const [revealed, setRevealed] = useState<Revealed | null>(null);
  const [missedWord, setMissedWord] = useState<string | null>(null);
  const missed = !!word && missedWord === word;
  const shown = word && revealed?.word === word ? revealed : null;
  const bucket = BUCKET_META[wordBucket(progress)];

  const grade = (status: WordStatus) => {
    if (word) markWord(word, status, user?.id, 0, 'flashcard');
  };
  const guessed = () => {
    if (!word) return;
    grade('known');
    setRevealed({ word, outcome: 'correct' });
  };
  const miss = () => {
    grade('skipped');
    setMissedWord(word);
  };
  const reveal = () => {
    if (word) setRevealed({ word, outcome: missed ? 'wrong' : 'gaveUp' });
  };
  const gradeAndNext = (status: WordStatus) => { grade(status); next(); };

  if (result?.kind !== 'found') {
    return (
      <p className="h-full flex items-center justify-center text-sm text-text-muted">
        {loading
          ? intl.formatMessage({ id: 'widget.loading' })
          : intl.formatMessage({ id: failed ? 'widget.lookupFailed' : 'widget.notAWord' }, { word: word ?? '' })}
      </p>
    );
  }

  return (
    <div className="h-full flex flex-col gap-2">
      <div className="flex items-center gap-2 text-[11px] text-text-muted">
        {own > 0 && (
          <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full font-semibold ${bucket.chip}`}>
            <Icon icon={bucket.icon} width={11} />
            {intl.formatMessage({ id: bucket.labelId })}
          </span>
        )}
        <span className="truncate">
          {intl.formatMessage({ id: own ? 'widget.fromYourWords' : 'widget.fromVocaWords' }, { count: own })}
        </span>
        <span className="flex-1" />
        <button
          type="button"
          onClick={next}
          title={intl.formatMessage({ id: 'widget.nextWord' })}
          aria-label={intl.formatMessage({ id: 'widget.nextWord' })}
          className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-bg-tertiary hover:text-text-primary cursor-pointer"
        >
          <Icon icon="lucide:shuffle" width={14} />
        </button>
      </div>

      {!shown ? (
        <div className="flex-1 min-h-0">
          <WidgetClue
            key={word}
            data={result.data}
            missed={missed}
            onCorrect={guessed}
            onMiss={miss}
            onReveal={reveal}
          />
        </div>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col gap-3 animate-bounce-in">
          {shown.outcome === 'correct' && (
            <p className="flex items-center justify-center gap-1 text-sm font-extrabold text-accent-green">
              <Icon icon="lucide:party-popper" width={16} />
              {intl.formatMessage({ id: 'flashcard.correct' })}
            </p>
          )}
          <WidgetHeadword data={result.data} />
          <div className="flex-1 min-h-0 overflow-y-auto">
            <WidgetMeaning data={result.data} />
          </div>
          {shown.outcome !== 'gaveUp' ? (
            <button type="button" onClick={next} className="btn-3d py-2 mb-1 text-sm text-white bg-accent-cyan cursor-pointer">
              {intl.formatMessage({ id: 'widget.nextWord' })}
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2 mb-1">
              <button type="button" onClick={() => gradeAndNext('skipped')} className="btn-3d py-2 text-sm text-white bg-accent-red cursor-pointer">
                {intl.formatMessage({ id: 'widget.stillLearning' })}
              </button>
              <button type="button" onClick={() => gradeAndNext('known')} className="btn-3d py-2 text-sm text-white bg-accent-green cursor-pointer">
                {intl.formatMessage({ id: 'flashcard.knowIt' })}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
