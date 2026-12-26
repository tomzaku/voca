import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useCourse } from '../../hooks/useCourse';
import { useDailyGoal, useWordsToday } from '../../hooks/useDailyGoal';
import { useStreak, localDateString } from '../../hooks/useStreak';
import { useTodaysTasks } from '../../hooks/useTodaysTasks';
import { recapHref } from '../../lib/reviewLists';
import { requiredTasks, taskHref, taskIcon, taskValues } from '../../lib/course';

/**
 * The account pill, which is also today's plan: avatar, a ring for the day's
 * sessions and the streak. Opened, it lists the sessions with the next one to
 * start — so the plan is a glance away on every page, instead of a bar some
 * pages carried and others didn't.
 */
export function PlanMenu({ avatar, name }: { avatar: React.ReactNode; name: string }) {
  const intl = useIntl();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const course = useCourse((s) => s.course);
  const log = useCourse((s) => s.log);
  const goal = useDailyGoal((s) => s.goal);
  const words = useWordsToday();
  const streak = useStreak((s) => s.count);
  const today = localDateString();
  const countedToday = useStreak((s) => s.lastActiveDay) === today;

  const tasks = useTodaysTasks();
  const doneSet = new Set(log[today] ?? []);
  const required = requiredTasks(tasks);
  const done = required.filter((t) => doneSet.has(t.key)).length;
  const next = required.find((t) => !doneSet.has(t.key));
  const wordsDone = words >= goal;
  // The day's words come first: they're the habit the rest is built on, and
  // the one thing to do even without a plan.
  const nextIsWords = !wordsDone;
  const allDone = !!course && !next && wordsDone;
  const left = (wordsDone ? 0 : 1) + (required.length - done);

  // On arrival, a bubble under the pill says what's still to do today. It goes
  // once the plan is opened or waved off — until the next page load — and on
  // its own the moment the day's plan is finished.
  const [waved, setWaved] = useState(false);
  const nudge = !!course && !allDone && left > 0 && !open && !waved;

  // As in QuickPrefs: the header's backdrop-blur rules out a fixed backdrop.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (!rootRef.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('pointerdown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const summary = !course
    ? intl.formatMessage({ id: 'plan.bar.noPlan' })
    : intl.formatMessage({ id: 'plan.menu.sessions' }, { done, total: required.length });
  const label = `${intl.formatMessage({ id: 'plan.menu.title' })} · ${summary}${streak ? ` · ${intl.formatMessage({ id: 'plan.menu.streak' }, { n: streak })}` : ''}`;
  const close = () => setOpen(false);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => { setWaved(true); setOpen((o) => !o); }}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={label}
        title={`${name} · ${summary}`}
        className={`btn-3d flex items-center gap-1.5 pl-1 h-9 rounded-full transition-colors cursor-pointer ${streak > 0 ? 'pr-2.5' : 'pr-1.5'} ${
          countedToday ? 'bg-accent-orange/15' : 'bg-bg-card'
        } ${open ? 'ring-2 ring-accent-cyan' : ''}`}
      >
        {avatar}
        <SessionRing done={done} total={required.length} hasPlan={!!course} allDone={allDone} />
        {streak > 0 && (
          <span className={`flex items-center gap-0.5 text-sm font-extrabold tabular-nums ${countedToday ? 'text-accent-orange' : 'text-text-muted'}`}>
            <Icon icon={countedToday ? 'lucide:flame' : 'lucide:flame-kindling'} className="text-[15px]" />
            {streak}
          </span>
        )}
      </button>

      {nudge && (
        <div role="status" className="absolute right-0 top-full mt-3 z-40 w-max max-w-[min(16rem,calc(100vw-1.5rem))] animate-pop-in origin-top-right">
          <span aria-hidden className="absolute -top-1.5 right-5 w-3 h-3 rotate-45 rounded-[2px] bg-accent-purple" />
          <div className="relative flex items-start gap-1 rounded-2xl bg-accent-purple text-bg-primary pl-3.5 pr-2 py-2.5 shadow-xl">
            <button type="button" onClick={() => { setWaved(true); setOpen(true); }} className="text-left text-sm font-bold leading-snug cursor-pointer">
              <FormattedMessage id="plan.menu.nudge" values={{ n: left }} />
            </button>
            <button
              type="button"
              onClick={() => setWaved(true)}
              aria-label={intl.formatMessage({ id: 'plan.menu.nudgeClose' })}
              className="shrink-0 -mt-0.5 p-0.5 rounded-full opacity-70 hover:opacity-100 cursor-pointer"
            >
              <Icon icon="lucide:x" className="text-sm" />
            </button>
          </div>
        </div>
      )}

      {open && (
        <div
          role="dialog"
          aria-label={intl.formatMessage({ id: 'plan.menu.title' })}
          className="absolute right-0 top-full mt-2 z-40 w-[22rem] max-w-[calc(100vw-1.5rem)] rounded-2xl border-2 border-border bg-bg-card shadow-xl overflow-hidden animate-fade-in"
        >
          <div className="flex items-center gap-3.5 px-4 pt-4 pb-3">
            <Link to="/" onClick={close} className="shrink-0 rounded-full hover:opacity-85" aria-label={intl.formatMessage({ id: 'plan.menu.words' }, { goal })}>
              <WordsRing words={words} goal={goal} />
            </Link>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-text-muted"><FormattedMessage id="plan.menu.today" /></p>
              <p className="text-base font-display font-black text-text-primary leading-snug">
                {allDone ? <FormattedMessage id="plan.bar.allDone" /> : summary}
              </p>
              <WeekStrip streak={streak} countedToday={countedToday} />
            </div>
          </div>

          <ol className="px-2.5 py-1 border-t-2 border-border/60">
            <li>
              {/* Once they're done, the row goes back over them; the ring above still leads to more. */}
              <Link to={wordsDone ? recapHref('today') : '/'} onClick={close} className="flex items-center gap-2.5 px-2 py-2 rounded-xl hover:bg-bg-tertiary/70 transition-colors">
                <span className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center text-xs ${
                  wordsDone ? 'bg-accent-green/15 text-accent-green' : 'border-2 border-accent-purple text-accent-purple'
                }`}>
                  <Icon icon={wordsDone ? 'lucide:check' : 'lucide:layers'} />
                </span>
                <span className={`flex-1 min-w-0 truncate text-sm ${wordsDone ? 'font-semibold text-text-muted line-through' : 'font-bold text-text-primary'}`}>
                  <FormattedMessage id="plan.menu.words" values={{ goal }} />
                </span>
                <span className="shrink-0 text-xs font-bold tabular-nums text-text-muted">{Math.min(words, goal)}/{goal}</span>
                {/* Quieter while a session is still to do: that one has the Start button. */}
                <span className={`btn-3d shrink-0 px-3 py-1 rounded-lg text-xs font-extrabold ${
                  nextIsWords ? 'bg-accent-purple text-bg-primary'
                  : allDone || !course ? 'bg-accent-cyan text-bg-primary'
                  : 'bg-bg-tertiary text-text-primary'
                }`}>
                  <FormattedMessage id={nextIsWords ? 'plan.menu.start' : 'review.title'} />
                </span>
              </Link>
            </li>
            {course && tasks.map((t) => {
                const isDone = doneSet.has(t.key);
                const isNext = t === next && !nextIsWords;
                return (
                  <li key={t.key}>
                    <Link
                      to={taskHref(t)}
                      onClick={close}
                      className="flex items-center gap-2.5 px-2 py-2 rounded-xl hover:bg-bg-tertiary/70 transition-colors"
                    >
                      <span className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center text-xs ${
                        isDone ? 'bg-accent-green/15 text-accent-green'
                        : isNext ? 'border-2 border-accent-purple text-accent-purple'
                        : 'border-2 border-border text-text-muted'
                      }`}>
                        <Icon icon={isDone ? 'lucide:check' : taskIcon(t)} />
                      </span>
                      <span className={`flex-1 min-w-0 truncate text-sm ${isDone ? 'font-semibold text-text-muted line-through' : 'font-bold text-text-primary'}`}>
                        <FormattedMessage id={t.labelId} values={taskValues(t)} />
                      </span>
                      {t.optional && !isDone && <span className="shrink-0 text-xs font-semibold text-text-muted"><FormattedMessage id="plan.extra" /></span>}
                      {isNext && (
                        <span className="btn-3d shrink-0 px-3 py-1 rounded-lg bg-accent-purple text-bg-primary text-xs font-extrabold">
                          <FormattedMessage id="plan.menu.start" />
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
          </ol>
          {!course && (
            <div className="px-4 py-3 border-t-2 border-border/60">
              <Link to="/plan" onClick={close} className="btn-3d inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-accent-purple text-bg-primary text-sm font-bold">
                <Icon icon="lucide:route" /><FormattedMessage id="plan.bar.pickPlan" />
              </Link>
            </div>
          )}

          <div className="flex items-center gap-1 px-3 py-2 border-t-2 border-border/60 bg-bg-tertiary/50 text-xs font-bold">
            {course && (
              <Link to="/plan" onClick={close} className="px-2 py-1.5 text-accent-purple hover:underline">
                <FormattedMessage id="plan.menu.whole" /> →
              </Link>
            )}
            <span className="flex-1" />
            <Link to="/profile" onClick={close} className="px-2 py-1.5 text-text-secondary hover:text-text-primary">
              <FormattedMessage id="plan.menu.profile" />
            </Link>
            <Link to="/settings" onClick={close} className="px-2 py-1.5 text-text-secondary hover:text-text-primary">
              <FormattedMessage id="plan.menu.settings" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

/** Today's sessions as a small ring: purple filling up, green with a tick when all are done. */
function SessionRing({ done, total, hasPlan, allDone }: { done: number; total: number; hasPlan: boolean; allDone: boolean }) {
  if (!hasPlan) {
    return (
      <span className="w-[26px] h-[26px] shrink-0 rounded-full border-2 border-dashed border-accent-purple text-accent-purple flex items-center justify-center" aria-hidden>
        <Icon icon="lucide:plus" className="text-xs" />
      </span>
    );
  }
  const pct = total ? Math.round((done / total) * 100) : 0;
  const tone = allDone ? 'var(--color-accent-green)' : 'var(--color-accent-purple)';
  return (
    <span
      className="w-[26px] h-[26px] shrink-0 rounded-full flex items-center justify-center"
      style={{ background: `conic-gradient(${tone} 0 ${allDone ? 100 : pct}%, var(--color-border) 0 100%)` }}
      aria-hidden
    >
      <span className="w-[18px] h-[18px] rounded-full bg-bg-card flex items-center justify-center text-[10px] font-black tabular-nums" style={{ color: tone }}>
        {allDone ? <Icon icon="lucide:check" /> : done}
      </span>
    </span>
  );
}

/** Words today against the goal. */
function WordsRing({ words, goal }: { words: number; goal: number }) {
  const intl = useIntl();
  const pct = goal ? Math.min(100, Math.round((words / goal) * 100)) : 0;
  return (
    <div
      role="img"
      aria-label={intl.formatMessage({ id: 'navbar.goalProgress' }, { done: words, goal })}
      className="w-16 h-16 shrink-0 rounded-full flex items-center justify-center"
      style={{ background: `conic-gradient(var(--color-accent-green) 0 ${pct}%, var(--color-border) 0 100%)` }}
    >
      <div className="w-[52px] h-[52px] rounded-full bg-bg-card flex flex-col items-center justify-center leading-none">
        <span className="text-lg font-display font-black text-text-primary tabular-nums">{words}</span>
        <span className="text-[10px] font-bold text-text-muted tabular-nums"><FormattedMessage id="plan.menu.ofWords" values={{ goal }} /></span>
      </div>
    </div>
  );
}

/**
 * The last seven days, today last. A streak is unbroken days, so which of
 * them were studied follows from its length and whether today counts yet.
 */
function WeekStrip({ streak, countedToday }: { streak: number; countedToday: boolean }) {
  const intl = useIntl();
  const fmt = new Intl.DateTimeFormat(intl.locale, { weekday: 'narrow' });
  const now = new Date();
  const days = Array.from({ length: 7 }, (_, k) => {
    const back = 6 - k;
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - back);
    const studied = countedToday ? back < streak : back >= 1 && back <= streak;
    return { key: k, label: fmt.format(d), today: back === 0, studied };
  });
  return (
    <div className="flex items-center gap-1 mt-1.5">
      {days.map((d) => (
        <span
          key={d.key}
          className={`w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-black ${
            d.studied ? 'bg-accent-orange text-white'
            : d.today ? 'bg-accent-orange/10 text-accent-orange outline-2 outline-dashed outline-accent-orange -outline-offset-2'
            : 'bg-bg-tertiary text-text-muted'
          }`}
        >
          {d.label}
        </span>
      ))}
      {streak > 0 && (
        <span className="ml-1.5 text-xs font-black text-accent-orange whitespace-nowrap">
          <FormattedMessage id="plan.menu.streak" values={{ n: streak }} />
        </span>
      )}
    </div>
  );
}
