// Progress: how it went. Four headline numbers, words per day, and a month
// heat map of what was answered each day and which plan sessions were ticked
// off — the one calendar of the past — with the chosen day open beside it. The
// side column is state rather than activity: where the vocabulary stands and
// how the learner ranks. What's still to come is /plan's; this page only says
// how today stands, in one line.
//
// The chart and the calendar are both built from the answer feed in
// `useActivity` — one range fetch, not a walk over the vocabulary store, which
// no longer carries answer logs. The range covers whatever the chart and the
// displayed month need between them, and widens when the calendar goes back.
//
// The log keeps the last 50 answers per word, so very old days can thin out for
// heavily-drilled words; recent months, which is what anyone actually looks at,
// are complete.

import { useEffect, useMemo, useState } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Link } from 'react-router-dom';
import { useActivity } from '../hooks/useActivity';
import { useProgressCounts } from '../hooks/useProgressQuery';
import { MasteryBar } from './MasteryBar';
import { Leaderboard } from './Leaderboard';
import { TodayPlanBar } from './course/TodayPlanBar';
import { useCourse } from '../hooks/useCourse';
import { useDailyGoal } from '../hooks/useDailyGoal';
import { doneTasks, taskIcon, taskValues } from '../lib/course';
import { useStreak, localDateString } from '../hooks/useStreak';
import type { ActivityEvent as DayEvent } from '../lib/progressApi';

type Filter = 'all' | 'correct' | 'incorrect';
type Range = 'day' | 'week';

/** How many periods the activity chart covers. */
const DAY_BUCKETS = 14;
const WEEK_BUCKETS = 12;

/**
 * One word per day, however many times it was drilled. Shared by the chart and
 * the calendar so the two can never disagree about what "5 words" means.
 */
