import { Icon } from '@iconify/react';
import { FormattedMessage } from 'react-intl';
import { Link } from 'react-router-dom';
import { useMistakes } from '../hooks/useMistakes';
import { useLocale } from '../i18n/locale';
import { lessonTitle } from '../lib/lessonTitles';
import { LEARNED, MISTAKE_KINDS, mistakeLessons } from '../lib/mistakes';
import { MISTAKES_PATH, MISTAKES_PRACTICE_PATH } from '../lib/speakingRoutes';

/** The few to work on first, not every lesson there's a mistake in. */
const TOP_LESSONS = 3;

/** What the learner gets wrong, by kind, the lessons most of it comes from, and how much of it is learned. Nothing until there are some. */
export function ProfileMistakes() {
  const { kept, due } = useMistakes();
  const locale = useLocale((s) => s.locale);
  if (!kept.length) return null;
  const learned = kept.filter((m) => m.step >= LEARNED).length;
  const kinds = MISTAKE_KINDS.map((kind) => ({ kind, n: kept.filter((m) => m.kind === kind).length }))
    .filter((k) => k.n).sort((a, b) => b.n - a.n);
  const lessons = mistakeLessons(kept).slice(0, TOP_LESSONS);
  return (
    <section className="rounded-xl border border-border bg-bg-card p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-display font-bold text-text-primary">
          <Icon icon="lucide:list-checks" className="text-accent-cyan" />
          <FormattedMessage id="speaking.mistakesTitle" />
          <span className="text-text-muted font-normal">({kept.length})</span>
        </h2>
        <Link to={MISTAKES_PATH} className="text-xs font-bold text-accent-cyan hover:underline"><FormattedMessage id="speaking.mistakesAll" /></Link>
      </div>
      <ul className="flex flex-col gap-1">
        {kinds.map(({ kind, n }) => (
          <li key={kind}>
            <Link to={`${MISTAKES_PATH}?kind=${kind}`} className="flex items-center gap-3 py-1 text-xs font-semibold text-text-secondary hover:text-text-primary transition-colors">
              <span className="w-20 shrink-0"><FormattedMessage id="speaking.mistakesKind" values={{ kind }} /></span>
              <span className="flex-1 h-2 rounded-full bg-bg-tertiary overflow-hidden">
                <span className="block h-full rounded-full bg-accent-orange" style={{ width: `${(n / kept.length) * 100}%` }} />
              </span>
              <span className="w-6 text-right tabular-nums">{n}</span>
            </Link>
          </li>
        ))}
      </ul>
      {lessons.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {lessons.map(({ lesson, n }) => (
            <Link key={lesson} to={`/grammar?lesson=${lesson}`} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-accent-cyan/10 text-accent-cyan hover:bg-accent-cyan/20 transition-colors">
              <Icon icon="lucide:spell-check" width={13} /> {lessonTitle(lesson, locale)}
              {n > 1 && <span className="tabular-nums opacity-70">×{n}</span>}
            </Link>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-accent-green">
          <Icon icon="lucide:circle-check" width={14} /> <FormattedMessage id="speaking.mistakesLearned" /> {learned}/{kept.length}
        </span>
        {due.length > 0 && (
          <Link to={MISTAKES_PRACTICE_PATH} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-accent-orange/10 text-accent-orange hover:bg-accent-orange/20 transition-colors">
            <FormattedMessage id="speaking.mistakesDue" values={{ count: due.length }} /> <Icon icon="lucide:arrow-right" width={13} />
          </Link>
        )}
      </div>
    </section>
  );
}
