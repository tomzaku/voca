import { useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { useAuth } from '../../hooks/useAuth';
import { useVocabularyStore } from '../../hooks/useVocabulary';
import { BUCKET_META, wordBucket } from '../../lib/progress';
import type { WordStatus } from '../../types';
import { useWidgetLookup } from './useWidgetLookup';
import { useWidgetWords } from './useWidgetWords';
import { WidgetHeadword, WidgetMeaning } from './WidgetWordCard';

/** A flash card in miniature: recall the meaning, check it, say how it went. */
export function WidgetWord() {
  const intl = useIntl();
  const { user } = useAuth();
  const markWord = useVocabularyStore((s) => s.markWord);
  const { word, progress, own, next } = useWidgetWords();
  const { result, failed, loading } = useWidgetLookup(word);
  const [revealedFor, setRevealedFor] = useState<string | null>(null);
  const revealed = !!word && revealedFor === word;
  const bucket = BUCKET_META[wordBucket(progress)];

  const grade = (status: WordStatus) => {
    if (!word) return;
    markWord(word, status, user?.id, 0, 'flashcard');
    next();
  };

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
    <div className="h-full flex flex-col gap-3">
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

      <WidgetHeadword data={result.data} />

      {revealed ? (
        <WidgetMeaning data={result.data} />
      ) : (
        <button
          type="button"
          onClick={() => setRevealedFor(word)}
          className="flex-1 min-h-16 rounded-2xl border-2 border-dashed border-border text-sm font-semibold text-text-muted hover:text-accent-cyan hover:border-accent-cyan/50 cursor-pointer"
        >
          {intl.formatMessage({ id: 'widget.showMeaning' })}
        </button>
      )}

      {revealed && (
        <div className="mt-auto grid grid-cols-2 gap-2 pb-1">
          <button
            type="button"
            onClick={() => grade('skipped')}
            className="btn-3d py-2 text-sm text-white bg-accent-red cursor-pointer"
          >
            {intl.formatMessage({ id: 'widget.stillLearning' })}
          </button>
          <button
            type="button"
            onClick={() => grade('known')}
            className="btn-3d py-2 text-sm text-white bg-accent-green cursor-pointer"
          >
            {intl.formatMessage({ id: 'flashcard.knowIt' })}
          </button>
        </div>
      )}
    </div>
  );
}
