import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { FormattedMessage } from 'react-intl';
import { useCourse } from '../../hooks/useCourse';
import { useDailyGoal, useWordsToday } from '../../hooks/useDailyGoal';
import { useVocabularyStore } from '../../hooks/useVocabulary';
import { useCollections } from '../../hooks/useCollections';
import { localDateString } from '../../hooks/useStreak';
import { addDays, currentStage, daysBetween, daysLeft, planStages, taskHref, tasksFor, taskIcon, taskValues } from '../../lib/course';

/** "about 3 weeks" — days below a fortnight, weeks below ~10, months after. */
export function PlanDuration({ days }: { days: number }) {
  if (days <= 0) return <FormattedMessage id="plan.durationDone" />;
  if (days < 14) return <FormattedMessage id="plan.durationDays" values={{ n: days }} />;
  if (days < 70) return <FormattedMessage id="plan.durationWeeks" values={{ n: Math.round(days / 7) }} />;
  return <FormattedMessage id="plan.durationMonths" values={{ n: Math.round(days / 30) }} />;
}

/**
 * The learner's course at a glance: where they're headed, today's to-do — the
 * day's words plus the skill sessions the course rotates through — and the word
 * bands on the way with how much of each they've seen. Without a course, an
 * invitation to pick one.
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
  const stages = planStages(course, progress);
  const stage = currentStage(stages);
  const tasks = tasksFor(course, goal, today);
  const tomorrow = tasksFor(course, goal, addDays(today, 1));
  const doneToday = new Set(log[today] ?? []);
  const said = saidOn === today ? saidWords.length : 0;
  const wordsDone = wordsToday >= goal;
  const doneCount = (wordsDone ? 1 : 0) + tasks.filter((t) => doneToday.has(t.key)).length;
  const total = 1 + tasks.length;
  const label = (done: boolean) => (done ? 'text-text-muted line-through' : 'text-text-primary');
  const day = daysBetween(course.startedOn, today) + 1;
  const studyStage = () => { setActive(stage.collectionId); navigate('/'); };

  return (
    <section className="card-game border-accent-purple p-5 sm:p-6 flex flex-col gap-5">
      <header className="flex items-start gap-3">
        <Icon icon={course.id === 'ielts' ? 'lucide:graduation-cap' : 'lucide:messages-square'} className="text-3xl text-accent-purple shrink-0" />
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-display font-bold text-text-primary">
            {course.id === 'ielts'
              ? <FormattedMessage id="plan.ieltsTitle" values={{ band: course.band }} />
              : <FormattedMessage id="course.everyday.name" />}
          </h2>
          <p className="text-sm text-text-muted">
            <FormattedMessage id="plan.dayOf" values={{ day }} />
            {' · '}
            <PlanDuration days={daysLeft(stages, goal)} />
          </p>
        </div>
        <Link to="/plan?edit=1" className="text-xs font-bold text-text-muted hover:text-text-primary shrink-0">
          <FormattedMessage id="plan.change" />
        </Link>
      </header>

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
            const row = 'flex items-center gap-3 px-3 py-2.5 rounded-xl bg-bg-tertiary hover:bg-bg-hover';
            return (
              <li key={t.key}>
                {t.byResult ? (
                  // Words are said on their cards ("Say it"), so it opens the day's words.
                  <button onClick={studyStage} className={`w-full text-left ${row}`}>
                    <Check done={done} />
                    {name}
                    <span className="text-xs font-bold text-text-muted tabular-nums">
                      {done ? t.count : Math.min(said, t.count ?? 0)}/{t.count}
                    </span>
                  </button>
                ) : (
                  <Link to={taskHref(t)} className={row}>
                    <Check done={done} />
                    {name}
                    <Icon icon={taskIcon(t)} className="text-lg text-text-muted" />
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
        {/* What's next, so tomorrow isn't a surprise. */}
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-3 text-xs text-text-muted">
          <span className="font-bold uppercase tracking-wide"><FormattedMessage id="plan.cal.tomorrow" /></span>
          <span><FormattedMessage id="plan.words" values={{ n: goal }} /></span>
          {tomorrow.map((t) => (
            <span key={t.key} className="flex items-center gap-1">
              · <Icon icon={taskIcon(t)} /> <FormattedMessage id={t.labelId} values={taskValues(t)} />
            </span>
          ))}
        </p>
      </div>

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

function Check({ done }: { done: boolean }) {
  return done
    ? <Icon icon="lucide:circle-check" className="text-xl text-accent-green shrink-0" />
    : <Icon icon="lucide:circle" className="text-xl text-text-muted shrink-0" />;
}
