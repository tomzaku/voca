import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { FILTERS, type Filter } from '../lib/progressApi';
import { BUCKET_META, BUCKET_ORDER } from '../lib/progress';

/** Icons for the two filters that aren't learning buckets. */
const VIEW_ICON: Partial<Record<Filter, string>> = {
  recent: 'lucide:clock',
  saved: 'lucide:star',
};

/**
 * History's "which words" tabs, under the header's progress bar: Recent,
 * Saved, then one per learning bucket. One is open at a time.
 *
 * The bucket tabs double as the bar's legend, so each count is on the page
 * once: the bucket's icon and colour are the key, and the open tab lifts onto
 * a card rather than changing colour, which keeps that key readable in both
 * states. One line that scrolls sideways on a phone; wraps from `sm` up.
 */
export function FilterChips({
  checked,
  counts,
  onToggle,
}: {
  checked: Set<Filter>;
  /** Word count per tab, from `useProgressQuery`'s `counts`. */
  counts: Partial<Record<Filter, number>>;
  onToggle: (id: Filter) => void;
}) {
  const intl = useIntl();
  return (
    <div
      role="tablist"
      className="-mx-4 px-4 sm:mx-0 sm:px-0 flex items-center gap-1 overflow-x-auto sm:flex-wrap [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
    >
      {FILTERS.map((f) => {
        const on = checked.has(f.id);
        const meta = BUCKET_ORDER.map((b) => BUCKET_META[b]).find((m) => m.tab === f.id);
        return (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onToggle(f.id)}
            title={meta ? intl.formatMessage({ id: meta.hintId }) : undefined}
            className={`shrink-0 flex items-center gap-1.5 h-8 px-2.5 rounded-lg border text-[13px] font-bold whitespace-nowrap transition-colors ${
              on
                ? 'bg-bg-card border-border-light text-text-primary shadow-sm'
                : 'border-transparent text-text-muted hover:text-text-primary hover:bg-bg-card/60'
            }`}
          >
            <Icon
              icon={meta ? meta.icon : VIEW_ICON[f.id] ?? 'lucide:list'}
              className={`text-sm ${meta ? meta.text : on ? 'text-accent-cyan' : ''}`}
            />
            {intl.formatMessage({ id: f.labelId })}
            <span className={`tabular-nums font-extrabold ${on ? 'text-text-secondary' : 'opacity-70'}`}>{counts[f.id] ?? 0}</span>
          </button>
        );
      })}
    </div>
  );
}
