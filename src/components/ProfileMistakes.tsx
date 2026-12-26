import { Icon } from '@iconify/react';
import { FormattedMessage } from 'react-intl';
import { Link } from 'react-router-dom';
import { useMistakes } from '../hooks/useMistakes';
import { LEARNED, MISTAKE_KINDS } from '../lib/mistakes';
import { MISTAKES_PATH, MISTAKES_PRACTICE_PATH } from '../lib/speakingRoutes';

/** What the learner gets wrong, by kind, and how much of it is learned. Nothing until there are some. */
export function ProfileMistakes() {
  const { kept, due } = useMistakes();
  if (!kept.length) return null;
  const learned = kept.filter((m) => m.step >= LEARNED).length;
  const kinds = MISTAKE_KINDS.map((kind) => ({ kind, n: kept.filter((m) => m.kind === kind).length }))
    .filter((k) => k.n).sort((a, b) => b.n - a.n);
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
