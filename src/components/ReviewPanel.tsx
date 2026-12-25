import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl, type IntlShape } from 'react-intl';
import type { WordProgress } from '../types';
import { useVocabularyStore } from '../hooks/useVocabulary';
import { dueWords as listDueWords } from '../lib/spacedRepetition';
import { whyLine } from '../lib/progress';
import { MIN_QUIZ_WORDS } from '../lib/quizConfig';

const DAY = 86_400_000;

/** Relative "when is this due" label for a word in the popup. */
function dueLabel(p: WordProgress, intl: IntlShape): string {
  if (!p.dueAt) return '';
  const diff = new Date(p.dueAt).getTime() - Date.now();
  if (diff <= 0) return intl.formatMessage({ id: 'review.dueNow' });
  // numeric: 'auto' gives "today" / "tomorrow" for 0 / 1.
  return intl.formatRelativeTime(Math.round(diff / DAY), 'day', { numeric: 'auto', style: 'narrow' });
}

/**
 * The spaced-repetition card: how many words are due now, the two ways to
 * work through them, and what the next six days hold.
 *
 * The due count is said once, as the headline — the buttons under it don't
 * repeat it. The forecast leaves today out for the same reason, and because a
 * backlog of hundreds beside days of one or two flattens every other bar; it
 * is scaled to the days ahead only. Learning / Mastered totals aren't here:
 * the header's bar and filters already carry them.
 *
 * The headline and each bar open the list of words behind them. `onQuiz`
 * turns a due list into a test — only an answer proves you still know a word,
 * and the quiz's answers feed straight back into this schedule.
 */
