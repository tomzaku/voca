import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { useStreak } from '../../hooks/useStreak';
import { usePlanToday } from './WidgetPlan';

/**
 * Today's plan, finished: what the card shows instead of a tab, so a new tab
 * doesn't ask for more once the day is done. One short row — the card around
 * the widget shrinks to fit it (setCompact) — with the tabs under it for
 * anyone who wants to keep going.
 */
export function WidgetPlanDone() {
  const intl = useIntl();
  const { goal, total } = usePlanToday();
  const streak = useStreak((s) => s.count);

  return (
    <div className="flex items-center gap-3">
      <span className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-accent-green/30">
        <Icon icon="lucide:check" width={22} />
      </span>
      <div className="flex-1 min-w-0">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <span className="truncate">{intl.formatMessage({ id: 'widget.done.title' })}</span>
          {streak > 1 && (
            <span className="shrink-0 inline-flex items-center gap-0.5 text-[12px] font-normal text-white/80">
              <Icon icon="lucide:flame" width={13} className="text-accent-orange" />
              {streak}
            </span>
          )}
        </p>
        <p className="text-[12px] text-white/65 truncate">
          {intl.formatMessage({ id: 'widget.done.summary' }, { words: goal, practice: total - 1 })}
        </p>
      </div>
    </div>
  );
}
