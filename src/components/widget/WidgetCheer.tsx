import { useEffect } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import type { Finished } from '../../hooks/usePlanCheer';
import { requiredTasks, taskIcon, taskValues } from '../../lib/course';
import { useOpenTask, usePlanToday } from './WidgetPlan';
import type { TabId } from './widgetTabs';

/** Long enough to read and reach for "next"; a new tab shouldn't hold a banner forever. */
const SHOW_MS = 12_000;

/**
 * The widget's "well done": one row in place of the plan strip, the moment a
 * task is finished — what was done, how far through today the learner is, and
 * the next task as a chip. ✕, or doing nothing for a while, leaves them on
 * what they were doing. The app's version is course/TaskDoneCard; both are
 * told when by usePlanCheer.
 */
export function WidgetCheer({ finished, onClose, onOpenTab }: {
  finished: Finished;
  onClose: () => void;
  onOpenTab: (tab: TabId) => void;
}) {
  const intl = useIntl();
  const { goal, tasks, ticked, wordsDone, doneCount, total, allDone } = usePlanToday();
  const open = useOpenTask(onOpenTab);

  useEffect(() => {
    const t = setTimeout(onClose, SHOW_MS);
    return () => clearTimeout(t);
  }, [finished, onClose]);

  const task = finished.kind === 'task' ? tasks.find((t) => t.key === finished.key) : undefined;
  const what = task
    ? intl.formatMessage({ id: `widget.plan.task.${task.key}` }, taskValues(task))
    : intl.formatMessage({ id: 'widget.cheer.words' }, { goal });
  const next = wordsDone ? requiredTasks(tasks).find((t) => !ticked.has(t.key)) : undefined;

  return (
    <section role="status" className="flex items-center gap-2.5 animate-fade-in">
      <span className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center bg-accent-green/30">
        <Icon icon={allDone ? 'lucide:trophy' : 'lucide:party-popper'} width={17} />
      </span>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold truncate">
          {intl.formatMessage({ id: 'widget.cheer.title' }, { what })}
        </p>
        <p className="text-[11px] text-white/65 truncate">
          {allDone
            ? intl.formatMessage({ id: 'widget.cheer.allDone' })
            : intl.formatMessage({ id: 'widget.cheer.progress' }, { done: doneCount, total })}
        </p>
      </div>
      {!allDone && (
        <button
          type="button"
          onClick={() => { onClose(); if (next) open(next); else onOpenTab('word'); }}
          className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/20 hover:bg-white/30 cursor-pointer"
        >
          <Icon icon={next ? taskIcon(next) : 'lucide:layers'} width={12} />
          {next
            ? intl.formatMessage({ id: `widget.plan.task.${next.key}` }, taskValues(next))
            : intl.formatMessage({ id: 'widget.cheer.nextWords' })}
          <Icon icon="lucide:arrow-right" width={11} />
        </button>
      )}
      <button
        type="button"
        onClick={onClose}
        title={intl.formatMessage({ id: 'widget.cheer.keepGoing' })}
        aria-label={intl.formatMessage({ id: 'widget.cheer.keepGoing' })}
        className="shrink-0 p-1 rounded-full text-white/60 hover:text-white hover:bg-white/10 cursor-pointer"
      >
        <Icon icon="lucide:x" width={14} />
      </button>
    </section>
  );
}
