import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useCourse } from '../../hooks/useCourse';
import { useDailyGoal } from '../../hooks/useDailyGoal';
import { useVocabularyStore } from '../../hooks/useVocabulary';
import { useCollections } from '../../hooks/useCollections';
import { useAuth } from '../../hooks/useAuth';
import { usePushNotifications } from '../../hooks/usePushNotifications';
import { localDateString } from '../../hooks/useStreak';
import { formatTime, MAX_REMINDER_TIMES, SLOT_MINUTES } from '../../lib/push';
import {
  bandToCefr, CEFR, cefrOfCollection, currentStage, everydayTarget, examOutlook, tasksPerDay, IELTS_BANDS, MAX_SESSIONS, minutesFor, planStages, presetOf, PRESETS, sessionsOf,
  type Cefr, type CourseChoice, type CourseId,
} from '../../lib/course';
import { LevelPicker } from '../LevelPicker';
import { MenuItem, Pill } from './Pill';

type Open = 'course' | 'level' | 'date' | 'amount' | 'days' | 'remind' | null;

/** Monday first — how a week reads in both languages here. */
const WEEK = [1, 2, 3, 4, 5, 6, 0];
const WEEKDAYS = [1, 2, 3, 4, 5];
const TOP_BAND = IELTS_BANDS[IELTS_BANDS.length - 1];
/** One-tap reminder times: morning, midday, after work, evening. */
const QUICK_TIMES = [7 * 60, 12 * 60, 18 * 60, 21 * 60];
const DAY_MINUTES = 24 * 60;

/** The next free half-hour slot from `t` in `dir`, round the clock. */
function shiftSlot(t: number, dir: 1 | -1, taken: number[]): number {
  let n = t;
  do n = (n + dir * SLOT_MINUTES + DAY_MINUTES) % DAY_MINUTES;
  while (taken.includes(n) && n !== t);
  return n;
}
const MAX_WORDS = 60;

/**
 * The plan as one sentence — "I'm preparing for IELTS 7.5 by 15 March,
 * studying 20 min a day on weekdays" — where each highlighted part opens a
 * small menu to change it. Every common setting is one tap from the plan
 * itself, with no settings screen; activities and saying words aloud have
 * their own card beside it.
 */