function uniqueByWord(events: DayEvent[]): DayEvent[] {
  const seen = new Set<string>();
  return events.filter((e) => {
    const k = e.word.toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

const FILTERS: { id: Filter; labelId: string }[] = [
  { id: 'all', labelId: 'dashboard.filterAll' },
  { id: 'correct', labelId: 'dashboard.filterCorrect' },
  { id: 'incorrect', labelId: 'dashboard.filterIncorrect' },
];

/** Sunday-first week of real dates, so weekday names come from the locale.
 *  4 Jan 2026 is a Sunday. */
const WEEK_DATES = Array.from({ length: 7 }, (_, i) => new Date(2026, 0, 4 + i));
const DAY_MS = 86_400_000;

/** Local YYYY-MM-DD for an ISO timestamp — days must be the learner's, not UTC's. */
function dayKeyOf(iso: string): string {
  return localDateString(new Date(iso));
}

export function DashboardPage() {
  const intl = useIntl();
  const events = useActivity((s) => s.events);
  const loadingActivity = useActivity((s) => s.loading);
  const ensureActivity = useActivity((s) => s.ensure);
  const streak = useStreak((s) => s.count);
  const longest = useStreak((s) => s.longest);
  const course = useCourse((s) => s.course);
  const planLog = useCourse((s) => s.log);
  const ensureDays = useCourse((s) => s.ensureDays);
  const goal = useDailyGoal((s) => s.goal);

  const [filter, setFilter] = useState<Filter>('all');
  // First of the displayed month; navigation only ever moves whole months.
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });
  // The day open in the panel beside the calendar; today until one is picked.
  const [selectedDay, setSelectedDay] = useState(() => localDateString());
  const [range, setRange] = useState<Range>('day');
  const { counts: bucketCounts } = useProgressCounts();

  // The earliest instant anything on screen needs: the chart's window, or the
  // month grid being browsed, whichever reaches further back. Asked for on every
  // render — `ensure` is a no-op once the range is covered and fresh.
  const neededSince = useMemo(() => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const chart = range === 'day'
      ? startOfToday.getTime() - (DAY_BUCKETS - 1) * DAY_MS
      : startOfToday.getTime() - (startOfToday.getDay() + (WEEK_BUCKETS - 1) * 7) * DAY_MS;
    // The grid, not the month: `cells` fills its leading slots with up to six
    // real days from the month before, and those carry data worth showing.
    const grid = new Date(month.getFullYear(), month.getMonth(), 1 - month.getDay());
    return Math.min(chart, grid.getTime());
  }, [range, month]);

  useEffect(() => {
    void ensureActivity(neededSince);
  }, [ensureActivity, neededSince]);


  /** Every answer in the loaded range, bucketed by local day. */
  const eventsByDay = useMemo(() => {
    const map = new Map<string, DayEvent[]>();
    for (const ev of events) {
      const key = dayKeyOf(ev.at);
      const list = map.get(key);
      if (list) list.push(ev);
      else map.set(key, [ev]);
    }
    return map;
  }, [events]);

  /** Day key -> the events that survive the current filter, deduped by word. */
  const filteredByDay = useMemo(() => {
    const matches = (e: DayEvent) =>
      filter === 'all' || (filter === 'correct' ? e.ok : !e.ok);
    const map = new Map<string, DayEvent[]>();
    for (const [day, events] of eventsByDay) {
      const kept = events.filter(matches);
      if (kept.length === 0) continue;
      // A word drilled five times in a day is still one word on the calendar —
      // showing it five times would bury the other words studied that day.
      map.set(day, uniqueByWord(kept));
    }
    return map;
  }, [eventsByDay, filter]);

  /**
   * A full rectangle of weeks. Like Google Calendar, the leading and trailing
   * slots are filled with real days from the neighbouring months (greyed) rather
   * than left blank — a ragged grid reads as broken, and those days still carry
   * data worth seeing at a month boundary.
   */
  const cells = useMemo(() => {
    const year = month.getFullYear();
    const m = month.getMonth();
    const firstWeekday = new Date(year, m, 1).getDay();
    const daysInMonth = new Date(year, m + 1, 0).getDate();
    const rows = Math.ceil((firstWeekday + daysInMonth) / 7);
    return Array.from({ length: rows * 7 }, (_, i) => {
      const date = new Date(year, m, 1 - firstWeekday + i);
      return {
        key: localDateString(date),
        dayNum: date.getDate(),
        inMonth: date.getMonth() === m,
      };
    });
  }, [month]);

  // The plan sessions ticked off across the grid, for its marks and the drawer.
  // Days after today can't have any, so the range stops there.
  const gridFrom = cells[0].key;
  const gridTo = cells[cells.length - 1].key;
  useEffect(() => {
    if (!course) return;
    const today = localDateString();
    if (gridFrom > today) return;
    void ensureDays(gridFrom, gridTo < today ? gridTo : today);
  }, [course, gridFrom, gridTo, ensureDays]);

  const monthTotals = useMemo(() => {
    let days = 0;
    let words = 0;
    for (const [day, list] of eventsByDay) {
      if (!day.startsWith(localDateString(month).slice(0, 7))) continue;
      days++;
      words += uniqueByWord(list).length;
    }
    return { days, words };
  }, [eventsByDay, month]);

  /**
   * Distinct words studied per period, most recent last. Always unfiltered —
   * it's the headline summary, while the Viewed/Correct/Incorrect chips below
   * belong to the calendar.
   */
  const activity = useMemo(() => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const countOn = (key: string) => uniqueByWord(eventsByDay.get(key) ?? []).length;

    const buckets: { key: string; count: number; tooltip: string }[] = [];
    if (range === 'day') {
      for (let i = DAY_BUCKETS - 1; i >= 0; i--) {
        const d = new Date(startOfToday.getTime() - i * DAY_MS);
        const key = localDateString(d);
        buckets.push({
          key,
          count: countOn(key),
          tooltip: intl.formatDate(d, { month: 'short', day: 'numeric' }),
        });
      }
    } else {
      // Weeks run Sunday-to-Saturday, matching the calendar grid above.
      const thisWeekStart = new Date(startOfToday.getTime() - startOfToday.getDay() * DAY_MS);
      for (let w = WEEK_BUCKETS - 1; w >= 0; w--) {
        const start = new Date(thisWeekStart.getTime() - w * 7 * DAY_MS);
        let count = 0;
        for (let d = 0; d < 7; d++) {
          count += countOn(localDateString(new Date(start.getTime() + d * DAY_MS)));
        }
        buckets.push({
          key: localDateString(start),
          count,
          tooltip: intl.formatDate(start, { month: 'short', day: 'numeric' }),
        });
      }
    }

    const total = buckets.reduce((a, b) => a + b.count, 0);
    return {
      buckets,
      total,
      max: Math.max(1, ...buckets.map((b) => b.count)),
      // Rounded to one decimal: "6.4 a day" is honest where "6" implies exactness.
      average: Math.round((total / buckets.length) * 10) / 10,
    };
  }, [eventsByDay, range, intl]);

  const today = localDateString();
  const dayWords = uniqueByWord(eventsByDay.get(selectedDay) ?? []);
  const selected = filteredByDay.get(selectedDay) ?? [];
  const selectedSessions = doneTasks(course, goal, selectedDay, planLog[selectedDay] ?? []);
  const rightCount = dayWords.filter((e) => e.ok).length;
  const shiftMonth = (delta: number) =>
    setMonth((m) => new Date(m.getFullYear(), m.getMonth() + delta, 1));

  // The headline numbers don't follow the chart's Daily/Weekly switch: they're
  // always the last fortnight, day by day.
  const fortnight = useMemo(() => {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const days = Array.from({ length: DAY_BUCKETS }, (_, i) => {
      const key = localDateString(new Date(startOfToday.getTime() - (DAY_BUCKETS - 1 - i) * DAY_MS));
      return { key, count: uniqueByWord(eventsByDay.get(key) ?? []).length };
    });
    const total = days.reduce((a, d) => a + d.count, 0);
    const best = days.reduce((a, d) => (d.count > a.count ? d : a), days[0]);
    return { days, total, best, average: Math.round((total / DAY_BUCKETS) * 10) / 10 };
  }, [eventsByDay]);
  const lastWeek = fortnight.days.slice(-7);

  // Skipped-for-good words are out of rotation, so they're out of the total.
  const vocabTotal = bucketCounts['not-started'] + bucketCounts.struggling + bucketCounts.learning + bucketCounts.mastered;

  // How much was studied, as the cell's tint: four steps relative to the
  // learner's own daily goal, so a light day reads light for anyone.
  const heat = (n: number) =>
    n === 0 ? 'bg-bg-tertiary/60'
    : n < goal / 2 ? 'bg-accent-cyan/20'
    : n < goal ? 'bg-accent-cyan/45'
    : 'bg-accent-cyan/75';

  const card = 'rounded-2xl border-[3px] border-border bg-bg-card';
  const tileLabel = 'flex items-center gap-1.5 text-xs font-bold text-text-secondary';

  return (
    <div className="max-w-page mx-auto px-4 py-8 flex flex-col gap-5">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="flex-1 min-w-40 text-2xl font-display font-black text-text-primary">
          <FormattedMessage id="dashboard.title" />
        </h1>
        {/* How today stands, in one line — the plan itself is /plan's. */}
        <TodayPlanBar className="w-full sm:w-auto sm:min-w-96" />
      </div>

      {/* The four numbers worth knowing, each with what makes it mean
          something: a streak beside its best, a total beside its average. */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className={`${card} p-4`}>
          <p className={tileLabel}><Icon icon="lucide:flame" className="text-accent-orange" /><FormattedMessage id="dashboard.streak" /></p>
          <p className="mt-1 text-3xl font-display font-black text-accent-orange tabular-nums">
            <FormattedMessage id="dashboard.streakDays" values={{ count: streak }} />
          </p>
          <div
            className="flex gap-1 mt-2"
            role="img"
            aria-label={intl.formatMessage({ id: 'dashboard.last7' }, { count: lastWeek.filter((d) => d.count > 0).length })}
          >
            {lastWeek.map((d) => (
              <span
                key={d.key}
                title={intl.formatMessage({ id: 'dashboard.barTitle' }, { date: d.key, count: d.count })}
                className={`flex-1 h-2 rounded-full ${d.count > 0 ? 'bg-accent-orange' : d.key === today ? 'bg-accent-orange/25' : 'bg-bg-tertiary'}`}
              />
            ))}
          </div>
          <p className="mt-2 text-xs text-text-secondary"><FormattedMessage id="dashboard.bestEver" values={{ count: longest }} /></p>
        </div>

        <div className={`${card} p-4`}>
          <p className={tileLabel}><Icon icon="lucide:book-open" className="text-accent-cyan" /><FormattedMessage id="dashboard.wordsLastDays" values={{ count: DAY_BUCKETS }} /></p>
          <p className="mt-1 text-3xl font-display font-black text-accent-cyan tabular-nums">{fortnight.total}</p>
          <p className="mt-2 text-xs text-text-secondary">
            {loadingActivity && fortnight.total === 0
              ? intl.formatMessage({ id: 'dashboard.loading' })
              : intl.formatMessage({ id: 'dashboard.perDayAverage' }, { average: fortnight.average })}
          </p>
        </div>

        <div className={`${card} p-4`}>
          <p className={tileLabel}><Icon icon="lucide:trophy" className="text-accent-yellow" /><FormattedMessage id="dashboard.bestDay" /></p>
          <p className="mt-1 text-3xl font-display font-black text-text-primary tabular-nums">{fortnight.best.count}</p>
          <p className="mt-2 text-xs text-text-secondary">
            {fortnight.best.count > 0
              ? intl.formatMessage({ id: 'dashboard.bestDayOn' }, { date: intl.formatDate(new Date(`${fortnight.best.key}T00:00:00`), { weekday: 'short', day: 'numeric', month: 'short' }) })
              : intl.formatMessage({ id: 'dashboard.bestDayNone' })}
          </p>
        </div>

        <div className={`${card} p-4`}>
          <p className={tileLabel}><Icon icon="lucide:sparkles" className="text-accent-green" /><FormattedMessage id="dashboard.mastered" /></p>
          <p className="mt-1 text-3xl font-display font-black text-accent-green tabular-nums">{bucketCounts.mastered}</p>
          <div className="mt-2 h-2 rounded-full bg-bg-tertiary overflow-hidden">
            <div className="h-full bg-accent-green" style={{ width: `${vocabTotal ? (bucketCounts.mastered / vocabTotal) * 100 : 0}%` }} />
          </div>
          <p className="mt-2 text-xs text-text-secondary"><FormattedMessage id="dashboard.ofWords" values={{ count: vocabTotal }} /></p>
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="flex flex-col gap-5 min-w-0">
          {/* Bars, not a line — daily counts are discrete events, and a line
              would imply a continuous quantity. The dashed rule is the average,
              so a day reads as above or below the learner's own norm. */}
          <section className={`${card} p-5`}>
            <div className="flex items-center justify-between gap-3 mb-3">
              <h2 className="text-base font-display font-extrabold text-text-primary">
                <FormattedMessage id={range === 'day' ? 'dashboard.wordsPerDay' : 'dashboard.wordsPerWeek'} />
              </h2>
              <div role="radiogroup" aria-label={intl.formatMessage({ id: 'dashboard.rangeLabel' })} className="inline-flex rounded-full bg-bg-tertiary p-0.5">
                {(['day', 'week'] as const).map((r) => (
                  <button
                    key={r}
                    role="radio"
                    aria-checked={range === r}
                    onClick={() => setRange(r)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                      range === r ? 'bg-bg-card text-text-primary shadow-sm' : 'text-text-muted hover:text-text-secondary'
                    }`}
                  >
                    <FormattedMessage id={r === 'day' ? 'dashboard.daily' : 'dashboard.weekly'} />
                  </button>
                ))}
              </div>
            </div>
            <div className="relative flex items-end gap-0.5 sm:gap-1 h-28 border-b-2 border-border">
              {activity.total > 0 && (
                <div
                  className="pointer-events-none absolute inset-x-0 border-t-2 border-dashed border-border-light/70"
                  style={{ bottom: `${(activity.average / activity.max) * 100}%` }}
                >
                  <span className="absolute right-0 -top-5 px-1 rounded bg-bg-card text-[10px] font-bold text-text-secondary tabular-nums">
                    <FormattedMessage id="dashboard.average" values={{ average: activity.average }} />
                  </span>
                </div>
              )}
              {activity.buckets.map((b) => (
                <div
                  key={b.key}
                  title={intl.formatMessage({ id: 'dashboard.barTitle' }, { date: b.tooltip, count: b.count })}
                  className="flex-1 h-full flex items-end min-w-0"
                >
                  <div
                    className={`w-full rounded-t transition-[height] ${b.count > 0 ? 'bg-accent-cyan' : 'bg-bg-tertiary'}`}
                    // Empty periods keep a stub so the baseline reads as a row.
                    style={{ height: b.count > 0 ? `${Math.max((b.count / activity.max) * 100, 6)}%` : '3px' }}
                  />
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-1.5 text-[10px] text-text-muted">
              <span>{activity.buckets[0]?.tooltip}</span>
              <span>{activity.buckets[activity.buckets.length - 1]?.tooltip}</span>
            </div>
          </section>

          {/* The month as a heat map: tint for how much was answered, purple
              dots for the plan sessions done. The chosen day opens beside it
              rather than over it, so the month stays readable. */}
          <section className={`${card} p-5 flex flex-col md:flex-row gap-5`}>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-display font-extrabold text-text-primary">
                  {intl.formatDate(month, { month: 'long', year: 'numeric' })}
                </h2>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => { setMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1)); setSelectedDay(today); }}
                    className="px-2.5 py-1 rounded-full bg-bg-tertiary text-[11px] font-bold text-text-secondary hover:text-text-primary cursor-pointer"
                  >
                    <FormattedMessage id="dashboard.today" />
                  </button>
                  <button
                    onClick={() => shiftMonth(-1)}
                    aria-label={intl.formatMessage({ id: 'dashboard.prevMonth' })}
                    className="w-8 h-8 rounded-full bg-bg-tertiary text-text-secondary flex items-center justify-center hover:text-text-primary cursor-pointer"
                  >
                    <Icon icon="lucide:chevron-left" />
                  </button>
                  <button
                    onClick={() => shiftMonth(1)}
                    aria-label={intl.formatMessage({ id: 'dashboard.nextMonth' })}
                    className="w-8 h-8 rounded-full bg-bg-tertiary text-text-secondary flex items-center justify-center hover:text-text-primary cursor-pointer"
                  >
                    <Icon icon="lucide:chevron-right" />
                  </button>
                </div>
              </div>
              <p className="text-xs text-text-secondary mb-3">
                <FormattedMessage id="dashboard.monthTotals" values={{ days: monthTotals.days, words: monthTotals.words }} />
              </p>

              <div className="grid grid-cols-7 gap-1 mb-1">
                {WEEK_DATES.map((d, i) => (
                  <span key={i} className="text-center text-[10px] font-bold uppercase text-text-muted">
                    {intl.formatDate(d, { weekday: 'narrow' })}
                  </span>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {cells.map((cell) => {
                  const words = uniqueByWord(eventsByDay.get(cell.key) ?? []).length;
                  const sessions = planLog[cell.key]?.length ?? 0;
                  const future = cell.key > today;
                  const isSelected = cell.key === selectedDay;
                  return (
                    <button
                      key={cell.key}
                      disabled={future}
                      onClick={() => setSelectedDay(cell.key)}
                      aria-pressed={isSelected}
                      aria-label={`${intl.formatMessage({ id: 'dashboard.cellLabel' }, { date: cell.key, count: words })}${
                        sessions ? `, ${intl.formatMessage({ id: 'dashboard.sessionsDone' }, { count: sessions })}` : ''
                      }`}
                      className={`h-11 sm:h-12 rounded-lg flex flex-col items-center justify-center gap-0.5 transition-colors ${
                        future ? 'text-text-muted/40 cursor-default' : `${heat(words)} text-text-primary hover:ring-2 hover:ring-border-light cursor-pointer`
                      } ${cell.inMonth ? '' : 'opacity-40'} ${
                        isSelected ? 'ring-[3px] ring-text-primary' : cell.key === today ? 'outline-2 outline-dashed outline-accent-cyan -outline-offset-2' : ''
                      }`}
                    >
                      <span className="text-xs font-extrabold tabular-nums leading-none">{cell.dayNum}</span>
                      {sessions > 0 && (
                        <span className="flex gap-0.5">
                          {Array.from({ length: Math.min(sessions, 4) }, (_, i) => (
                            <span key={i} className="w-1 h-1 rounded-full bg-accent-purple" />
                          ))}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-1.5 mt-3 text-[11px] text-text-secondary">
                <FormattedMessage id="dashboard.legendFewer" />
                {[0, 1, goal - 1, goal].map((n, i) => <span key={i} className={`w-3.5 h-3.5 rounded ${heat(n)}`} />)}
                <FormattedMessage id="dashboard.legendMore" />
                <span className="ml-3 w-1.5 h-1.5 rounded-full bg-accent-purple" />
                <FormattedMessage id="dashboard.legendSession" />
              </div>
            </div>

            <aside className="md:w-64 shrink-0 rounded-xl bg-bg-secondary p-4 flex flex-col min-w-0">
              <h3 className="text-sm font-display font-extrabold text-text-primary">
                {selectedDay === today
                  ? intl.formatMessage({ id: 'dashboard.today' })
                  : intl.formatDate(new Date(`${selectedDay}T00:00:00`), { weekday: 'short', month: 'short', day: 'numeric' })}
              </h3>
              <p className="text-xs text-text-secondary mb-3">
                {dayWords.length > 0
                  ? intl.formatMessage({ id: 'dashboard.dayRightWrong' }, { count: dayWords.length, right: rightCount, wrong: dayWords.length - rightCount })
                  : intl.formatMessage({ id: selectedSessions.length ? 'dashboard.dayNoWords' : 'dashboard.dayEmpty' })}
              </p>

              {selectedSessions.length > 0 && (
                <div className="mb-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-accent-purple mb-1.5">
                    <FormattedMessage id="dashboard.planSessions" />
                  </p>
                  <ul className="flex flex-col gap-1.5">
                    {selectedSessions.map((t) => (
                      <li key={t.key} className="flex items-center gap-2 text-sm text-text-primary">
                        <Icon icon="lucide:circle-check" className="text-accent-green shrink-0" />
                        <span className="flex-1 min-w-0 font-bold"><FormattedMessage id={t.labelId} values={taskValues(t)} /></span>
                        <Icon icon={taskIcon(t)} className="text-text-muted shrink-0" />
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {dayWords.length > 0 && (
                <>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-accent-cyan">
                      <FormattedMessage id="dashboard.words" />
                    </p>
                    <div role="radiogroup" aria-label={intl.formatMessage({ id: 'dashboard.filterLabel' })} className="inline-flex rounded-full bg-bg-tertiary p-0.5">
                      {FILTERS.map((f) => (
                        <button
                          key={f.id}
                          role="radio"
                          aria-checked={filter === f.id}
                          onClick={() => setFilter(f.id)}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-colors cursor-pointer ${
                            filter === f.id ? 'bg-bg-card text-text-primary shadow-sm' : 'text-text-muted hover:text-text-secondary'
                          }`}
                        >
                          <FormattedMessage id={f.labelId} />
                        </button>
                      ))}
                    </div>
                  </div>
                  {selected.length === 0 ? (
                    <p className="text-xs text-text-muted">
                      <FormattedMessage id={filter === 'correct' ? 'dashboard.dayNoCorrect' : 'dashboard.dayNoIncorrect'} />
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5 max-h-60 overflow-y-auto">
                      {selected.map((e) => (
                        <Link
                          key={e.word}
                          to={`/?word=${encodeURIComponent(e.word)}`}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${
                            e.ok ? 'bg-accent-green/10 text-accent-green' : 'bg-accent-red/10 text-accent-red'
                          }`}
                        >
                          {/* A mark, not just a colour: right vs wrong must
                              survive colour blindness. */}
                          <Icon icon={e.ok ? 'lucide:check' : 'lucide:x'} className="text-[11px]" />
                          {e.word}
                        </Link>
                      ))}
                    </div>
                  )}
                </>
              )}
            </aside>
          </section>
        </div>

        {/* State rather than activity: where the words stand, and where the
            learner stands against everyone else. */}
        <div className="flex flex-col gap-5 min-w-0">
          <MasteryBar />
          <Leaderboard />
        </div>
      </div>
    </div>
  );
}
