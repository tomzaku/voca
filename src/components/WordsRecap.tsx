// The words answered today, or over the last seven days, with what they mean:
// something to look back over once the day's goal is met. Looking isn't
// recalling, so the way on is a review of these same words.

import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useIsPro } from '../hooks/useProStatus';
import { localDateString } from '../hooks/useStreak';
import { peekWord } from '../hooks/useWordPeek';
import { RECAP_LABEL, RECAPS, recapHref, type Recap } from '../lib/reviewLists';
import { speakText, stopSpeaking } from '../lib/tts';
import { cachedWordData, generateWordData } from '../lib/wordService';
import type { WordProgress } from '../types';
import { MindMapButton } from './MindMapButton';

export function WordsRecap({ recap, words, sitting, onReview, onMindMap }: {
  recap: Recap;
  /** Newest first. */
  words: WordProgress[];
  /** How many words the review button starts with. */
  sitting: number;
  onReview: () => void;
  onMindMap: () => void;
}) {
  const intl = useIntl();
  const { isPro } = useIsPro();
  const days = useMemo(() => {
    const byDay = new Map<string, WordProgress[]>();
    for (const p of words) {
      const day = localDateString(new Date(p.lastReviewedAt!));
      byDay.set(day, [...(byDay.get(day) ?? []), p]);
    }
    return [...byDay.values()];
  }, [words]);
  useEffect(() => () => stopSpeaking(), []);

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <div className="mb-5 flex items-center gap-2">
        <Link
          to="/review"
          aria-label={intl.formatMessage({ id: 'review.title' })}
          className="w-11 h-11 -ml-2 shrink-0 rounded-lg flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-bg-tertiary transition-colors"
        >
          <Icon icon="lucide:arrow-left" className="text-xl" />
        </Link>
        <h1 className="font-title font-black text-2xl text-text-primary"><FormattedMessage id="review.recapTitle" /></h1>
      </div>

      <nav className="mb-4 grid grid-cols-2 p-1 rounded-xl bg-bg-tertiary">
        {RECAPS.map((r) => (
          <Link
            key={r}
            to={recapHref(r)}
            replace
            aria-current={r === recap ? 'page' : undefined}
            className={`min-h-11 rounded-lg flex items-center justify-center text-sm font-extrabold transition-colors ${
              r === recap ? 'bg-bg-card text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary'
            }`}
          >
            <FormattedMessage id={RECAP_LABEL[r]} />
          </Link>
        ))}
      </nav>

      {words.length === 0 ? (
        <section className="rounded-2xl border-2 border-border bg-bg-card p-8 text-center">
          <h2 className="text-xl font-display font-extrabold text-text-primary"><FormattedMessage id="review.recapEmpty" /></h2>
          <Link to="/" className="btn-3d mt-6 inline-block px-6 py-3 bg-accent-cyan text-bg-primary">
            <FormattedMessage id="review.learnNew" />
          </Link>
        </section>
      ) : (
        <>
          {days.map((day) => (
            <section key={day[0].word} className="mb-4">
              <h2 className="mb-2 px-1 flex justify-between text-sm font-bold text-text-muted">
                <span>{intl.formatDate(day[0].lastReviewedAt, { weekday: 'long', month: 'short', day: 'numeric' })}</span>
                <span className="tabular-nums">{day.length}</span>
              </h2>
              <ul className="rounded-2xl border-2 border-border bg-bg-card divide-y divide-border overflow-hidden">
                {day.map((p) => <WordRow key={p.word} word={p.word} missed={p.status === 'skipped'} />)}
              </ul>
            </section>
          ))}
          {/* Sticky: a week of words is several screens long. */}
          <div className="sticky bottom-4 z-10 flex gap-3">
            {words.length > 1 && (
              <MindMapButton
                words={words.map((p) => p.word)}
                isPro={isPro}
                onOpenInteractive={onMindMap}
                className="btn-3d px-4 py-3.5 shrink-0 bg-bg-card text-text-primary flex items-center justify-center gap-2"
              >
                <Icon icon="lucide:git-fork" className="text-accent-yellow" />
                <FormattedMessage id="mindmap.button" />
              </MindMapButton>
            )}
            <button type="button" onClick={onReview} className="btn-3d flex-1 min-w-0 px-3 py-3.5 bg-accent-cyan text-bg-primary flex items-center justify-center gap-2">
              <FormattedMessage id="review.start" values={{ count: sitting }} />
              <Icon icon="lucide:arrow-right" className="shrink-0" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function WordRow({ word, missed }: { word: string; missed: boolean }) {
  const intl = useIntl();
  const [data, setData] = useState(() => cachedWordData(word));
  const row = useRef<HTMLLIElement>(null);

  // Words answered on another device aren't cached here. Each is fetched as it
  // scrolls into view, so a week's worth isn't requested at once.
  useEffect(() => {
    if (data || !row.current) return;
    let live = true;
    const seen = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      seen.disconnect();
      generateWordData(word).then((d) => { if (live) setData(d); }).catch(() => { /* the row still names the word */ });
    }, { rootMargin: '200px' });
    seen.observe(row.current);
    return () => { live = false; seen.disconnect(); };
  }, [word, data]);

  const spoken = data?.headword || word;
  return (
    <li ref={row} className="flex items-center">
      <button
        type="button"
        onClick={(e) => peekWord(word, e.currentTarget)}
        className="flex-1 min-w-0 pl-4 py-3 text-left hover:bg-bg-hover transition-colors"
      >
        <span className="flex items-center gap-2 font-display font-extrabold text-text-primary">
          <span className="truncate">{spoken}</span>
          {missed && (
            <Icon
              icon="lucide:rotate-ccw"
              role="img"
              aria-label={intl.formatMessage({ id: 'review.forgot' })}
              className="shrink-0 text-sm text-accent-orange"
            />
          )}
        </span>
        <span className="block min-h-5 truncate text-sm text-text-muted">
          {data && (data.translation || data.shortDefinition?.trim() || data.definition)}
        </span>
      </button>
      <button
        type="button"
        onClick={() => { stopSpeaking(); void speakText(spoken); }}
        aria-label={`${intl.formatMessage({ id: 'review.quickHearWord' })}: ${spoken}`}
        className="w-11 h-11 mx-2 shrink-0 rounded-lg flex items-center justify-center text-text-muted hover:text-accent-cyan hover:bg-bg-tertiary transition-colors"
      >
        <Icon icon="lucide:volume-2" className="text-lg" />
      </button>
    </li>
  );
}