export function PlanSentence({ course }: { course: CourseChoice }) {
  const intl = useIntl();
  const [open, setOpen] = useState<Open>(null);
  const close = useCallback(() => setOpen(null), []);
  const setCourse = useCourse((s) => s.setCourse);
  const goal = useDailyGoal((s) => s.goal);
  const setGoal = useDailyGoal((s) => s.setGoal);
  const progress = useVocabularyStore((s) => s.progress);
  const setActive = useCollections((s) => s.setActive);
  const [testing, setTesting] = useState(false);
  const today = localDateString();
  const stages = planStages(course, progress);
  const outlook = examOutlook(course, stages, goal, today);

  const pill = (id: Exclude<Open, null>, label: ReactNode, body: ReactNode, dashed?: boolean) => (
    <Pill label={label} open={open === id} onOpen={() => setOpen(id)} onClose={close} dashed={dashed}>{body}</Pill>
  );

  const sessions = sessionsOf(course, goal);
  const minutes = minutesFor({ words: goal, sessions });
  const setAmount = (words: number, s: number) => {
    setGoal(words);
    // Nothing stored when it's what the goal implies anyway, so an older
    // client — and the reminder before its next deploy — reads the same plan.
    const { sessions: _, ...base } = course;
    setCourse(s === tasksPerDay(words) ? base : { ...base, sessions: s });
  };

  const days = course.days;
  const setDays = (next: number[]) => {
    const { days: _, ...base } = course;
    setCourse(next.length === 7 ? base : { ...base, days: [...next].sort((a, b) => a - b) });
  };
  const toggleDay = (d: number) => {
    const now = days ?? WEEK;
    const next = now.includes(d) ? now.filter((x) => x !== d) : [...now, d];
    if (next.length) setDays(next);
  };
  const daysLabel = !days
    ? intl.formatMessage({ id: 'plan.days.every' })
    : days.join() === WEEKDAYS.join()
      ? intl.formatMessage({ id: 'plan.days.weekdays' })
      : WEEK.filter((d) => days.includes(d)).map((d) => weekdayName(intl.locale, d, 'short')).join(', ');

  // A new course or level moves the flash cards to the band the plan now
  // starts on. The day count, activities and days carry over: they're the
  // learner's, not the course's. A test date belongs to IELTS alone.
  const change = (next: CourseChoice) => {
    setCourse(next);
    setActive(currentStage(planStages(next, progress)).collectionId);
    close();
  };
  const pickCourse = (id: CourseId, band?: string) => {
    const { band: _b, examDate, ...base } = course;
    change(id === 'ielts'
      ? { ...base, id, band, target: bandToCefr(band ?? '6.5'), ...(examDate ? { examDate } : {}) }
      : { ...base, id, target: everydayTarget(course.level) });
  };
  const ahead = course.id === 'ielts' && CEFR.indexOf(course.level) > CEFR.indexOf(course.target);
  const pickLevel = (level: Cefr) =>
    change({ ...course, level, target: course.id === 'ielts' ? course.target : everydayTarget(level) });

  const courseLabel = course.id === 'ielts'
    ? `IELTS ${course.band}`
    : intl.formatMessage({ id: 'plan.course.everydayInline' });
  const chip = (on: boolean) =>
    `min-w-11 h-11 px-3 rounded-xl font-black tabular-nums ${on ? 'bg-accent-purple text-white' : 'bg-bg-tertiary text-text-primary hover:bg-bg-hover'}`;

  const coursePill = pill('course', courseLabel, (
    <div className="flex flex-col gap-1">
      <MenuItem selected={course.id === 'everyday'} onClick={() => pickCourse('everyday')}>
        <Icon icon="lucide:messages-square" className="text-lg shrink-0" />
        <span className="flex-1">
          <span className="block font-black"><FormattedMessage id="course.everyday.name" /></span>
          <span className="block text-xs opacity-80"><FormattedMessage id="plan.course.everydayHint" /></span>
        </span>
        {course.id === 'everyday' && <Icon icon="lucide:check" className="text-lg" />}
      </MenuItem>
      <div className={`rounded-xl px-3 py-2.5 ${course.id === 'ielts' ? 'bg-accent-purple/10' : ''}`}>
        <p className={`flex items-center gap-2 font-black ${course.id === 'ielts' ? 'text-accent-purple' : ''}`}>
          <Icon icon="lucide:graduation-cap" className="text-lg shrink-0" />
          <span className="flex-1">IELTS</span>
        </p>
        <p className="mt-0.5 mb-2 text-xs text-text-muted"><FormattedMessage id="plan.course.band" /></p>
        <div className="flex flex-wrap gap-1.5">
          {IELTS_BANDS.map((b) => (
            <button
              key={b}
              type="button"
              aria-pressed={course.id === 'ielts' && course.band === b}
              onClick={() => pickCourse('ielts', b)}
              className={chip(course.id === 'ielts' && course.band === b)}
            >
              {b}
            </button>
          ))}
        </div>
      </div>
    </div>
  ));

  const levelPill = pill('level', course.level, (
    <div className="flex flex-col gap-2 p-1">
      <p className="px-1 text-xs font-bold uppercase tracking-wide text-text-muted"><FormattedMessage id="plan.level.title" /></p>
      <div className="grid grid-cols-6 gap-1">
        {CEFR.map((c) => (
          <button key={c} type="button" aria-pressed={course.level === c} onClick={() => pickLevel(c)} className={`${chip(course.level === c)} min-w-0 px-0`}>
            {c}
          </button>
        ))}
      </div>
      <p className="px-1 text-xs text-text-muted">
        {course.id === 'ielts'
          ? <FormattedMessage id="plan.level.needs" values={{ band: course.band, target: course.target }} />
          : <FormattedMessage id="plan.level.path" values={{ from: course.level, to: course.target }} />}
      </p>
      <button
        type="button"
        onClick={() => { close(); setTesting(true); }}
        className="flex items-center justify-center gap-2 h-11 rounded-xl bg-accent-cyan/15 font-black text-accent-cyan hover:bg-accent-cyan/25"
      >
        <Icon icon="lucide:target" /> <FormattedMessage id="plan.level.test" />
      </button>
    </div>
  ));

  const datePill = pill(
    'date',
    course.examDate
      ? intl.formatDate(`${course.examDate}T00:00:00`, { day: 'numeric', month: 'long' })
      : intl.formatMessage({ id: 'plan.date.none' }),
    (
      <div className="flex flex-col gap-2 p-1">
        <label className="flex flex-col gap-1.5 px-1">
          <span className="text-xs font-bold uppercase tracking-wide text-text-muted"><FormattedMessage id="plan.date.title" /></span>
          <input
            type="date"
            min={today}
            value={course.examDate ?? ''}
            onChange={(e) => {
              const { examDate: _, ...base } = course;
              setCourse(e.target.value ? { ...base, examDate: e.target.value } : base);
            }}
            className="h-11 px-3 rounded-xl border-2 border-border bg-bg-primary font-bold text-text-primary"
          />
        </label>
        {course.examDate && (
          <MenuItem muted onClick={() => { const { examDate: _, ...base } = course; setCourse(base); close(); }}>
            <FormattedMessage id="plan.date.clear" />
          </MenuItem>
        )}
      </div>
    ),
    !course.examDate,
  );

  const preset = presetOf({ words: goal, sessions });
  const amountPill = pill('amount', <FormattedMessage id="plan.amount.min" values={{ n: minutes }} />, (
    <div className="flex flex-col gap-1">
      {PRESETS.map((p) => (
        <MenuItem key={p.id} selected={preset === p.id} onClick={() => { setAmount(p.words, p.sessions); close(); }}>
          <span className="flex-1">
            <span className="block font-black"><FormattedMessage id={`plan.amount.${p.id}`} /></span>
            <span className="block text-xs opacity-80">
              <FormattedMessage id="plan.amount.detail" values={{ words: p.words, sessions: p.sessions, min: minutesFor(p) }} />
            </span>
          </span>
          {preset === p.id && <Icon icon="lucide:check" className="text-lg" />}
        </MenuItem>
      ))}
      <div className="mt-1 pt-2 border-t-2 border-border/60 flex flex-col gap-2 px-2 pb-1">
        <p className="text-xs font-bold uppercase tracking-wide text-text-muted"><FormattedMessage id="plan.amount.custom" /></p>
        <Stepper
          label={intl.formatMessage({ id: 'plan.amount.words' })}
          value={goal}
          onChange={(n) => setAmount(n, sessions)}
          min={5}
          max={MAX_WORDS}
          step={5}
        />
        <Stepper
          label={intl.formatMessage({ id: 'plan.amount.sessions' })}
          value={sessions}
          onChange={(n) => setAmount(goal, n)}
          min={0}
          max={MAX_SESSIONS}
          step={1}
        />
      </div>
    </div>
  ));

  const daysPill = pill('days', daysLabel, (
    <div className="flex flex-col gap-2 p-1">
      <p className="px-1 text-xs font-bold uppercase tracking-wide text-text-muted"><FormattedMessage id="plan.days.title" /></p>
      <div className="flex justify-between gap-1">
        {WEEK.map((d) => {
          const on = !days || days.includes(d);
          return (
            <button
              key={d}
              type="button"
              aria-pressed={on}
              aria-label={weekdayName(intl.locale, d, 'long')}
              onClick={() => toggleDay(d)}
              className={`w-9 h-9 rounded-full text-xs font-black ${on ? 'bg-accent-purple text-white' : 'bg-bg-tertiary text-text-muted hover:bg-bg-hover'}`}
            >
              {weekdayName(intl.locale, d, 'narrow')}
            </button>
          );
        })}
      </div>
      <div className="flex gap-1.5">
        <button type="button" onClick={() => setDays(WEEK)} className="flex-1 h-10 rounded-xl bg-bg-tertiary text-xs font-bold hover:bg-bg-hover">
          <FormattedMessage id="plan.days.every" />
        </button>
        <button type="button" onClick={() => setDays(WEEKDAYS)} className="flex-1 h-10 rounded-xl bg-bg-tertiary text-xs font-bold hover:bg-bg-hover">
          <FormattedMessage id="plan.days.weekdays" />
        </button>
      </div>
      <p className="px-1 text-xs text-text-muted"><FormattedMessage id="plan.days.hint" /></p>
    </div>
  ));

  const values = { course: coursePill, level: levelPill, date: datePill, amount: amountPill, days: daysPill };

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-bold uppercase tracking-wide text-text-muted"><FormattedMessage id="plan.s.hint" /></p>
      {/* Not a heading or a <p>: it's mostly controls, and their menus are blocks. */}
      <div className="text-xl sm:text-2xl font-bold leading-[1.9] text-text-primary">
        <FormattedMessage id={course.id === 'ielts' ? 'plan.s.ielts' : 'plan.s.everyday'} values={values} />
      </div>
      {/* A learner already past what their band needs (C2 aiming at 6.0) gets
          the band's words as review — say so, and offer a goal that stretches. */}
      {ahead && (
        <p className="text-sm font-bold text-accent-orange">
          <FormattedMessage id="plan.level.ahead" values={{ level: course.level, band: course.band, target: course.target }} />
          {course.band !== TOP_BAND && (
            <button type="button" onClick={() => pickCourse('ielts', TOP_BAND)} className="ml-2 underline underline-offset-2 hover:no-underline">
              <FormattedMessage id="plan.level.aim" values={{ band: TOP_BAND }} />
            </button>
          )}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        {outlook && (
          outlook.spare >= 0 ? (
            <span className="font-bold text-accent-green">
              <FormattedMessage
                id="plan.s.ready"
                values={{ finish: intl.formatDate(`${outlook.finish}T00:00:00`, { day: 'numeric', month: 'short' }), n: outlook.spare }}
              />
            </span>
          ) : (
            <span className="font-bold text-accent-orange">
              <FormattedMessage id="plan.s.late" values={{ finish: intl.formatDate(`${outlook.finish}T00:00:00`, { day: 'numeric', month: 'short' }) }} />
              {outlook.needed <= 100 && (
                <button type="button" onClick={() => setGoal(outlook.needed)} className="ml-2 underline underline-offset-2 hover:no-underline">
                  <FormattedMessage id="plan.s.useNeeded" values={{ n: outlook.needed }} />
                </button>
              )}
            </span>
          )
        )}
        <Reminder open={open === 'remind'} onOpen={() => setOpen('remind')} onClose={close} />
      </div>
      {testing && (
        <LevelTestDialog
          onClose={() => setTesting(false)}
          onDone={(level) => { setTesting(false); pickLevel(level); }}
        />
      )}
    </div>
  );
}

/** The "tap the words you know" test over the plan; its result becomes the starting level. */
function LevelTestDialog({ onClose, onDone }: { onClose: () => void; onDone: (level: Cefr) => void }) {
  const intl = useIntl();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return createPortal(
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={intl.formatMessage({ id: 'plan.level.test' })}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto card-game border-accent-cyan px-5 pb-5 pt-14 sm:px-6 sm:pb-6"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={intl.formatMessage({ id: 'plan.level.close' })}
          className="absolute top-3 right-3 w-11 h-11 rounded-full flex items-center justify-center text-text-muted hover:bg-bg-hover hover:text-text-primary"
        >
          <Icon icon="lucide:x" className="text-xl" />
        </button>
        <LevelPicker onDone={(r) => onDone(cefrOfCollection(r.collectionId) ?? 'A1')} />
      </div>
    </div>,
    document.body,
  );
}

/**
 * The next reminder by the learner's own clock — "Next reminder 11:00 AM",
 * "…tomorrow 8:00 AM", "…Monday 8:00 AM" — turned on, retimed or off right
 * from the plan; the rest stays in Profile.
 */
function Reminder({ open, onOpen, onClose }: { open: boolean; onOpen: () => void; onClose: () => void }) {
  const intl = useIntl();
  const { user } = useAuth();
  const push = usePushNotifications(user?.id);
  // Re-read the clock each minute, so the label moves on once a reminder has rung.
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(id);
  }, []);
  const on = push.status === 'granted' && push.enabled;
  // Not until it's known, so it doesn't flash "No reminder" first.
  if (push.status === 'loading') return null;
  const label = on
    ? nextReminderLabel(intl, now, push.times, push.days)
    : <FormattedMessage id="plan.s.reminderOff" />;

  return (
    <span className="text-text-muted font-bold">
      <Pill label={label} open={open} onOpen={onOpen} onClose={onClose} dashed={!on}>
        <div className="flex flex-col gap-2 p-1">
          {!user ? (
            <p className="px-2 py-1 text-text-muted"><FormattedMessage id="plan.remind.signIn" /></p>
          ) : push.status === 'unsupported' || push.status === 'ios-needs-install' || push.status === 'denied' ? (
            <p className="px-2 py-1 text-text-muted"><FormattedMessage id="plan.remind.unavailable" /></p>
          ) : !on ? (
            <button
              type="button"
              disabled={push.busy}
              onClick={() => void (push.status === 'granted' ? push.toggle() : push.enable())}
              className="h-11 rounded-xl bg-accent-purple text-white font-black disabled:opacity-60"
            >
              <FormattedMessage id="plan.remind.turnOn" />
            </button>
          ) : (
            <>
              <p className="px-1 text-xs font-bold uppercase tracking-wide text-text-muted"><FormattedMessage id="plan.remind.at" /></p>
              {/* Each time nudged half an hour at a time, the way the plan's
                  other amounts are set; the quick picks below make the big
                  jumps. (A native time field or dropdown looked foreign here,
                  and a field saved on every keystroke and lost its place.) */}
              {push.times.map((t) => (
                <div key={t} className="flex items-center gap-1 rounded-xl bg-bg-tertiary p-1">
                  <button
                    type="button"
                    onClick={() => void push.updateTime(t, shiftSlot(t, -1, push.times))}
                    aria-label={intl.formatMessage({ id: 'plan.remind.earlier' }, { time: formatTime(t) })}
                    className="w-10 h-10 rounded-lg text-lg font-black text-text-secondary hover:bg-bg-card"
                  >−</button>
                  <span className="flex-1 text-center text-base font-black tabular-nums text-text-primary">{formatTime(t)}</span>
                  <button
                    type="button"
                    onClick={() => void push.updateTime(t, shiftSlot(t, 1, push.times))}
                    aria-label={intl.formatMessage({ id: 'plan.remind.later' }, { time: formatTime(t) })}
                    className="w-10 h-10 rounded-lg text-lg font-black text-text-secondary hover:bg-bg-card"
                  >+</button>
                  {push.times.length > 1 && (
                    <button
                      type="button"
                      onClick={() => void push.removeTime(t)}
                      aria-label={intl.formatMessage({ id: 'profile.removeReminderAria' }, { time: formatTime(t) })}
                      className="w-10 h-10 rounded-lg flex items-center justify-center text-text-muted hover:bg-bg-card hover:text-text-primary"
                    >
                      <Icon icon="lucide:x" />
                    </button>
                  )}
                </div>
              ))}
              {push.times.length < MAX_REMINDER_TIMES && QUICK_TIMES.some((q) => !push.times.includes(q)) && (
                <div className="flex flex-col gap-1.5 px-1 pt-1">
                  <p className="text-xs font-bold uppercase tracking-wide text-text-muted"><FormattedMessage id="plan.remind.add" /></p>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_TIMES.filter((q) => !push.times.includes(q)).map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => void push.addTime(q)}
                        className="h-9 px-3 rounded-full border-2 border-accent-purple/40 text-xs font-black text-accent-purple hover:bg-accent-purple/10"
                      >
                        + {formatTime(q)}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <MenuItem muted onClick={() => { void push.toggle(); onClose(); }}>
                <FormattedMessage id="plan.remind.off" />
              </MenuItem>
            </>
          )}
          <Link to="/profile" onClick={onClose} className="px-3 py-2 rounded-xl text-xs font-bold text-accent-purple hover:bg-bg-tertiary">
            <FormattedMessage id="plan.remind.more" />
          </Link>
        </div>
      </Pill>
    </span>
  );
}

