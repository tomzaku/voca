import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { useCourse } from '../../hooks/useCourse';
import { useDailyGoal, useWordsToday } from '../../hooks/useDailyGoal';
import { localDateString } from '../../hooks/useStreak';
import { SKILL_ICON, taskHref, tasksFor, type PlanTask } from '../../lib/course';
import { openInVoca } from './widgetBridge';

/** Plan tasks the widget can do itself, and the tab that does each. */
const WIDGET_TASK_TAB: Record<string, 'podcast'> = { podcast: 'podcast' };

/**
 * What's left of today's plan, at the top of the card: the word goal and the
 * day's skill sessions. What the widget can do (words, a podcast) switches to
 * its tab; the rest opens in Voca, which is also the tick — the same rule as
 * PlanTracker, where reaching the page counts. Without a course it's just the
 * word goal, and a way back to picking one.
 */
export function WidgetPlan({ onOpenTab, onSetup }: { onOpenTab: (tab: 'word' | 'podcast') => void; onSetup: () => void }) {
  const intl = useIntl();
  const course = useCourse((s) => s.course);
  const log = useCourse((s) => s.log);
  const markDone = useCourse((s) => s.markDone);
  const goal = useDailyGoal((s) => s.goal);
  const words = useWordsToday();

  const today = localDateString();
  const tasks = course ? tasksFor(course, goal, today) : [];
  const ticked = new Set(log[today] ?? []);
  const wordsDone = words >= goal;
  const doneCount = (wordsDone ? 1 : 0) + tasks.filter((t) => ticked.has(t.key)).length;
  const total = 1 + tasks.length;
  const allDone = doneCount === total;

  const open = (task: PlanTask) => {
    const tab = WIDGET_TASK_TAB[task.key];
    if (tab) return onOpenTab(tab);
    markDone(task.key);
    openInVoca(taskHref(task));
  };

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

  return (
    <section className="flex flex-col gap-1.5">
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
      <div className="flex flex-wrap gap-1">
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
          SKILL_ICON[t.skill],
          intl.formatMessage({ id: `widget.plan.task.${t.key}` }),
          intl.formatMessage({ id: t.labelId }),
          () => open(t),
          !WIDGET_TASK_TAB[t.key],
        ))}
      </div>
    </section>
  );
}
