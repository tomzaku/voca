import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { useStreak } from '../../hooks/useStreak';
import { usePlanToday } from './WidgetPlan';

/**
 * Today's plan, finished: what the card shows instead of a tab, so a new tab
 * doesn't ask for more once the day is done. The tabs stay under it for
 * anyone who wants to keep going.
 */
export function WidgetPlanDone() {
  const intl = useIntl();
  const { goal, total } = usePlanToday();
  const streak = useStreak((s) => s.count);

  return (
    <div className="h-full flex flex-col items-center justify-center gap-2 text-center">
      <span className="w-12 h-12 rounded-full flex items-center justify-center bg-accent-green/30">
        <Icon icon="lucide:check" width={26} />
      </span>
      <p className="text-base font-semibold">{intl.formatMessage({ id: 'widget.done.title' })}</p>
      <p className="text-[13px] text-white/70">
        {intl.formatMessage({ id: 'widget.done.summary' }, { words: goal, practice: total - 1 })}
      </p>
      {streak > 1 && (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/10 text-[12px]">
          <Icon icon="lucide:flame" width={13} className="text-accent-orange" />
          {intl.formatMessage({ id: 'widget.done.streak' }, { days: streak })}
        </span>
      )}
      <p className="mt-2 text-[12px] text-white/55">{intl.formatMessage({ id: 'widget.done.more' })}</p>
    </div>
  );
}
