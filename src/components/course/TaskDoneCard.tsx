import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import toast from 'react-hot-toast';
import { useCourse } from '../../hooks/useCourse';
import { useDailyGoal, useWordsToday } from '../../hooks/useDailyGoal';
import { localDateString } from '../../hooks/useStreak';
import { SAY_KEY, taskHref, tasksFor, taskIcon, taskValues, type PlanTask } from '../../lib/course';
import { playWin } from '../../lib/sfx';

/** The day the words goal was last celebrated, so a reload doesn't cheer again. */
const GOAL_MET_KEY = 'voca.goalMetDay';

type Finished = { kind: 'words'; goal: number } | { kind: 'say'; n: number };

/**
 * "Well done — 1 of 3 done today": the moment a plan task is finished, a card
 * that cheers, shows how far through today's plan the learner is, and offers
 * the next task or to keep going with this one. Only for tasks finished by
 * doing them — the day's words and saying words aloud. Skill sessions tick on
 * arrival (PlanTracker), and cheering as a page opens would be odd.
 *
 * Without a course there's no plan to place it in, so the words goal gets the
 * plain toast it always had. Mounted once in the app shell.
 */
export function TaskDoneCard() {
  const intl = useIntl();
  const course = useCourse((s) => s.course);
  const log = useCourse((s) => s.log);
  const said = useCourse((s) => s.said);
  const goal = useDailyGoal((s) => s.goal);
  const words = useWordsToday();
  const [finished, setFinished] = useState<Finished | null>(null);

  const today = localDateString();

  // Today's words: once, the moment the count crosses the goal.
  const prevWords = useRef(words);
  useEffect(() => {
    const before = prevWords.current;
    prevWords.current = words;
    // A jump of more than a couple is progress arriving from another device at
    // sign-in, not an answer given just now — nothing to celebrate here.
    if (before >= goal || words < goal || words - before > 2) return;
    try {
      if (localStorage.getItem(GOAL_MET_KEY) === today) return;
      localStorage.setItem(GOAL_MET_KEY, today);
    } catch { /* private mode: celebrate anyway */ }
    playWin();
    if (course) setFinished({ kind: 'words', goal });
    else toast.success(intl.formatMessage({ id: 'flashcard.goalMet' }, { goal }), { icon: '🎯', duration: 4000 });
  }, [words, goal, today, course, intl]);

  // Saying words: when a word said just now is the one that ticks the task.
  // Keyed on `said` growing, so a tick synced from another device stays quiet.
  const sayDone = (log[today] ?? []).includes(SAY_KEY);
  const prevSay = useRef({ count: said.length, done: sayDone });
  useEffect(() => {
    const before = prevSay.current;
    prevSay.current = { count: said.length, done: sayDone };
    if (before.done || !sayDone || said.length <= before.count) return;
    playWin();
    setFinished({ kind: 'say', n: said.length });
  }, [said.length, sayDone]);

  useEffect(() => {
    if (!finished) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setFinished(null); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [finished]);

  if (!finished || !course) return null;

  const tasks = tasksFor(course, goal, today);
  const doneKeys = new Set(log[today] ?? []);
  const wordsDone = words >= goal;
  const done = (wordsDone ? 1 : 0) + tasks.filter((t) => doneKeys.has(t.key)).length;
  const total = 1 + tasks.length;
  // The words come first, then the skill sessions in the plan's order.
  const next: PlanTask | 'words' | undefined = !wordsDone ? 'words' : tasks.find((t) => !doneKeys.has(t.key));
  const close = () => setFinished(null);
  const cheer = `plan.done.cheer${(done + total) % 3}`;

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
        <span className="mx-auto mb-3 w-14 h-14 rounded-full bg-accent-green/20 text-accent-green flex items-center justify-center">
          <Icon icon={next ? 'lucide:party-popper' : 'lucide:trophy'} className="text-3xl" />
        </span>
        <h2 id="task-done-title" className="text-2xl font-display font-extrabold text-text-primary">
          <FormattedMessage id={cheer} />
        </h2>
        <p className="mt-1 text-sm text-text-muted">
          {finished.kind === 'words'
            ? <FormattedMessage id="plan.done.words" values={{ goal: finished.goal }} />
            : <FormattedMessage id="plan.done.say" values={{ n: finished.n }} />}
        </p>

        <div className="mt-5">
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
        </div>

        <div className="mt-6 flex flex-col gap-2">
          {next && (
            <Link
              to={next === 'words' || next.byResult ? '/' : taskHref(next)}
              onClick={close}
              className="btn-3d flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-accent-purple text-bg-primary font-bold"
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
          <button
            onClick={close}
            className="px-4 py-2.5 rounded-xl bg-bg-tertiary hover:bg-bg-hover text-text-primary font-bold"
          >
            <FormattedMessage id="plan.done.keepGoing" />
          </button>
          {!next && (
            <Link to="/plan" onClick={close} className="text-xs font-bold text-text-muted hover:text-text-primary">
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
  const pieces = useMemo(
    () => Array.from({ length: 24 }, () => ({
      dx: `${(Math.random() * 2 - 1) * 180}px`,
      dy: `${40 + Math.random() * 140}px`,
      rot: `${(Math.random() * 2 - 1) * 540}deg`,
      delay: `${Math.random() * 0.12}s`,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    })),
    [],
  );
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
