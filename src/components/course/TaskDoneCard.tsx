import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useCourse } from '../../hooks/useCourse';
import { useDailyGoal, useWordsToday } from '../../hooks/useDailyGoal';
import { localDateString } from '../../hooks/useStreak';
import { useTodaysTasks } from '../../hooks/useTodaysTasks';
import { usePlanCheerCard } from '../../hooks/usePlanCheer';
import { recapHref, recapToOffer } from '../../lib/reviewLists';
import { requiredTasks, taskHref, taskIcon, taskValues, type PlanTask } from '../../lib/course';

/**
 * "Well done — 1 of 3 done today": the moment a plan task is finished, a card
 * that cheers, shows how far through today's plan the learner is, and offers
 * the next task or to close. Finishing the day's words, or the whole plan,
 * also offers to go back over those words (WordsRecap). When to cheer is usePlanCheer:
 * the words goal, or a page saying a session is finished — not arriving on
 * the page, which is when PlanTracker ticks it.
 *
 * Without a course there's no plan to place it in, so only the words goal
 * shows it, without the progress. Mounted once in the app shell — except in the
 * world, whose own card (worldgames/WorldCheer) keeps you in the game.
 */
export function TaskDoneCard() {
  const intl = useIntl();
  const course = useCourse((s) => s.course);
  const log = useCourse((s) => s.log);
  const goal = useDailyGoal((s) => s.goal);
  const words = useWordsToday();
  const [finished, close] = usePlanCheerCard(true);

  const today = localDateString();
  const tasks = useTodaysTasks();

  useEffect(() => {
    if (!finished) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finished, close]);

  if (!finished) return null;

  const doneKeys = new Set(log[today] ?? []);
  const wordsDone = words >= goal;
  const required = requiredTasks(tasks);
  const done = (wordsDone ? 1 : 0) + required.filter((t) => doneKeys.has(t.key)).length;
  const total = 1 + required.length;
  // The words come first, then the skill sessions in the plan's order.
  const next: PlanTask | 'words' | undefined = !course ? undefined : !wordsDone ? 'words' : required.find((t) => !doneKeys.has(t.key));
  const cheerId = `plan.done.cheer${(done + total) % 3}`;
  const recap = finished.kind === 'words' || (!next && wordsDone) ? recapToOffer(course?.days) : null;
  const task = finished.kind === 'task' ? tasks.find((t) => t.key === finished.key) : undefined;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 animate-fade-in"
      onClick={close}
    >
      <div
        role="dialog"
        aria-labelledby="task-done-title"
        className="relative w-full max-w-sm card-game border-accent-green p-6 text-center overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <Confetti />
        <button
          onClick={close}
          aria-label={intl.formatMessage({ id: 'common.close' })}
          className="absolute top-3 right-3 z-10 p-2 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-tertiary transition-colors"
        >
          <Icon icon="lucide:x" className="text-xl" />
        </button>
        <span className="mx-auto mb-3 w-14 h-14 rounded-full bg-accent-green/20 text-accent-green flex items-center justify-center">
          <Icon icon={next ? 'lucide:party-popper' : 'lucide:trophy'} className="text-3xl" />
        </span>
        <h2 id="task-done-title" className="text-2xl font-display font-extrabold text-text-primary">
          <FormattedMessage id={cheerId} />
        </h2>
        <p className="mt-1 text-sm text-text-muted">
          {finished.kind === 'words'
            ? <FormattedMessage id="plan.done.words" values={{ goal: finished.goal }} />
            : task && <FormattedMessage id="plan.done.task" values={{ task: <b className="text-text-primary"><FormattedMessage id={task.labelId} values={taskValues(task)} /></b> }} />}
        </p>

        {course && <div className="mt-5">
          <p className={`text-sm font-bold ${next ? 'text-text-primary' : 'text-accent-green'}`}>
            {next
              ? <FormattedMessage id="plan.done.progress" values={{ done, total }} />
              : <FormattedMessage id="plan.done.all" />}
          </p>
          <div className="mt-2 flex gap-1.5">
            {Array.from({ length: total }, (_, i) => (
              <span key={i} className={`h-2 flex-1 rounded-full ${i < done ? 'bg-accent-green' : 'bg-bg-tertiary'}`} />
            ))}
          </div>
        </div>}

        <div className="mt-6 flex flex-col gap-2">
          {recap && (
            <Link
              to={recapHref(recap)}
              onClick={close}
              className="btn-3d flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-accent-cyan text-bg-primary font-bold"
            >
              <Icon icon="lucide:brain" />
              <FormattedMessage id={recap === 'week' ? 'plan.done.recapWeek' : 'plan.done.recapToday'} />
            </Link>
          )}
          {next && (
            <Link
              to={next === 'words' ? '/' : taskHref(next)}
              onClick={close}
              className={`btn-3d flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold ${recap ? 'bg-bg-tertiary text-text-primary' : 'bg-accent-purple text-bg-primary'}`}
            >
              <Icon icon={next === 'words' ? 'lucide:layers' : taskIcon(next)} />
              <span className="truncate">
                {next === 'words'
                  ? <FormattedMessage id="plan.words" values={{ n: goal }} />
                  : <FormattedMessage id={next.labelId} values={taskValues(next)} />}
              </span>
              <Icon icon="lucide:arrow-right" className="shrink-0" />
            </Link>
          )}
          {course && !next && (
            <Link to="/plan" onClick={close} className="self-center py-1 text-sm font-bold text-accent-cyan hover:underline">
              <FormattedMessage id="plan.done.seePlan" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

const CONFETTI_COLORS = ['#22d3ee', '#34e39b', '#ff9f43', '#b98bff', '#ffd23f', '#ff6ec7', '#ff5c8a'];

function Confetti() {
  // Random once, in the initializer — not on every render.
  const [pieces] = useState(() => Array.from({ length: 24 }, () => ({
    dx: `${(Math.random() * 2 - 1) * 180}px`,
    dy: `${40 + Math.random() * 140}px`,
    rot: `${(Math.random() * 2 - 1) * 540}deg`,
    delay: `${Math.random() * 0.12}s`,
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
  })));
  return (
    <div className="absolute inset-x-0 -top-1/4 bottom-0 pointer-events-none overflow-hidden motion-reduce:hidden">
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece"
          style={{
            background: p.color,
            // @ts-expect-error — CSS custom props
            '--dx': p.dx, '--dy': p.dy, '--rot': p.rot,
            animationDelay: p.delay,
          }}
        />
      ))}
    </div>
  );
}
