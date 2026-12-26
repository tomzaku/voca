import { todaysTasks, type PlanTask } from '../lib/course';
import { useCourse } from './useCourse';
import { useDailyGoal } from './useDailyGoal';
import { useMistakes } from './useMistakes';
import { localDateString } from './useStreak';

/** What today's plan asks for besides the words, wherever it's shown. Empty without a course. */
export function useTodaysTasks(): PlanTask[] {
  const course = useCourse((s) => s.course);
  const log = useCourse((s) => s.log);
  const goal = useDailyGoal((s) => s.goal);
  const { waiting } = useMistakes();
  const today = localDateString();
  return course ? todaysTasks(course, goal, today, waiting.length > 0, log[today] ?? []) : [];
}
