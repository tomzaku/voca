import { useEffect, useRef, useState } from 'react';
import { useIntl } from 'react-intl';
import { useAuth } from '../../hooks/useAuth';
import { useCourse } from '../../hooks/useCourse';
import { useDailyGoal } from '../../hooks/useDailyGoal';
import { useVocabularyStore } from '../../hooks/useVocabulary';
import { tellMac } from '../apps/macApp';
import { requiredTasks, taskValues } from '../../lib/course';
import { usePlanToday } from './WidgetPlan';

const AFTERNOON = 12;

/**
 * Nothing to see: the Mac app loads this out of sight when its plan reminder
 * is due, and it answers with what's left today and the words to say it in.
 * It syncs first, so practice done on a phone or the web counts.
 */
export function WidgetPlanReport() {
  const intl = useIntl();
  const { user, loading } = useAuth();
  const { course, goal, words, tasks, ticked, wordsDone, allDone } = usePlanToday();
  const [synced, setSynced] = useState(false);
  const told = useRef(false);

  useEffect(() => {
    if (loading) return;
    // Each falls back to what's stored here when Voca can't be reached.
    void Promise.allSettled(user ? [
      useVocabularyStore.getState().loadFromRemote(),
      useDailyGoal.getState().loadFromRemote(),
      useCourse.getState().loadFromRemote(),
    ] : []).then(() => setSynced(true));
  }, [loading, user]);

  useEffect(() => {
    if (!synced || told.current) return;
    told.current = true;
    const t = (id: string, values?: Record<string, string | number>) => intl.formatMessage({ id }, values);
    const left = [
      ...(wordsDone ? [] : [t('widget.reminder.words', { count: goal - words })]),
      ...requiredTasks(tasks).filter((task) => !ticked.has(task.key)).map((task) => t(`widget.plan.task.${task.key}`, taskValues(task))),
    ];
    // Someone who has neither signed in nor picked a plan has nothing to be reminded of.
    const done = allDone || (!user && !course);
    const morning = new Date().getHours() < AFTERNOON;
    tellMac({
      type: 'plan-today',
      done,
      title: t(done ? 'widget.done.title' : morning ? 'widget.reminder.morning' : 'widget.reminder.afternoon'),
      body: done ? '' : t('widget.reminder.left', { list: intl.formatList(left) }),
      action: t('widget.reminder.start'),
    });
  }, [synced, intl, user, course, goal, words, tasks, ticked, wordsDone, allDone]);

  return null;
}
