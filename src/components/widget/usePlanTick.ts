import { useCourse } from '../../hooks/useCourse';
import { useDailyGoal } from '../../hooks/useDailyGoal';
import { localDateString } from '../../hooks/useStreak';
import { tasksFor } from '../../lib/course';

/**
 * Ticks plan task `key` — when it's on today's plan, as PlanTracker only
 * ticks what's scheduled. For the widget's tabs, which do a session in place.
 */
export function usePlanTick(key: string): () => void {
  const course = useCourse((s) => s.course);
  const markDone = useCourse((s) => s.markDone);
  const goal = useDailyGoal((s) => s.goal);
  return () => {
    if (course && tasksFor(course, goal, localDateString()).some((t) => t.key === key)) markDone(key);
  };
}
