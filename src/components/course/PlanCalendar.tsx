import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useCourse } from '../../hooks/useCourse';
import { useActivity } from '../../hooks/useActivity';
import { useDailyGoal } from '../../hooks/useDailyGoal';
import { localDateString } from '../../hooks/useStreak';
import { addDays, daysBetween, isStudyDay, taskHref, tasksFor, taskIcon, taskValues, type CourseChoice } from '../../lib/course';

/** Sunday-first, like the dashboard's calendar. 4 Jan 2026 is a Sunday. */
const WEEK_DATES = Array.from({ length: 7 }, (_, i) => new Date(2026, 0, 4 + i));

const pad = (n: number) => String(n).padStart(2, '0');
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** How far ahead "Coming up" looks: this week and the next. */
const WEEKS_AHEAD = 2;

/**
 * What the plan has coming: this week and next, today first in line. Only
 * forward — the days already studied are Progress's, which has the one
 * calendar of the past (words answered and the sessions ticked off), so the
 * two pages never show the same history twice. Days earlier this week stay in
 * the grid, dimmed, so the weeks still read as weeks. Tap a day for what it
 * holds; today's sessions link straight to their pages.
 */
export function PlanCalendar({ course }: { course: CourseChoice }) {
  const intl = useIntl();
  const today = localDateString();
  const goal = useDailyGoal((s) => s.goal);
  const log = useCourse((s) => s.log);
  const events = useActivity((s) => s.events);
  const ensureActivity = useActivity((s) => s.ensure);
  const [selected, setSelected] = useState(today);

  // Sunday of this week, then two whole weeks.
  const cells = useMemo(() => {
    const first = new Date(`${today}T00:00:00`);
    first.setDate(first.getDate() - first.getDay());
    return Array.from({ length: WEEKS_AHEAD * 7 }, (_, i) => {
      const d = new Date(first);
      d.setDate(first.getDate() + i);
      return { key: ymd(d), date: d.getDate() };
    });
  }, [today]);

  // Only today's words are shown here; the rest of the feed is Progress's.
  useEffect(() => {
    void ensureActivity(new Date(`${today}T00:00:00`).getTime());
  }, [today, ensureActivity]);

  const wordsToday = useMemo(() => {
    const seen = new Set<string>();
    for (const ev of events) if (localDateString(new Date(ev.at)) === today) seen.add(ev.word.toLowerCase());
    return [...seen];
  }, [events, today]);

  const inCourse = (day: string) => daysBetween(course.startedOn, day) >= 0;

  return (
    <section className="card-game border-border p-4 sm:p-5">
      <header className="mb-3">
        <h2 className="text-base font-display font-bold text-text-primary"><FormattedMessage id="plan.cal.comingUp" /></h2>
        <p className="text-xs text-text-muted"><FormattedMessage id="plan.cal.comingUpHint" /></p>
      </header>

      <div className="grid grid-cols-7 text-center text-[10px] font-bold uppercase text-text-muted mb-1">
        {WEEK_DATES.map((d) => <span key={d.getDay()}>{intl.formatDate(d, { weekday: 'narrow' })}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {cells.map((c) => {
          const past = c.key < today;
          const isToday = c.key === today;
          if (past) {
            return (
              <span key={c.key} className="min-h-14 rounded-lg p-1 flex flex-col items-center opacity-30">
                <span className="text-xs font-bold tabular-nums text-text-muted">{c.date}</span>
              </span>
            );
          }
          const planned = inCourse(c.key) ? tasksFor(course, goal, c.key) : [];
          const doneKeys = isToday ? new Set(log[today] ?? []) : new Set<string>();
          const rest = inCourse(c.key) && !isStudyDay(c.key, course.days);
          return (
            <button
              key={c.key}
              onClick={() => setSelected(c.key)}
              aria-pressed={selected === c.key}
              className={`relative min-h-14 rounded-lg p-1 flex flex-col items-center gap-0.5 transition-colors ${
                selected === c.key ? 'bg-accent-purple/15 ring-2 ring-accent-purple' : 'hover:bg-bg-hover'
              }`}
            >
              <span className={`text-xs font-bold tabular-nums ${isToday ? 'px-1.5 rounded-full bg-accent-purple text-bg-primary' : 'text-text-primary'}`}>
                {c.date}
              </span>
              {isToday && wordsToday.length > 0 && (
                <span className="text-[10px] font-bold text-accent-cyan tabular-nums leading-none">{wordsToday.length}</span>
              )}
              <span className="flex gap-0.5">
                {planned.map((t) => (
                  <Icon
                    key={t.key}
                    icon={taskIcon(t)}
                    className={`text-[10px] ${doneKeys.has(t.key) ? 'text-accent-green' : 'text-accent-purple/60'}`}
                  />
                ))}
              </span>
              {rest && <Icon icon="lucide:coffee" className="text-[10px] text-text-muted/50" />}
            </button>
          );
        })}
      </div>

      <DayDetail
        course={course}
        day={selected}
        today={today}
        goal={goal}
        words={selected === today ? wordsToday : []}
        done={new Set(selected === today ? log[today] ?? [] : [])}
      />

      <Link to="/dashboard" className="inline-flex items-center gap-1 mt-4 text-xs font-bold text-accent-cyan hover:underline">
        <FormattedMessage id="plan.cal.pastInProgress" />
        <Icon icon="lucide:arrow-right" />
      </Link>
    </section>
  );
}

function DayDetail({ course, day, today, goal, words, done }: {
  course: CourseChoice; day: string; today: string; goal: number; words: string[]; done: Set<string>;
}) {
  const intl = useIntl();
  const date = new Date(`${day}T00:00:00`);
  const future = day > today;
  const before = daysBetween(course.startedOn, day) < 0;
  const planned = before ? [] : tasksFor(course, goal, day);
  const label = day === today ? intl.formatMessage({ id: 'plan.today' })
    : day === addDays(today, 1) ? intl.formatMessage({ id: 'plan.cal.tomorrow' })
    : intl.formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="mt-4 pt-4 border-t border-border">
      <h3 className="text-sm font-bold text-text-primary mb-2">{label}</h3>

      {before ? (
        <p className="text-sm text-text-muted"><FormattedMessage id="plan.cal.beforeStart" /></p>
      ) : !isStudyDay(day, course.days) ? (
        <p className="text-sm text-text-muted">
          <FormattedMessage id="plan.rest.title" />
          {words.length > 0 && <> · <FormattedMessage id="plan.cal.wordsDone" values={{ n: words.length, goal }} /></>}
        </p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          <li className="flex items-center gap-2 text-sm">
            <Icon
              icon={future ? 'lucide:circle-dashed' : words.length >= goal ? 'lucide:circle-check' : 'lucide:circle'}
              className={future ? 'text-text-muted' : words.length >= goal ? 'text-accent-green' : 'text-text-muted'}
            />
            <span className="flex-1 text-text-primary font-bold">
              {future
                ? <FormattedMessage id="plan.words" values={{ n: goal }} />
                : <FormattedMessage id="plan.cal.wordsDone" values={{ n: words.length, goal }} />}
            </span>
          </li>
          {planned.map((t) => {
            const isDone = done.has(t.key);
            const row = (
              <>
                <Icon
                  icon={future ? 'lucide:circle-dashed' : isDone ? 'lucide:circle-check' : 'lucide:circle'}
                  className={isDone ? 'text-accent-green' : 'text-text-muted'}
                />
                <span className="flex-1 text-text-primary font-bold"><FormattedMessage id={t.labelId} values={taskValues(t)} /></span>
                <Icon icon={taskIcon(t)} className="text-text-muted" />
              </>
            );
            return (
              <li key={t.key}>
                {day === today
                  ? <Link to={taskHref(t)} className="flex items-center gap-2 text-sm hover:opacity-80">{row}</Link>
                  : <div className="flex items-center gap-2 text-sm">{row}</div>}
              </li>
            );
          })}
        </ul>
      )}

      {!future && words.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3">
          {words.slice(0, 40).map((w) => (
            <Link key={w} to={`/?word=${encodeURIComponent(w)}`} className="px-2 py-0.5 rounded-md bg-bg-tertiary text-xs font-bold text-text-secondary hover:text-text-primary">
              {w}
            </Link>
          ))}
          {words.length > 40 && <span className="text-xs text-text-muted self-center">+{words.length - 40}</span>}
        </div>
      )}
    </div>
  );
}
