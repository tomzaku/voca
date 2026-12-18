import { useCourse } from '../../hooks/useCourse';

/**
 * Finishes plan task `key` — for the widget's tabs, which do a session in
 * place. finishTask ignores what isn't on today's plan, and the first finish
 * of the day cheers (WidgetCheer).
 */
export function usePlanTick(key: string): () => void {
  const finishTask = useCourse((s) => s.finishTask);
  return () => finishTask(key);
}
