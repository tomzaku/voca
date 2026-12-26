import { useCallback, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import toast from 'react-hot-toast';
import { useCourse } from '../../hooks/useCourse';
import { useDailyGoal, useWordsToday } from '../../hooks/useDailyGoal';
import { useVocabularyStore } from '../../hooks/useVocabulary';
import { useCollections } from '../../hooks/useCollections';
import { localDateString } from '../../hooks/useStreak';
import { useTodaysTasks } from '../../hooks/useTodaysTasks';
import {
  addDays, currentStage, daysBetween, daysLeft, isStudyDay, MISTAKES_KEY, moveTask, planStages, requiredTasks, SAY_KEY, skipTask, swapOptions, swapTask,
  taskHref, tasksFor, taskIcon, taskValues, withAct, type CourseChoice, type PlanTask,
} from '../../lib/course';
import { PlanSentence } from './PlanSentence';
import { useDismiss } from './Pill';

/** "about 3 weeks" — days below a fortnight, weeks below ~10, months after. */
export function PlanDuration({ days }: { days: number }) {
  if (days <= 0) return <FormattedMessage id="plan.durationDone" />;
  if (days < 14) return <FormattedMessage id="plan.durationDays" values={{ n: days }} />;
  if (days < 70) return <FormattedMessage id="plan.durationWeeks" values={{ n: Math.round(days / 7) }} />;
  return <FormattedMessage id="plan.durationMonths" values={{ n: Math.round(days / 30) }} />;
}

/**
 * The learner's course at a glance: the plan as a sentence they can change in
 * place (PlanSentence), today's to-do — the day's words plus the skill
 * sessions the course rotates through, each with a menu to swap, move or skip
 * it — and the word bands on the way with how much of each they've seen.
 * Without a course, an invitation to pick one.
 */
export function PlanCard() {
  const course = useCourse((s) => s.course);
  const log = useCourse((s) => s.log);
  const saidWords = useCourse((s) => s.said);
  const saidOn = useCourse((s) => s.saidOn);
  const goal = useDailyGoal((s) => s.goal);
  const wordsToday = useWordsToday();
  const progress = useVocabularyStore((s) => s.progress);
  const setActive = useCollections((s) => s.setActive);
  const navigate = useNavigate();
  const tasks = useTodaysTasks();

  if (!course) {
    return (
      <Link to="/plan" className="card-game border-accent-purple p-5 flex items-center gap-4 hover:brightness-105">
        <Icon icon="lucide:route" className="text-3xl text-accent-purple shrink-0" />
        <span className="flex-1 min-w-0">
          <span className="block font-bold text-text-primary"><FormattedMessage id="plan.none.title" /></span>
          <span className="block text-sm text-text-muted"><FormattedMessage id="plan.none.hint" /></span>
        </span>
        <Icon icon="lucide:chevron-right" className="text-xl text-text-muted" />
      </Link>
    );
  }

  const today = localDateString();
  const studyDay = isStudyDay(today, course.days);
  const stages = planStages(course, progress);
  const stage = currentStage(stages);
  const tomorrow = tasksFor(course, goal, addDays(today, 1));
  const doneToday = new Set(log[today] ?? []);
  const said = saidOn === today ? saidWords.length : 0;
  const wordsDone = wordsToday >= goal;
  const doneCount = (wordsDone ? 1 : 0) + requiredTasks(tasks).filter((t) => doneToday.has(t.key)).length;
  const total = 1 + requiredTasks(tasks).length;
  let nextStudy = addDays(today, 1);
  for (let i = 0; i < 7 && !isStudyDay(nextStudy, course.days); i++) nextStudy = addDays(nextStudy, 1);
  const label = (done: boolean) => (done ? 'text-text-muted line-through' : 'text-text-primary');
  const day = daysBetween(course.startedOn, today) + 1;
  const studyStage = () => { setActive(stage.collectionId); navigate('/'); };

  return (
    <section className="card-game border-accent-purple p-5 sm:p-6 flex flex-col gap-5">
      <div className="flex flex-col gap-1">
        <PlanSentence course={course} />
        <p className="text-sm text-text-muted">
          <FormattedMessage id="plan.dayOf" values={{ day }} />
          {' · '}
          <PlanDuration days={daysLeft(stages, goal, course.days)} />
        </p>
      </div>

      {!studyDay ? (
        <div className="rounded-2xl bg-bg-tertiary p-4 flex items-start gap-3">
          <Icon icon="lucide:coffee" className="text-2xl text-accent-cyan shrink-0" />
          <div className="flex-1 min-w-0">
            <p className="font-bold text-text-primary"><FormattedMessage id="plan.rest.title" /></p>
            <p className="text-sm text-text-muted">
              <FormattedMessage id="plan.rest.hint" values={{ day: <DayName day={nextStudy} /> }} />
            </p>
            <button onClick={studyStage} className="mt-2 text-sm font-bold text-accent-purple hover:underline">
              <FormattedMessage id="plan.rest.anyway" />
            </button>
          </div>
        </div>
      ) : (
      <div>
        <div className="flex items-baseline justify-between gap-3 mb-2">
          <h3 className="font-display font-bold text-text-primary"><FormattedMessage id="plan.todo" /></h3>
          <span className={`text-xs font-bold tabular-nums ${doneCount === total ? 'text-accent-green' : 'text-text-muted'}`}>
            <FormattedMessage id="plan.todoDone" values={{ done: doneCount, total }} />
          </span>
        </div>
        <div className="h-2 mb-3 rounded-full bg-bg-tertiary overflow-hidden">
          <div className="h-full rounded-full bg-accent-green transition-[width]" style={{ width: `${(doneCount / total) * 100}%` }} />
        </div>
        <ul className="flex flex-col gap-2">
          <li>
            <button onClick={studyStage} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-bg-tertiary hover:bg-bg-hover text-left">
              <Check done={wordsDone} />
              <span className={`flex-1 min-w-0 text-sm font-bold ${label(wordsDone)}`}>
                <FormattedMessage id="plan.wordsAt" values={{ n: goal, level: stage.cefr }} />
              </span>
              <span className="text-xs font-bold text-text-muted tabular-nums">{Math.min(wordsToday, goal)}/{goal}</span>
            </button>
          </li>
          {tasks.map((t) => {
            const done = doneToday.has(t.key);
            const name = <span className={`flex-1 min-w-0 text-sm font-bold ${label(done)}`}><FormattedMessage id={t.labelId} values={taskValues(t)} /></span>;
            const row = 'flex-1 min-w-0 flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-bg-hover';
            return (
              <li key={t.key} className="flex items-center rounded-xl bg-bg-tertiary">
                {t.byResult ? (
                  <Link to={taskHref(t)} className={row}>
                    <Check done={done} />
                    {name}
                    <span className="text-xs font-bold text-text-muted tabular-nums">
                      {done ? t.count : Math.min(said, t.count ?? 0)}/{t.count}
                    </span>
                  </Link>
                ) : (
                  <Link to={taskHref(t)} className={row}>
                    <Check done={done} />
                    {name}
                    {t.optional && !done && <span className="text-xs font-semibold text-text-muted"><FormattedMessage id="plan.extra" /></span>}
                    <Icon icon={taskIcon(t)} className="text-lg text-text-muted" />
                  </Link>
                )}
                {/* Nothing to swap or move: they're waiting until they're practised. */}
                {!done && t.key !== MISTAKES_KEY && <TaskMenu course={course} goal={goal} day={today} task={t} />}
              </li>
            );
          })}
        </ul>
        {/* What's next, so tomorrow isn't a surprise. */}
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-3 text-xs text-text-muted">
          <span className="font-bold uppercase tracking-wide"><FormattedMessage id="plan.cal.tomorrow" /></span>
          {isStudyDay(addDays(today, 1), course.days) ? (
            <>
              <span><FormattedMessage id="plan.words" values={{ n: goal }} /></span>
              {tomorrow.map((t) => (
                <span key={t.key} className="flex items-center gap-1">
                  · <Icon icon={taskIcon(t)} /> <FormattedMessage id={t.labelId} values={taskValues(t)} />
                </span>
              ))}
            </>
          ) : (
            <span><FormattedMessage id="plan.rest.title" /></span>
          )}
        </p>
      </div>
      )}

      {/* The bands on the way, each filling as its words are seen. */}
      <div className="flex gap-2">
        {stages.map((s) => {
          const pct = s.total ? Math.round((s.seen / s.total) * 100) : 0;
          const here = s === stage;
          return (
            <div key={s.cefr} className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between text-xs font-bold mb-1">
                <span className={here ? 'text-accent-purple' : 'text-text-muted'}>{s.cefr}</span>
                <span className="text-text-muted tabular-nums">{pct}%</span>
              </div>
              <div className="h-2 rounded-full bg-bg-tertiary overflow-hidden">
                <div className={`h-full rounded-full ${here ? 'bg-accent-purple' : 'bg-accent-green'}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function DayName({ day }: { day: string }) {
  const intl = useIntl();
  return <>{intl.formatDate(`${day}T00:00:00`, { weekday: 'long' })}</>;
}

/**
 * ⋯ on a task: swap it for another activity, move it to the next study day,
 * skip it (gone, and not missed), or stop suggesting it. Each change is the
 * course setting's own, so the reminder tonight knows; each can be undone
 * from the toast that confirms it.
 */
function TaskMenu({ course, goal, day, task }: { course: CourseChoice; goal: number; day: string; task: PlanTask }) {
  const intl = useIntl();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(ref, open, close);
  const setCourse = useCourse((s) => s.setCourse);
  const name = intl.formatMessage({ id: task.labelId }, taskValues(task));
  const say = task.key === SAY_KEY;
  const swaps = say ? [] : swapOptions(course, goal, day, task.key).slice(0, 3);

  const apply = (next: CourseChoice, messageId: string, values?: Record<string, string>) => {
    const before = course;
    setCourse(next);
    close();
    toast((t) => (
      <span className="flex items-center gap-3">
        <span>{intl.formatMessage({ id: messageId }, values)}</span>
        <button
          onClick={() => { setCourse(before); toast.dismiss(t.id); }}
          className="shrink-0 px-2.5 py-1 rounded-lg bg-accent-purple/15 font-bold text-accent-purple"
        >
          {intl.formatMessage({ id: 'plan.undo' })}
        </button>
      </span>
    ), { duration: 6000 });
  };

  const item = 'w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-sm font-bold hover:bg-bg-tertiary';
  return (
    <div ref={ref} className="relative shrink-0">
      <button
        type="button"
        aria-expanded={open}
        aria-label={intl.formatMessage({ id: 'plan.task.menu' }, { task: name })}
        onClick={() => setOpen((v) => !v)}
        className="w-11 h-11 rounded-xl flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-bg-hover"
      >
        <Icon icon="lucide:ellipsis" className="text-xl" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full mt-1 z-30 w-64 rounded-2xl border-2 border-border bg-bg-card p-1.5 shadow-xl">
          {swaps.map((o) => (
            <button
              key={o.key}
              role="menuitem"
              className={item}
              onClick={() => apply(swapTask(course, day, task.key, o.key), 'plan.task.swapped')}
            >
              <Icon icon="lucide:repeat" className="text-accent-purple shrink-0" />
              <span className="flex-1 min-w-0">
                <FormattedMessage id="plan.task.swap" values={{ task: intl.formatMessage({ id: `plan.act.${o.key}` }) }} />
              </span>
            </button>
          ))}
          <button
            role="menuitem"
            className={item}
            onClick={() => {
              let next = addDays(day, 1);
              for (let i = 0; i < 7 && !isStudyDay(next, course.days); i++) next = addDays(next, 1);
              apply(moveTask(course, day, task.key), 'plan.task.moved', { day: intl.formatDate(`${next}T00:00:00`, { weekday: 'long' }) });
            }}
          >
            <Icon icon="lucide:arrow-right" className="text-accent-purple shrink-0" />
            <FormattedMessage id="plan.task.move" />
          </button>
          <button role="menuitem" className={item} onClick={() => apply(skipTask(course, day, task.key), 'plan.task.skipped')}>
            <Icon icon="lucide:skip-forward" className="text-accent-purple shrink-0" />
            <FormattedMessage id="plan.task.skip" />
          </button>
          <div className="h-0.5 my-1 mx-2 bg-border/60" />
          <button
            role="menuitem"
            className={`${item} text-text-muted`}
            onClick={() => apply(say ? { ...course, say: 0 } : withAct(course, task.key, 'off'), say ? 'plan.task.sayOffDone' : 'plan.task.neverDone')}
          >
            <Icon icon="lucide:ban" className="shrink-0" />
            <FormattedMessage id={say ? 'plan.task.sayOff' : 'plan.task.never'} />
          </button>
        </div>
      )}
    </div>
  );
}

function Check({ done }: { done: boolean }) {
  return done
    ? <Icon icon="lucide:circle-check" className="text-xl text-accent-green shrink-0" />
    : <Icon icon="lucide:circle" className="text-xl text-text-muted shrink-0" />;
}