/** The first reminder still to come: today's next time, else the first time on the next reminder day. */
function nextReminderLabel(intl: ReturnType<typeof useIntl>, now: Date, times: number[], days: number[]) {
  const sorted = [...times].sort((a, b) => a - b);
  const minute = now.getHours() * 60 + now.getMinutes();
  for (let offset = 0; offset < 8; offset++) {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    if (!days.includes(date.getDay())) continue;
    const t = offset === 0 ? sorted.find((x) => x > minute) : sorted[0];
    if (t === undefined) continue;
    const time = formatTime(t);
    if (offset === 0) return intl.formatMessage({ id: 'plan.s.reminderToday' }, { time });
    if (offset === 1) return intl.formatMessage({ id: 'plan.s.reminderTomorrow' }, { time });
    return intl.formatMessage({ id: 'plan.s.reminderOn' }, { time, day: intl.formatDate(date, { weekday: 'long' }) });
  }
  return intl.formatMessage({ id: 'plan.s.reminderOff' });
}

function Stepper({ label, value, onChange, min, max, step }: {
  label: string; value: number; onChange: (n: number) => void; min: number; max: number; step: number;
}) {
  const intl = useIntl();
  const btn = 'w-10 h-10 rounded-xl bg-bg-tertiary text-lg font-black hover:bg-bg-hover disabled:opacity-40';
  return (
    <div className="flex items-center gap-2">
      <span className="flex-1 text-sm font-bold">{label}</span>
      <button
        type="button"
        className={btn}
        disabled={value <= min}
        aria-label={intl.formatMessage({ id: 'plan.amount.less' }, { what: label })}
        onClick={() => onChange(Math.max(min, value - step))}
      >−</button>
      <span className="w-8 text-center font-black tabular-nums">{value}</span>
      <button
        type="button"
        className={btn}
        disabled={value >= max}
        aria-label={intl.formatMessage({ id: 'plan.amount.more' }, { what: label })}
        onClick={() => onChange(Math.min(max, value + step))}
      >+</button>
    </div>
  );
}

/** A weekday's name; 2017-01-01 was a Sunday, so day N is the Nth of that month. */
function weekdayName(locale: string, d: number, style: 'narrow' | 'short' | 'long') {
  return new Date(2017, 0, 1 + d).toLocaleDateString(locale, { weekday: style });
}
