import { useLocale } from '../i18n/locale';
import { todaysTasks, type PlanTask } from '../lib/course';
import { lessonTitle } from '../lib/lessonTitles';
import { weakLesson } from '../lib/mistakes';
import { useCourse } from './useCourse';
import { useDailyGoal } from './useDailyGoal';
import { useGrammarProgress } from './useGrammarProgress';
import { useMistakes } from './useMistakes';
import { localDateString } from './useStreak';

/** The grammar lesson the learner's own mistakes ask for, or undefined when they don't. */
export function useWeakLesson(): string | undefined {
  const { kept } = useMistakes();
  const records = useGrammarProgress((s) => s.records);
  return weakLesson(kept, (id) => {
    const passed = Date.parse(records[id]?.completedAt ?? '');
    return Number.isFinite(passed) ? passed : null;
  });
}

/** What today's plan asks for besides the words, wherever it's shown. Empty without a course. */
export function useTodaysTasks(): PlanTask[] {
  const course = useCourse((s) => s.course);
  const log = useCourse((s) => s.log);
  const goal = useDailyGoal((s) => s.goal);
  const locale = useLocale((s) => s.locale);
  const { waiting } = useMistakes();
  const id = useWeakLesson();
  const title = id && lessonTitle(id, locale);
  const today = localDateString();
  return course ? todaysTasks(course, goal, today, waiting.length > 0, log[today] ?? [], id && title ? { id, title } : undefined) : [];
}
