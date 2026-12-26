import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { useCourse } from '../../hooks/useCourse';
import { useDailyGoal, useWordsToday } from '../../hooks/useDailyGoal';
import { localDateString } from '../../hooks/useStreak';
import { useTodaysTasks } from '../../hooks/useTodaysTasks';
import { MISTAKES_KEY, requiredTasks, taskHref, taskIcon, taskValues, type PlanTask } from '../../lib/course';
import { openInVoca } from './widgetBridge';
import { noScrollbar } from './widgetStyles';
import { tabForTask, type TabId } from './widgetTabs';

/** Where today's plan stands: the word goal plus the day's skill sessions. */
export function usePlanToday() {
  const course = useCourse((s) => s.course);
  const log = useCourse((s) => s.log);
  const goal = useDailyGoal((s) => s.goal);
  const words = useWordsToday();
  const today = localDateString();
  const tasks = useTodaysTasks();
  const ticked = new Set(log[today] ?? []);
  const wordsDone = words >= goal;
  const required = requiredTasks(tasks);
  const doneCount = (wordsDone ? 1 : 0) + required.filter((t) => ticked.has(t.key)).length;
  const total = 1 + required.length;
  return { course, goal, words, tasks, ticked, wordsDone, doneCount, total, allDone: doneCount === total };
}

/**
 * Starts a plan task from the card: in the widget tab that does it (showing
 * it even if it's hidden), or in Voca — where reaching the page is the tick,
 * the same rule as PlanTracker.
 */
export function useOpenTask(onOpenTab: (tab: TabId) => void) {
  const markDone = useCourse((s) => s.markDone);
  return (task: PlanTask) => {
    const tab = tabForTask(task.key);
    if (tab) return onOpenTab(tab.id);
    // Mistakes are ticked by practising them, not by opening the page.
    if (task.key !== MISTAKES_KEY) markDone(task.key);
    openInVoca(taskHref(task));
  };
}

/**
 * What's left of today's plan, at the top of the card: the word goal and the
 * day's skill sessions. A task one of the widget's tabs does switches to that
 * tab (showing it even if it's hidden); the rest opens in Voca, which is also
 * the tick — the same rule as PlanTracker, where reaching the page counts. Without a course it's just the
 * word goal, and a way back to picking one.
 */
export function WidgetPlan({ onOpenTab, onSetup, oneLine = false }: {
  onOpenTab: (tab: TabId) => void;
  onSetup: () => void;
  /** A short card: the chips stay on one line and scroll, rather than wrapping down over the content. */
  oneLine?: boolean;
}) {
  const intl = useIntl();
  const { course, goal, words, tasks, ticked, wordsDone, doneCount, total, allDone } = usePlanToday();
  const open = useOpenTask(onOpenTab);

  const chip = (key: string, done: boolean, icon: string, label: string, title: string, onClick: () => void, external = false) => (
    <button
      key={key}
      type="button"
      onClick={onClick}
      title={title}
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] cursor-pointer transition-colors ${
        done ? 'bg-accent-green/25 text-white/70' : 'bg-white/[0.12] text-white hover:bg-white/25'
      }`}
    >
      <Icon icon={done ? 'lucide:check' : icon} width={11} />
      <span className={done ? 'line-through decoration-white/40' : ''}>{label}</span>
      {external && !done && <Icon icon="lucide:arrow-up-right" width={10} className="text-white/55" />}
    </button>
  );

  // A short card has no room for a finished plan, nor for a header over the chips.
  if (oneLine && allDone) return null;

  return (
    <section className={oneLine ? 'flex items-center gap-1.5' : 'flex flex-col gap-1.5'}>
      {oneLine ? (
        <span className="shrink-0 text-[11px] font-semibold tabular-nums text-white/70" title={intl.formatMessage({ id: 'widget.plan.today' })}>
          {doneCount}/{total}
        </span>
      ) : (
        <div className="flex items-center gap-2 text-[11px]">
          <span className="font-semibold uppercase tracking-[0.14em] text-white/70">
            {intl.formatMessage({ id: 'widget.plan.today' })}
          </span>
          <div className="flex-1 h-1 rounded-full bg-white/15 overflow-hidden">
            <div
              className={`h-full rounded-full transition-[width] ${allDone ? 'bg-accent-green' : 'bg-white'}`}
              style={{ width: `${(doneCount / total) * 100}%` }}
            />
          </div>
          <span className="tabular-nums text-white/65">
            {allDone
              ? intl.formatMessage({ id: 'widget.plan.allDone' })
              : intl.formatMessage({ id: 'widget.plan.progress' }, { done: doneCount, total })}
          </span>
        </div>
      )}
      <div className={`flex gap-1 ${oneLine ? 'min-w-0 overflow-x-auto [&>*]:shrink-0' : 'flex-wrap'}`} style={oneLine ? noScrollbar : undefined}>
        {chip(
          'words',
          wordsDone,
          'lucide:layers',
          intl.formatMessage({ id: 'widget.plan.words' }, { words: Math.min(words, goal), goal }),
          intl.formatMessage({ id: 'widget.plan.wordsTitle' }, { goal }),
          () => onOpenTab('word'),
        )}
        {!course && chip('setup', false, 'lucide:route', intl.formatMessage({ id: 'widget.setup.pick' }), intl.formatMessage({ id: 'widget.setup.pickTitle' }), onSetup)}
        {tasks.map((t) => chip(
          t.key,
          ticked.has(t.key),
          taskIcon(t),
          intl.formatMessage({ id: `widget.plan.task.${t.key}` }, taskValues(t)),
          intl.formatMessage({ id: t.labelId }, taskValues(t)),
          () => open(t),
          !t.byResult && !tabForTask(t.key),
        ))}
      </div>
    </section>
  );
}
