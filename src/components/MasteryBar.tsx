// Where your vocabulary stands: one stacked bar, then a row per bucket.
//
// The rest of the dashboard measures *activity* — what you did and when. This
// measures *state*, which is the thing that says whether the activity is
// working: a long streak with nothing reaching Mastered is worth knowing about.
//
// Classification is `wordBucket()` from lib/progress, the same function the
// Learn-page rotation and CollectionStats use, so the numbers here always agree
// with what the app actually serves you.
//
// The counts are the server's (useProgressCounts), so they cover every word on
// the account rather than the ones this device happens to hold — the same
// numbers History's filter chips show. A bucket's words are fetched only when
// someone opens it.

import { useState } from 'react';
import { Icon } from '@iconify/react';
import { Link } from 'react-router-dom';
import { FormattedMessage, useIntl } from 'react-intl';
import { useBucketPeers, useProgressCounts } from '../hooks/useProgressQuery';
import { BUCKET_META, BUCKET_ORDER, type WordBucket } from '../lib/progress';

type Bucket = Exclude<WordBucket, 'dismissed'>;

/** How many of a bucket's words the panel lists before deferring to History. */
const PANEL_LIMIT = 60;

/**
 * The four in-rotation buckets in progression order — never answered,
 * struggling, in rotation, done — so the bar reads left-to-right as forward
 * movement. Names and colours come from BUCKET_META, so one bucket means one
 * word and one colour everywhere in the app.
 */
const BUCKETS = BUCKET_ORDER.filter((b): b is Bucket => b !== 'dismissed').map((id) => ({
  id,
  ...BUCKET_META[id],
}));

export function MasteryBar() {
  const intl = useIntl();
  // Which bucket's words are open. Null = just the bar, as before.
  const [open, setOpen] = useState<Bucket | null>(null);
  const { counts: byTab } = useProgressCounts();

  const counts = Object.fromEntries(
    BUCKETS.map((b) => [b.id, byTab[b.tab]]),
  ) as Record<Bucket, number>;
  // Skipped-for-good words are out of rotation entirely. Counting them here
  // would pad the denominator with words you've opted out of and make the
  // mastered share look worse than it is.
  const dismissed = byTab.skipped;
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  const openBucket = open ? BUCKETS.find((b) => b.id === open) : null;
  // Most recently seen first: a list of struggling words is something you act
  // on, and what you touched last is what you're most likely to recognise.
  // No word is being excluded here — this is the whole bucket.
  const panel = useBucketPeers(openBucket?.tab ?? 'not-started', '', PANEL_LIMIT, open !== null);

  if (total === 0) return null;

  return (
    <section className="rounded-2xl border-[3px] border-border bg-bg-card p-5">
      <div className="flex items-baseline justify-between gap-3 mb-3">
        <h2 className="flex items-center gap-2 text-base font-display font-extrabold text-text-primary">
          <Icon icon="lucide:chart-pie" className="text-accent-purple" />
          <FormattedMessage id="bucket.yourVocabulary" />
        </h2>
        <span className="text-xs text-text-secondary tabular-nums shrink-0">
          <FormattedMessage id="bucket.wordCount" values={{ count: total }} />
        </span>
      </div>

      {/* Segments separated by a hairline of the surface colour so adjacent
          fills stay distinguishable without borders. */}
      <div className="flex h-3 rounded-full overflow-hidden bg-bg-tertiary mb-3">
        {BUCKETS.map((b, i) => (
          <span
            key={b.id}
            className="flex h-full"
            style={{ width: `${(counts[b.id] / total) * 100}%` }}
            title={`${intl.formatMessage({ id: b.labelId })}: ${counts[b.id]}`}
          >
            {i > 0 && <span className="w-0.5 h-full shrink-0" />}
            <span
              className={`flex-1 h-full ${b.bar} ${open && open !== b.id ? 'opacity-30' : ''} transition-opacity`}
            />
          </span>
        ))}
      </div>

      {/* Labels and counts carry the data; colour only reinforces — so the
          panel still reads without colour vision. Each row opens its words:
          "12 struggling" is only useful if you can see WHICH twelve. The
          struggling row also offers the way to do something about them. */}
      <div className="flex flex-col divide-y divide-border/60">
        {BUCKETS.map((b) => (
          <div key={b.id} className="flex items-center gap-2">
            <button
              onClick={() => setOpen((cur) => (cur === b.id ? null : b.id))}
              disabled={counts[b.id] === 0}
              aria-expanded={open === b.id}
              title={intl.formatMessage({ id: b.hintId })}
              className={`flex-1 min-w-0 flex items-center gap-2.5 py-2.5 px-1 rounded-lg text-left transition-colors cursor-pointer disabled:cursor-default disabled:opacity-50 ${
                open === b.id ? 'bg-bg-tertiary' : 'hover:bg-bg-hover'
              }`}
            >
              <Icon icon={b.icon} className={`${b.text} text-base shrink-0`} />
              <span className="flex-1 min-w-0 text-sm font-bold text-text-primary truncate"><FormattedMessage id={b.labelId} /></span>
              <span className={`font-display font-extrabold tabular-nums ${b.text}`}>{counts[b.id]}</span>
              <Icon icon="lucide:chevron-down" className={`text-text-muted shrink-0 transition-transform ${open === b.id ? '' : '-rotate-90'}`} />
            </button>
            {b.id === 'difficult' && counts[b.id] > 0 && (
              <Link
                to={`/history?tab=${b.tab}`}
                className="btn-3d shrink-0 px-2.5 py-1 rounded-lg bg-accent-red text-white text-[11px] font-bold"
              >
                <FormattedMessage id="bucket.review" />
              </Link>
            )}
          </div>
        ))}
      </div>

      {openBucket && (
        <div className="mt-4 pt-4 border-t border-border">
          <div className="flex items-baseline justify-between gap-3 mb-2">
            <p className={`text-xs font-bold ${openBucket.text}`}>
              <FormattedMessage id={openBucket.labelId} />
              <span className="ml-2 font-normal text-text-muted"><FormattedMessage id={openBucket.hintId} /></span>
            </p>
            <button
              onClick={() => setOpen(null)}
              className="text-[11px] font-bold text-text-muted hover:text-text-primary shrink-0 cursor-pointer"
            >
              <FormattedMessage id="bucket.hide" />
            </button>
          </div>
          {/* Capped height rather than a "show more": a long list is fine to
              scroll, and paging it would hide exactly the words someone opened
              this to find. */}
          <div className="flex flex-wrap gap-1.5 max-h-52 overflow-y-auto">
            {panel.words.map((word) => (
              <Link
                key={word}
                to={`/?word=${encodeURIComponent(word)}`}
                className="px-2.5 py-1 rounded-full text-xs bg-bg-tertiary text-text-secondary hover:text-text-primary border border-border"
              >
                {word}
              </Link>
            ))}
          </div>
          {/* Past the cap the list stops being something you scan — History
              filters, sorts and quizzes the same bucket. */}
          {panel.total > panel.words.length && (
            <Link
              to={`/history?tab=${openBucket.tab}`}
              className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-text-muted hover:text-accent-cyan"
            >
              <FormattedMessage id="bucket.seeAllInHistory" values={{ count: panel.total }} />
              <Icon icon="lucide:arrow-right" className="text-xs" />
            </Link>
          )}
        </div>
      )}

      {dismissed > 0 && (
        <p className="text-[11px] text-text-muted/70 mt-3">
          <FormattedMessage id="bucket.dismissedNote" values={{ count: dismissed }} />
        </p>
      )}
    </section>
  );
}
