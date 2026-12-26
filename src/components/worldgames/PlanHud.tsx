import { useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { taskValues } from '../../lib/course';
import { PixelButton, PixelIcon } from './pixel';
import { Mark } from './SkillMenu';
import { findActivity } from './registry';
import type { PlanToday } from './usePlanToday';

// Today's learning plan, in the world: a button on the status bar counting
// what's left, and the list it opens. Each line names the place its task is
// done; picking one walks there and opens it. The plan is the app's own —
// same course, same ticks — so a task done here is done there.

/** On the status bar: the plan, with how many of today's lines are left.
 *  On arrival a speech bubble under it says what's still to do today — a
 *  nudge, not a gate: it goes once the plan is opened or waved off, and on
 *  its own the moment the last line is ticked. */
export function PlanButton({ plan, open, onToggle }: { plan: PlanToday; open: boolean; onToggle: () => void }) {
  const intl = useIntl();
  const title = intl.formatMessage({ id: 'world.planTitle' });
  // Per page load: a refresh greets you again while there's still work left.
  const [waved, setWaved] = useState(false);
  const nudge = plan.hasCourse && plan.left > 0 && !open && !waved;
  const toggle = () => { setWaved(true); onToggle(); };
  return (
    <span className="relative inline-flex">
      <button onClick={toggle} data-on={open} title={title} aria-label={title} aria-expanded={open} className="px-round">
        <PixelIcon name="scroll" size={2} />
        {plan.left > 0 && <span className="px-dot">{plan.left}</span>}
      </button>
      {nudge && (
        <span role="status" className="px-nudge absolute top-[calc(100%+10px)] right-0 z-20 flex items-start gap-1">
          <button onClick={toggle} className="text-left text-[13px] font-bold leading-snug">
            {intl.formatMessage({ id: 'world.planNudge' }, { n: plan.left })}
          </button>
          <button onClick={() => setWaved(true)} aria-label={intl.formatMessage({ id: 'world.planNudgeClose' })} className="shrink-0 -mr-1 -mt-0.5 px-1 text-[15px] leading-none opacity-60 hover:opacity-100">
            ×
          </button>
        </span>
      )}
    </span>
  );
}

/** The list: tap a line to go to its place and start. `onEdit` opens the plan's
 *  own window (WorldPlan), to pick a plan or change the one you have. */
export function PlanPanel({ plan, onGo, onEdit }: { plan: PlanToday; onGo: (activityId: string) => void; onEdit: () => void }) {
  const intl = useIntl();
  return (
    // Above the status bar (z-30), whose buttons wrap onto more rows on a phone.
    <div className="px absolute top-[calc(3.5rem+var(--sat))] right-[calc(0.5rem+var(--sar))] z-[35] w-[min(86%,300px)] max-h-[calc(100%-4.5rem-var(--sat)-var(--sab))] px-notch px-frame flex flex-col px-in-down">
      <div className="flex items-center justify-between px-3.5 pt-3 pb-2">
        <span className="px-title text-[var(--px-gold)]"><FormattedMessage id="world.planTitle" /></span>
        {plan.hasCourse && <span className="px-num text-[13px] text-[var(--px-muted)]">{plan.required.length - plan.left}/{plan.required.length}</span>}
      </div>
      <div className="flex-1 overflow-y-auto px-2.5 pb-3 space-y-1">
        {!plan.hasCourse && (
          <button onClick={onEdit} className="px-pick px-notch block w-full text-left px-2.5 py-2">
            <span className="block text-[14px] text-[var(--px-muted)]"><FormattedMessage id="plan.bar.noPlan" /></span>
            <span className="block text-[14px] font-bold text-[var(--px-gold)]"><FormattedMessage id="plan.bar.pickPlan" /></span>
          </button>
        )}
        {plan.hasCourse && plan.left === 0 && (
          <p className="px-2.5 py-1 text-[13px] text-[var(--px-jade)]"><FormattedMessage id="plan.bar.allDone" /></p>
        )}
        {plan.items.map((item) => {
          const activity = findActivity(item.activity)?.activity;
          if (!activity) return null;
          return (
            <button key={item.key} onClick={() => onGo(item.activity)} className="px-pick px-notch w-full flex items-center gap-2.5 px-2.5 py-2 text-left">
              <span className={`w-5 flex justify-center shrink-0 ${item.done ? 'text-[var(--px-jade)]' : 'text-[var(--px-gold)]'}`}>
                {item.done ? <PixelIcon name="check" size={2} /> : <Mark a={activity} size={2} />}
              </span>
              <span className="flex-1 min-w-0">
                <span className={`block text-[14px] font-bold leading-snug ${item.done ? 'text-[var(--px-muted)]' : ''}`}>
                  {item.task
                    ? intl.formatMessage({ id: item.task.labelId }, taskValues(item.task))
                    : intl.formatMessage({ id: 'world.planWords' }, { n: plan.words, goal: plan.goal })}
                </span>
                <span className="block truncate text-[12px] text-[var(--px-muted)]">{activity.place}</span>
              </span>
              {!item.done && item.task?.optional && <span className="shrink-0 text-[12px] text-[var(--px-muted)]"><FormattedMessage id="plan.extra" /></span>}
              {!item.done && <PixelIcon name="play" size={1} className="text-[var(--px-gold)] shrink-0" />}
            </button>
          );
        })}
      </div>
      {plan.hasCourse && (
        <div className="shrink-0 px-2.5 pb-3">
          <PixelButton tone="paper" size="sm" block onClick={onEdit}>
            <PixelIcon name="pencil" size={2} /> <FormattedMessage id="world.planChange" />
          </PixelButton>
        </div>
      )}
    </div>
  );
}
