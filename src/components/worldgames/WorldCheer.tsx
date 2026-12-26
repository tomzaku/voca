import { useEffect, useRef } from 'react';
import { FormattedMessage } from 'react-intl';
import type { Finished } from '../../hooks/usePlanCheer';
import { taskValues } from '../../lib/course';
import { HudClose, PixelButton, PixelIcon } from './pixel';
import { findActivity } from './registry';
import type { PlanToday } from './usePlanToday';
import { WORDS_KEY } from './planTasks';

// "Well done — 1 of 3 done today", in the world: a plan task was just
// finished. The app's card is course/TaskDoneCard; this one's next task opens
// at its place in Huế, and "See your plan" is today's list on the status bar,
// so finishing something never takes you out of the game.

export function WorldCheer({ finished, plan, onClose, onGo, onSeePlan }: {
  finished: Finished;
  plan: PlanToday;
  onClose: () => void;
  onGo: (activityId: string) => void;
  onSeePlan: () => void;
}) {
  const total = plan.required.length;
  const done = total - plan.left;
  const next = plan.required.find((i) => !i.done);
  const nextPlace = next && findActivity(next.activity)?.activity.place;
  const task = finished.kind === 'task' ? plan.items.find((i) => i.key === finished.key)?.task : undefined;

  // The card can land mid-round, so it takes the focus itself rather than a
  // button — an Enter meant for the round mustn't start the next task — and
  // keeps keys from the game underneath, then hands the focus back.
  const box = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; });
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    box.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      e.stopPropagation();
      if (e.key === 'Escape') { e.preventDefault(); closeRef.current(); }
    };
    window.addEventListener('keydown', onKey, true);
    return () => { window.removeEventListener('keydown', onKey, true); before?.focus?.(); };
  }, []);

  return (
    <div className="px fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        ref={box}
        role="dialog"
        aria-modal="true"
        aria-labelledby="world-cheer-title"
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className="relative px-notch px-frame px-in-up w-[min(100%,380px)] p-5 text-center focus:outline-none"
      >
        <HudClose onClick={onClose} />
        <PixelIcon name={next ? 'check' : 'star'} size={5} className={`px-pop inline-block ${next ? 'text-[var(--px-jade)]' : 'text-[var(--px-gold)]'}`} />
        <h2 id="world-cheer-title" className="px-title !text-[22px] mt-3 text-[var(--px-gold)]">
          <FormattedMessage id={`plan.done.cheer${(done + total) % 3}`} />
        </h2>
        <p className="mt-1.5 text-[14px] leading-snug text-[var(--px-muted)]">
          {finished.kind === 'words'
            ? <FormattedMessage id="plan.done.words" values={{ goal: finished.goal }} />
            : task && <FormattedMessage id="plan.done.task" values={{ task: <b className="text-[var(--px-text)]"><FormattedMessage id={task.labelId} values={taskValues(task)} /></b> }} />}
        </p>
        <p className={`mt-4 text-[14px] font-bold leading-snug ${next ? '' : 'text-[var(--px-jade)]'}`}>
          {next ? <FormattedMessage id="plan.done.progress" values={{ done, total }} /> : <FormattedMessage id="plan.done.all" />}
        </p>
        <div className="mt-2.5 flex gap-1.5" aria-hidden>
          {plan.required.map((item, i) => (
            <span key={item.key} className={`h-2 flex-1 rounded-full ${i < done ? 'bg-[var(--px-jade)]' : 'bg-white/15'}`} />
          ))}
        </div>
        <div className="mt-5 space-y-2">
          {next && (
            <PixelButton tone="gold" block onClick={() => onGo(next.activity)}>
              <span className="min-w-0">
                <span className="block">
                  {next.key === WORDS_KEY || !next.task
                    ? <FormattedMessage id="plan.words" values={{ n: plan.goal }} />
                    : <FormattedMessage id={next.task.labelId} values={taskValues(next.task)} />}
                </span>
                {nextPlace && <span className="block mt-0.5 text-[12px] font-medium opacity-75">{nextPlace}</span>}
              </span>
              <PixelIcon name="play" size={2} className="shrink-0" />
            </PixelButton>
          )}
          <PixelButton tone={next ? 'paper' : 'gold'} block onClick={onClose}><FormattedMessage id="common.close" /></PixelButton>
          <PixelButton tone="paper" size="sm" block onClick={onSeePlan}><FormattedMessage id="plan.done.seePlan" /></PixelButton>
        </div>
      </div>
    </div>
  );
}
