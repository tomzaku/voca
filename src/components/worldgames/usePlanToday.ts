import { useCourse } from '../../hooks/useCourse';
import { useDailyGoal, useWordsToday } from '../../hooks/useDailyGoal';
import { localDateString } from '../../hooks/useStreak';
import { tasksFor, type PlanTask } from '../../lib/course';
import { PLAN_ACTIVITY, WORDS_ACTIVITY, WORDS_KEY } from './planTasks';

// Today's learning plan as the world reads it — the app's own course and
// ticks, each line with the activity that plays it (./planTasks.ts).

export interface PlanItem {
  /** A task key, or WORDS_KEY for the day's words. */
  key: string;
  /** The activity that plays it. */
  activity: string;
  done: boolean;
  /** Absent for the day's words. */
  task?: PlanTask;
}

/** Today's plan as the world lists it: the day's words, then its tasks. */
export function usePlanToday() {
  const course = useCourse((s) => s.course);
  const log = useCourse((s) => s.log);
  const goal = useDailyGoal((s) => s.goal);
  const words = useWordsToday();
  const today = localDateString();
  const done = new Set(log[today] ?? []);
  const items: PlanItem[] = course
    ? [
      { key: WORDS_KEY, activity: WORDS_ACTIVITY, done: words >= goal },
      ...tasksFor(course, goal, today)
        .filter((t) => PLAN_ACTIVITY[t.key])
        .map((t) => ({ key: t.key, activity: PLAN_ACTIVITY[t.key], done: done.has(t.key), task: t })),
    ]
    : [];
  return { hasCourse: !!course, items, left: items.filter((i) => !i.done).length, words: Math.min(words, goal), goal };
}

export type PlanToday = ReturnType<typeof usePlanToday>;
