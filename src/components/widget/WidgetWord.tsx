import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { useAuth } from '../../hooks/useAuth';
import { useVocabularyStore } from '../../hooks/useVocabulary';
import { BUCKET_META, wordBucket } from '../../lib/progress';
import { prepareSpeech, speakText } from '../../lib/tts';
import type { WordStatus } from '../../types';
import { useWidgetLookup } from './useWidgetLookup';
import { useWidgetWords } from './useWidgetWords';
import { WidgetClue } from './WidgetClue';
import { WidgetWordCard } from './WidgetWordCard';
import { glass } from './widgetStyles';
import { widgetAutoSpeak } from './widgetConfig';

/** How the round ended: guessed it, picked a wrong word, or revealed it unasked. */
type Revealed =
  | { word: string; outcome: 'correct' | 'gaveUp' }
  | { word: string; outcome: 'wrong'; picked: string };

/** Voca's flash card in miniature: guess the word from its meaning, then the card turns over. */
export function WidgetWord() {
  const intl = useIntl();
  const { user } = useAuth();
  const markWord = useVocabularyStore((s) => s.markWord);
  const { word, progress, own, hold, next } = useWidgetWords();
  const { result, failed, loading } = useWidgetLookup(word);
  const [revealed, setRevealed] = useState<Revealed | null>(null);
  const shown = word && revealed?.word === word ? revealed : null;
  const bucket = BUCKET_META[wordBucket(progress)];
  const found = result?.kind === 'found' ? result.data : null;

  // Made while the learner is still guessing, so the word plays the moment they answer.
  useEffect(() => {
    if (found && widgetAutoSpeak()) prepareSpeech(found.headword ?? found.word, { phonetics: found.phonetics });
  }, [found]);

  const grade = (status: WordStatus) => {
    if (word) markWord(word, status, user?.id, 0, 'flashcard');
  };
  const answered = (outcome: Revealed) => {
    hold();
    if (outcome.outcome !== 'gaveUp') grade(outcome.outcome === 'correct' ? 'known' : 'skipped');
    setRevealed(outcome);
    // Said as the card turns over, not before: hearing it first would give the answer away.
    if (result?.kind === 'found' && widgetAutoSpeak()) {
      void speakText(result.data.headword ?? result.data.word, { phonetics: result.data.phonetics });
    }
  };
  const gradeAndNext = (status: WordStatus) => { grade(status); next(); };

  if (!word || result?.kind !== 'found') {
    return (
      <p className={`h-full flex items-center justify-center ${glass.muted}`}>
        {loading
          ? intl.formatMessage({ id: 'widget.loading' })
          : intl.formatMessage({ id: failed ? 'widget.lookupFailed' : 'widget.notAWord' }, { word: word ?? '' })}
      </p>
    );
  }

  const bucketTag = own > 0 && (
    <span className={glass.chip}>
      <Icon icon={bucket.icon} width={11} />
      {intl.formatMessage({ id: bucket.labelId })}
    </span>
  );

  return (
    <div className="h-full flex flex-col gap-2">
      <div className="flex items-center gap-2 text-[11px] text-white/65">
        <span className="truncate">
          {intl.formatMessage({ id: own ? 'widget.fromYourWords' : 'widget.fromVocaWords' }, { count: own })}
        </span>
        <span className="flex-1" />
        <button
          type="button"
          onClick={next}
          title={intl.formatMessage({ id: 'widget.nextWord' })}
          aria-label={intl.formatMessage({ id: 'widget.nextWord' })}
          className={glass.tool}
        >
          <Icon icon="lucide:shuffle" width={15} />
        </button>
      </div>

      {!shown ? (
        <div className="flex-1 min-h-0">
          <WidgetClue
            key={word}
            data={result.data}
            onCorrect={() => answered({ word, outcome: 'correct' })}
            onMiss={(picked) => answered({ word, outcome: 'wrong', picked })}
            onReveal={() => answered({ word, outcome: 'gaveUp' })}
          />
        </div>
      ) : (
        <>
          <div className="flex-1 min-h-0 overflow-y-auto">
            <WidgetWordCard data={result.data} tags={bucketTag}>
              {shown.outcome === 'correct' && (
                <p className="flex items-center gap-1 text-[13px] font-semibold text-accent-green">
                  <Icon icon="lucide:check" width={15} />
                  {intl.formatMessage({ id: 'flashcard.correct' })}
                </p>
              )}
              {shown.outcome === 'wrong' && (
                <p className="flex items-center gap-1 text-[13px] font-semibold text-accent-red">
                  <Icon icon="lucide:x" width={15} />
                  {intl.formatMessage({ id: 'widget.youPicked' }, { word: shown.picked })}
                </p>
              )}
            </WidgetWordCard>
          </div>
          {shown.outcome !== 'gaveUp' ? (
            <button type="button" onClick={next} className={`py-1.5 ${glass.pill}`}>
              {intl.formatMessage({ id: 'widget.nextWord' })}
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-1.5">
              <button type="button" onClick={() => gradeAndNext('skipped')} className={`py-1.5 ${glass.pill} !bg-accent-red/30 hover:!bg-accent-red/45`}>
                {intl.formatMessage({ id: 'widget.stillLearning' })}
              </button>
              <button type="button" onClick={() => gradeAndNext('known')} className={`py-1.5 ${glass.pill} !bg-accent-green/30 hover:!bg-accent-green/45`}>
                {intl.formatMessage({ id: 'flashcard.knowIt' })}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