export function ReviewPanel({ onQuiz }: { onQuiz?: (words: string[]) => void }) {
  const intl = useIntl();
  const progress = useVocabularyStore((s) => s.progress);
  // What the popup is currently showing (null = closed).
  const [popup, setPopup] = useState<{ title: string; words: WordProgress[] } | null>(null);

  // Dismissed words (skipped for good) are out of rotation — not part of the schedule.
  const entries = Object.values(progress).filter((p) => p.status !== 'dismissed');
  const learning = entries.filter((p) => p.dueAt && !p.mastered);
  const now = Date.now();
  const dueWords = listDueWords(progress, now);
  const due = dueWords.length;

  const empty = learning.length === 0 && !entries.some((p) => p.mastered);

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  // Words bucketed by the day they're due — index 0 = today (incl. overdue),
  // 1..6 = the next six days. Keeping the words (not just counts) lets each bar
  // open the list behind it.
  const buckets: WordProgress[][] = Array.from({ length: 7 }, () => []);
  for (const p of learning) {
    const offset = Math.max(0, Math.floor((new Date(p.dueAt!).getTime() - startOfToday.getTime()) / DAY));
    if (offset < 7) buckets[offset].push(p);
  }
  // Scheduled for today but not due yet — the headline counts "now", so these
  // would otherwise appear nowhere until their hour comes.
  const laterToday = buckets[0].filter((p) => new Date(p.dueAt!).getTime() > now).length;
  const upcoming = buckets.slice(1);
  const maxUpcoming = Math.max(1, ...upcoming.map((b) => b.length));
  const thisWeek = upcoming.reduce((a, b) => a + b.length, 0);

  const weekday = (offset: number) =>
    intl.formatDate(new Date(startOfToday.getTime() + offset * DAY), { weekday: 'short' });

  // A list is quizzable only if the host page can run one and it has enough
  // words to build a round from.
  const quizFor = (words: WordProgress[]) =>
    onQuiz && words.length >= MIN_QUIZ_WORDS ? () => onQuiz(words.map((p) => p.word)) : undefined;
  const quizDue = quizFor(dueWords);

  return (
    <section className="mb-8 rounded-2xl border-2 border-border bg-bg-card overflow-hidden">
      <div className="p-5">
        <h2 className="text-xs font-bold text-text-muted uppercase tracking-wider"><FormattedMessage id="review.panelTitle" /></h2>

        {empty ? (
          <p className="mt-3 text-sm text-text-muted leading-relaxed">
            <FormattedMessage
              id="review.emptySchedule"
              values={{ link: (c) => <Link to="/" className="text-accent-cyan hover:underline font-bold">{c}</Link> }}
            />
          </p>
        ) : due > 0 ? (
          <>
            <button
              type="button"
              onClick={() => setPopup({ title: intl.formatMessage({ id: 'review.statDueNow' }), words: dueWords })}
              className="group mt-2 flex items-baseline gap-2 text-left"
            >
              <span className="font-display font-extrabold text-5xl leading-none tabular-nums text-accent-orange">{due}</span>
              <span className="text-sm font-bold text-text-secondary group-hover:underline">
                <FormattedMessage id="review.dueNowCount" values={{ count: due }} />
              </span>
            </button>
            {laterToday > 0 && (
              <p className="mt-1.5 text-xs text-text-muted"><FormattedMessage id="review.laterToday" values={{ count: laterToday }} /></p>
            )}

            <div className="mt-4 flex gap-2">
              <Link
                to="/review"
                className="flex-1 h-11 rounded-xl bg-accent-orange text-bg-primary text-sm font-display font-extrabold flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity"
              >
                <FormattedMessage id="review.reviewNow" />
                <Icon icon="lucide:arrow-right" className="text-base" />
              </Link>
              {quizDue && (
                <button
                  type="button"
                  onClick={quizDue}
                  title={intl.formatMessage({ id: 'review.quizDueTitle' })}
                  className="h-11 px-4 rounded-xl border-2 border-border text-sm font-display font-extrabold text-text-secondary flex items-center justify-center gap-1.5 hover:border-border-light hover:text-text-primary transition-colors"
                >
                  <Icon icon="lucide:file-question" className="text-base" />
                  <FormattedMessage id="review.quiz" />
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="mt-3 flex items-center gap-3">
            <span className="w-10 h-10 shrink-0 rounded-xl flex items-center justify-center bg-accent-green/10 text-accent-green">
              <Icon icon="lucide:check" className="text-xl" />
            </span>
            <div className="min-w-0">
              <div className="font-display font-extrabold text-text-primary"><FormattedMessage id="review.caughtUp" /></div>
              <div className="text-xs text-text-muted">
                {laterToday > 0
                  ? <FormattedMessage id="review.laterToday" values={{ count: laterToday }} />
                  : <FormattedMessage id="review.caughtUpHint" />}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* The next six days — tap a bar for that day's words. */}
      {thisWeek > 0 && (
        <div className="px-5 pt-4 pb-4 border-t border-border">
          <div className="flex items-baseline justify-between gap-2 mb-3">
            <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider"><FormattedMessage id="review.comingUp" /></h3>
            <span className="text-xs text-text-muted"><FormattedMessage id="review.comingUpCount" values={{ count: thisWeek }} /></span>
          </div>
          <div className="flex items-end gap-1.5">
            {upcoming.map((b, i) => {
              const n = b.length;
              const day = weekday(i + 1);
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setPopup({ title: intl.formatMessage({ id: 'review.dueOn' }, { day }), words: b })}
                  disabled={n === 0}
                  title={n
                    ? intl.formatMessage({ id: 'review.barTitleOn' }, { count: n, day })
                    : intl.formatMessage({ id: 'review.nothingScheduled' })}
                  className={`group flex-1 flex flex-col items-center gap-1 ${n ? 'cursor-pointer' : 'cursor-default'}`}
                >
                  <span className={`text-[11px] font-bold leading-none tabular-nums ${n ? 'text-text-secondary' : 'text-transparent'}`}>{n}</span>
                  <span className="w-full h-12 flex items-end">
                    <span
                      className={`w-full rounded-md transition-colors ${n ? 'bg-accent-cyan/50 group-hover:bg-accent-cyan' : 'bg-bg-tertiary'}`}
                      style={{ height: n ? `${Math.max(12, (n / maxUpcoming) * 100)}%` : 3 }}
                    />
                  </span>
                  <span className="text-[10px] font-bold text-text-muted">{day}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {popup && (
        <WordPopup
          title={popup.title}
          words={popup.words}
          onQuiz={quizFor(popup.words)}
          onClose={() => setPopup(null)}
        />
      )}
    </section>
  );
}

/** Modal listing the words behind the headline or a bar. Leads with a
 *  plain-language explanation of *why* these words are here, then each row
 *  shows the word, its personal review history (the reason it resurfaced), and
 *  its next-due timing — and links to open the word. */
function WordPopup({ title, words, onQuiz, onClose }: {
  title: string; words: WordProgress[]; onQuiz?: () => void; onClose: () => void;
}) {
  const intl = useIntl();
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm max-h-[75vh] flex flex-col rounded-2xl border border-border bg-bg-card shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 px-4 py-3 border-b border-border">
          <div className="min-w-0">
            <h3 className="text-sm font-display font-extrabold text-text-primary">
              {title}
              <span className="ml-2 text-[11px] font-bold text-text-muted">{words.length}</span>
            </h3>
            {/* Why are these words here? */}
            <p className="mt-1 text-[11px] text-text-muted leading-relaxed"><FormattedMessage id="review.explainDue" /></p>
          </div>
          <button
            onClick={onClose}
            className="shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-bg-tertiary transition-colors"
            aria-label={intl.formatMessage({ id: 'review.close' })}
          >
            <Icon icon="lucide:x" className="text-base" />
          </button>
        </div>

        <div className="min-h-0 overflow-y-auto divide-y divide-border">
          {words.map((p) => (
            <Link
              key={p.word}
              to={`/?word=${encodeURIComponent(p.word)}`}
              onClick={onClose}
              className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-bg-tertiary transition-colors"
            >
              <div className="min-w-0">
                <div className="font-display font-bold text-text-primary truncate hover:text-accent-cyan">{p.word}</div>
                {/* The personal "why": how often / how recently it was reviewed. */}
                <div className="text-[10px] text-text-muted">{whyLine(p)}</div>
              </div>
              <span className="shrink-0 text-[11px] font-medium text-text-muted whitespace-nowrap">{dueLabel(p, intl)}</span>
            </Link>
          ))}
        </div>

        {/* Quiz the whole list rather than opening the words one at a time. */}
        {onQuiz && (
          <div className="shrink-0 px-4 py-3 border-t border-border">
            <button
              type="button"
              onClick={() => { onClose(); onQuiz(); }}
              className="w-full py-2.5 rounded-xl bg-accent-cyan text-bg-primary text-sm font-display font-extrabold flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity"
            >
              <Icon icon="lucide:file-question" className="text-base" />
              <FormattedMessage id="review.quizThese" values={{ count: words.length }} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
