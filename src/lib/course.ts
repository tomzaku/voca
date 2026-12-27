// Courses — the goal a learner picks at onboarding, and the plan that follows
// from it. Only the choice is stored (the `course` setting); everything else
// here is derived, so the plan can be retuned without touching anyone's data.
//
// A plan is two things:
//   - stages: the CEFR word bands between where the learner starts and where
//     they're aiming, each with how much of it they've already seen
//   - today's tasks: the day's words, plus a rotating handful of listening /
//     speaking / writing / grammar sessions drawn from the course

import { CEFR_WORDS } from '../data/cefrWords';
import type { WordProgress } from '../types';
import {
  actOf, addDays, ADJUST_DAYS, CATALOG, cleanDate, daysBetween, isStudyDay, MAX_SESSIONS, MISTAKES_KEY, planOptions, poolFor,
  scheduledTasks, SKILLS, studyDaysBetween, tasksPerDay,
  DEFAULT_SAY_SHARE, SAY_KEY, SAY_PASS, SAY_SHARES, sayCount,
  type Act, type Acts, type Adjust, type CourseId, type DayChange, type Focus, type FocusLevel, type Skill, type TaskSpec,
} from '../../supabase/functions/_shared/coursePlan.ts';

export type { Act, Acts, CourseId, Focus, FocusLevel };
export { CATALOG, isStudyDay, MAX_SESSIONS, MISTAKES_KEY, SKILLS, DEFAULT_SAY_SHARE, SAY_KEY, SAY_PASS, SAY_SHARES, sayCount, studyDaysBetween };
export const CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
export type Cefr = (typeof CEFR)[number];

/** Which IELTS they're sitting. Writing Task 1 is a report on data in one, a letter in the other. */
export const IELTS_PAPERS = ['academic', 'general'] as const;
export type IeltsPaper = (typeof IELTS_PAPERS)[number];

/** What's stored — the learner's answers to the onboarding questions. */
export interface CourseChoice {
  id: CourseId;
  /** Where they started. */
  level: Cefr;
  /** The band whose words finish the course. */
  target: Cefr;
  /** IELTS only — the overall band they're aiming for. */
  band?: string;
  /** IELTS only — absent means it hasn't been asked, which reads as Academic. */
  paper?: IeltsPaper;
  /** Local YYYY-MM-DD the course began. */
  startedOn: string;
  /** Skills turned off or up — absent means the course as designed. */
  focus?: Focus;
  /** Share of the day's words to say aloud (SAY_SHARES) — absent means DEFAULT_SAY_SHARE, 0 off. */
  say?: number;
  /** Activities turned off or up, one by one — once set, they replace `focus`. */
  acts?: Acts;
  /** Study weekdays, 0 = Sunday — absent means every day. */
  days?: number[];
  /** Practice sessions a day — absent means tasksPerDay(goal). */
  sessions?: number;
  /** IELTS only — the test day, YYYY-MM-DD. */
  examDate?: string;
  /** Recent days' one-off changes: tasks skipped, swapped or moved. */
  adjust?: Adjust;
}

export const COURSES: CourseId[] = ['everyday', 'ielts'];
export const IELTS_BANDS = ['5.0', '5.5', '6.0', '6.5', '7.0', '7.5', '8.0', '8.5', '9.0'] as const;

/**
 * The vocabulary band an IELTS score needs — the published CEFR alignment,
 * rounded to the band that covers it: 5.0 is B1, 5.5–6.5 B2, 7.0–8.0 C1,
 * 8.5+ C2 — the top bands, so a C2 learner has a goal that still stretches.
 */
export function bandToCefr(band: string): Cefr {
  const n = Number(band);
  if (n < 5.5) return 'B1';
  if (n < 7) return 'B2';
  if (n < 8.5) return 'C1';
  return 'C2';
}

/** The lowest IELTS band whose words are `target`'s. */
export function bandFor(target: Cefr): string {
  return IELTS_BANDS.find((b) => bandToCefr(b) === target) ?? '6.5';
}

/** Everyday English aims one band above where you are — far enough to matter, near enough to see. */
export function everydayTarget(level: Cefr): Cefr {
  return CEFR[Math.min(CEFR.indexOf(level) + 1, CEFR.length - 1)];
}

/** `level-3` → 'B1'; anything else → null. */
export function cefrOfCollection(id: string): Cefr | null {
  const m = /^level-([1-6])$/.exec(id);
  return m ? CEFR[Number(m[1]) - 1] : null;
}

export const collectionOf = (cefr: Cefr) => `level-${CEFR.indexOf(cefr) + 1}`;

export function makeChoice(id: CourseId, level: Cefr, band: string | undefined, startedOn: string): CourseChoice {
  if (id === 'ielts') {
    const b = band ?? '6.5';
    return { id, level, target: bandToCefr(b), band: b, startedOn };
  }
  return { id, level, target: everydayTarget(level), startedOn };
}

/* ─── Stages ─────────────────────────────────────────────────── */

export interface Stage {
  cefr: Cefr;
  collectionId: string;
  total: number;
  seen: number;
}

/** Word counts per band — fixed data, so counted once. */
let bandWords: Map<number, string[]> | null = null;
function wordsOfBand(n: number): string[] {
  if (!bandWords) {
    bandWords = new Map();
    for (const w of CEFR_WORDS) {
      const list = bandWords.get(w.level) ?? [];
      list.push(w.word.toLowerCase());
      bandWords.set(w.level, list);
    }
  }
  return bandWords.get(n) ?? [];
}

/**
 * The bands from start to target, inclusive. A learner already past their
 * target (a C1 aiming at IELTS 6.5) gets the target band alone — the words
 * they'll be tested on, as review.
 */
export function planStages(choice: CourseChoice, progress: Record<string, WordProgress>): Stage[] {
  const seen = new Set(Object.keys(progress).map((w) => w.toLowerCase()));
  const from = CEFR.indexOf(choice.level);
  const to = CEFR.indexOf(choice.target);
  const start = from <= to ? from : to;
  const stages: Stage[] = [];
  for (let i = start; i <= to; i++) {
    const words = wordsOfBand(i + 1);
    stages.push({
      cefr: CEFR[i],
      collectionId: collectionOf(CEFR[i]),
      total: words.length,
      seen: words.filter((w) => seen.has(w)).length,
    });
  }
  return stages;
}

/** The first stage with words left, or the last if they're all done. */
export function currentStage(stages: Stage[]): Stage {
  return stages.find((s) => s.seen < s.total) ?? stages[stages.length - 1];
}

export const wordsLeft = (stages: Stage[]) => stages.reduce((n, s) => n + Math.max(0, s.total - s.seen), 0);

/** Calendar days left at `perDay` new words a study day — rest days stretch it. */
export function daysLeft(stages: Stage[], perDay: number, days?: number[]): number {
  const studyDays = Math.ceil(wordsLeft(stages) / Math.max(1, perDay));
  return days ? Math.ceil((studyDays * 7) / days.length) : studyDays;
}

/* ─── Daily tasks ────────────────────────────────────────────── */

export type { Skill };

export const SKILL_ICON: Record<Skill, string> = {
  listening: 'lucide:headphones',
  speaking: 'lucide:mic',
  writing: 'lucide:pen-line',
  grammar: 'lucide:book-open-check',
};

export interface PlanTask extends TaskSpec {
  /** Extra query for the link only (a grammar level, say). */
  query?: Record<string, string>;
  /** The lesson it's for, by name. */
  lesson?: string;
  /** Offered, not asked for: the day is done without it, so it's in no count. */
  optional?: boolean;
}

/** The tasks a day needs to be done. */
export const requiredTasks = (tasks: PlanTask[]) => tasks.filter((t) => !t.optional);

export { tasksPerDay, daysBetween, addDays };

/**
 * The skill tasks for `day` — the rotation itself lives in
 * supabase/functions/_shared/coursePlan.ts, shared with the reminder that
 * names them. Grammar opens on the learner's starting band.
 */
export function tasksFor(choice: CourseChoice, goal: number, day: string): PlanTask[] {
  return scheduledTasks(choice.id, choice.startedOn, goal, day, choice).map((t) => (
    t.skill === 'grammar' ? { ...t, query: { level: choice.level } } : t
  ));
}

const MISTAKES_TASK: PlanTask = { key: MISTAKES_KEY, skill: 'grammar', labelId: 'plan.task.mistakes', name: 'your mistakes', path: '/mistakes/practice', optional: true };

/**
 * Today's tasks: the day's schedule, then the learner's own mistakes when any
 * were `waiting` as the day began. Still there, ticked, once they're done.
 * A grammar lesson is the one they need most (`weak`), or any at their level
 * when nothing says which; once done, too, as what they need has moved on.
 */
export function todaysTasks(choice: CourseChoice, goal: number, day: string, waiting: boolean, done: string[], weak?: { id: string; title: string }): PlanTask[] {
  const tasks = tasksFor(choice, goal, day).map((t) => (
    t.key === 'grammar' && weak && !done.includes(t.key) ? { ...t, labelId: 'plan.task.grammarOn', lesson: weak.title, query: { lesson: weak.id } } : t
  ));
  return isStudyDay(day, choice.days) && (waiting || done.includes(MISTAKES_KEY)) ? [...tasks, MISTAKES_TASK] : tasks;
}

/** Sessions no course schedules any more, kept so a day that ticked one can still name it. */
const RETIRED: PlanTask[] = [
  { key: 'read-aloud', skill: 'speaking', labelId: 'plan.task.readAloud', name: 'reading aloud', path: '/speaking/read' },
];

/**
 * The sessions ticked off on `day`, as tasks to name — for Progress, which
 * shows what was done rather than what was planned. A key the day's schedule
 * still has keeps its count ("Say 4 words"); one swapped or turned off since
 * falls back to the catalog, so a past tick never loses its name.
 */
export function doneTasks(choice: CourseChoice | null, goal: number, day: string, keys: string[]): PlanTask[] {
  const planned = choice && daysBetween(choice.startedOn, day) >= 0 ? tasksFor(choice, goal, day) : [];
  return keys.flatMap((key) => {
    const task = planned.find((t) => t.key === key) ?? [...CATALOG, ...RETIRED].find((t) => t.key === key);
    if (task) return [task];
    if (key === MISTAKES_KEY) return [MISTAKES_TASK];
    if (key === SAY_KEY) {
      const count = Math.max(1, sayCount(goal, choice ? sayShare(choice) : undefined));
      return [{ key, skill: 'speaking', labelId: 'plan.task.sayWords', name: 'words aloud', path: '/say', byResult: true, count }];
    }
    return [];
  });
}

/* ─── The whole course, week by week ─────────────────────────── */

export interface PlanWeek {
  index: number;
  stage: Cefr;
  /** This week's slice of the stage's words, 1-based inclusive. */
  from: number;
  to: number;
  /** How much of the slice is seen — a stage's words fill its weeks in order. */
  seen: number;
  status: 'done' | 'current' | 'upcoming';
  /** Monday-agnostic: the 7 days starting here. Done weeks keep their
   *  scheduled date; the current and upcoming ones are projected from today. */
  start: string;
  /** The week's skill sessions, each with how many times it comes up. */
  tasks: { task: PlanTask; count: number }[];
}

/**
 * The course laid out as weeks: each week is `goal × 7` words of the current
 * band plus a week of the skill rotation. Weeks don't straddle bands — a band's
 * last week is just shorter — so every week has one clear "what level".
 */
export function planWeeks(choice: CourseChoice, stages: Stage[], goal: number, today: string): PlanWeek[] {
  const perWeek = Math.max(1, goal) * (choice.days?.length ?? 7);
  const weeks: Omit<PlanWeek, 'status' | 'start' | 'tasks'>[] = [];
  for (const s of stages) {
    for (let from = 1; from <= s.total; from += perWeek) {
      const to = Math.min(s.total, from + perWeek - 1);
      const seen = Math.max(0, Math.min(to, s.seen) - from + 1);
      weeks.push({ index: weeks.length, stage: s.cefr, from, to, seen });
    }
  }
  const current = weeks.findIndex((w) => w.seen < w.to - w.from + 1);
  const cur = current === -1 ? weeks.length : current;
  return weeks.map((w) => {
    const start = w.index < cur
      ? addDays(choice.startedOn, w.index * 7)
      : addDays(today, (w.index - cur) * 7);
    return {
      ...w,
      status: w.index < cur ? 'done' : w.index === cur ? 'current' : 'upcoming',
      start,
      tasks: tallyWeek(choice, goal, start),
    };
  });
}

function tallyWeek(choice: CourseChoice, goal: number, start: string): { task: PlanTask; count: number }[] {
  const out = new Map<string, { task: PlanTask; count: number }>();
  for (let d = 0; d < 7; d++) {
    for (const t of tasksFor(choice, goal, addDays(start, d))) {
      const e = out.get(t.key);
      if (e) e.count++;
      else out.set(t.key, { task: t, count: 1 });
    }
  }
  return [...out.values()];
}

/**
 * Weeks ahead (+) or behind (−) the schedule: the week the learner is on
 * against the week the calendar says they'd be on at their pace.
 */
export function paceWeeks(choice: CourseChoice, weeks: PlanWeek[], today: string): number {
  const at = weeks.findIndex((w) => w.status === 'current');
  const on = at === -1 ? weeks.length : at;
  const expected = Math.floor(Math.max(0, daysBetween(choice.startedOn, today)) / 7);
  return on - expected;
}

/** Whether being on `pathname` with `tab` counts as doing `task` — its page, or something opened from it. */
export function visitMatches(task: PlanTask, pathname: string, tab: string | null): boolean {
  const there = pathname === task.path || pathname.startsWith(`${task.path}/`);
  return !task.byResult && there && (!task.tab || task.tab === tab);
}

/** A task's icon: its skill's, or a sound wave for saying words, so it isn't taken for a conversation. */
export const taskIcon = (task: PlanTask) => (task.key === MISTAKES_KEY ? 'lucide:list-checks' : task.byResult ? 'lucide:audio-lines' : SKILL_ICON[task.skill]);

/** The values a task's name takes — `{n}` words to say, for one. */
export const taskValues = (task: PlanTask) => ({ n: task.count ?? 0, lesson: task.lesson ?? '' });

/** The share of the day's words to say aloud — the stored one, or the default. */
export const sayShare = (choice: CourseChoice) => choice.say ?? DEFAULT_SAY_SHARE;

export function taskHref(task: PlanTask): string {
  const q = new URLSearchParams({ ...(task.tab ? { tab: task.tab } : {}), ...(task.query ?? {}) }).toString();
  return q ? `${task.path}?${q}` : task.path;
}

/** The course with `skill` set to `level` — normal clears the entry. */
export function withFocus(choice: CourseChoice, skill: Skill, level: FocusLevel | 'normal'): CourseChoice {
  const { [skill]: _, ...rest } = choice.focus ?? {};
  const focus: Focus = level === 'normal' ? rest : { ...rest, [skill]: level };
  const { focus: __, ...base } = choice;
  return Object.keys(focus).length ? { ...base, focus } : base;
}

/* ─── Changing the plan ──────────────────────────────────────── */

/** Each activity's state as the learner sees it — older per-skill focus included. */
export function actsNow(choice: CourseChoice): Record<string, Act> {
  if (choice.acts && Object.keys(choice.acts).length) {
    return Object.fromEntries(CATALOG.map((t) => [t.key, actOf(choice.id, choice.acts ?? {}, t.key)]));
  }
  const pool = poolFor(choice.id, choice.focus);
  return Object.fromEntries(CATALOG.map((t) => {
    const n = pool.filter((p) => p.key === t.key).length;
    return [t.key, n === 0 ? 'off' : n > 1 ? 'more' : 'on'];
  }));
}

/** The course with `key` set to `act`. Stored as changes from the course's own pool; the older focus goes. */
export function withAct(choice: CourseChoice, key: string, act: Act): CourseChoice {
  const now = { ...actsNow(choice), [key]: act };
  const acts: Acts = {};
  for (const t of CATALOG) if (now[t.key] !== actOf(choice.id, {}, t.key)) acts[t.key] = now[t.key];
  const { focus: _f, acts: _a, ...base } = choice;
  return Object.keys(acts).length ? { ...base, acts } : base;
}

/* The settings behind the plan's sentence (/plan) and the world's plan window,
   so both change a course by the same rules. */

/** Another goal. Days, activities and amount carry over — they're the learner's, not the course's; a test date and paper are IELTS's alone. */
export function withCourse(choice: CourseChoice, id: CourseId, band?: string): CourseChoice {
  const { band: _b, examDate, paper, ...base } = choice;
  if (id !== 'ielts') return { ...base, id, target: everydayTarget(choice.level) };
  const b = band ?? '6.5';
  return { ...base, id, band: b, target: bandToCefr(b), ...(examDate ? { examDate } : {}), ...(paper ? { paper } : {}) };
}

export const withLevel = (choice: CourseChoice, level: Cefr): CourseChoice =>
  ({ ...choice, level, target: choice.id === 'ielts' ? choice.target : everydayTarget(level) });

/** Nothing stored when it's what `words` a day implies anyway, so an older
 *  client — and the reminder before its next deploy — reads the same plan. */
export function withSessions(choice: CourseChoice, words: number, sessions: number): CourseChoice {
  const { sessions: _, ...base } = choice;
  return sessions === tasksPerDay(words) ? base : { ...base, sessions };
}

export function withDays(choice: CourseChoice, days: number[]): CourseChoice {
  const { days: _, ...base } = choice;
  return days.length === 7 ? base : { ...base, days: [...days].sort((a, b) => a - b) };
}

/** Study day `d` turned on or off; the last one left stays on. */
export function toggleDay(choice: CourseChoice, d: number): CourseChoice {
  const now = choice.days ?? WEEK;
  const next = now.includes(d) ? now.filter((x) => x !== d) : [...now, d];
  return next.length ? withDays(choice, next) : choice;
}

export function withExamDate(choice: CourseChoice, examDate: string): CourseChoice {
  const { examDate: _, ...base } = choice;
  return examDate ? { ...base, examDate } : base;
}

/** Monday first — how a week reads in both languages here. */
export const WEEK = [1, 2, 3, 4, 5, 6, 0];
export const WEEKDAYS = [1, 2, 3, 4, 5];
/** The most new words a day the steppers go to. */
export const MAX_WORDS = 60;

/** A weekday's name; 2017-01-01 was a Sunday, so day N is the Nth of that month. */
export const weekdayName = (locale: string, d: number, style: 'narrow' | 'short' | 'long') =>
  new Date(2017, 0, 1 + d).toLocaleDateString(locale, { weekday: style });

/** Practice sessions of each skill in the seven days from `today` — what the activity mix adds up to. */
export function weekSessions(choice: CourseChoice, goal: number, today: string): { skill: Skill; count: number }[] {
  const per = new Map<Skill, number>();
  for (let d = 0; d < 7; d++) {
    for (const t of tasksFor(choice, goal, addDays(today, d))) {
      if (!t.byResult) per.set(t.skill, (per.get(t.skill) ?? 0) + 1);
    }
  }
  return SKILLS.flatMap((skill) => (per.has(skill) ? [{ skill, count: per.get(skill)! }] : []));
}

/** Tap order on an activity chip: in, more often, out. */
export const nextAct = (a: Act): Act => (a === 'off' ? 'on' : a === 'on' ? 'more' : 'off');

/** The course with `day`'s changes updated by `fn`; days past ADJUST_DAYS fall off. */
export function withDayChange(choice: CourseChoice, day: string, fn: (c: DayChange) => DayChange): CourseChoice {
  const adjust: Adjust = { ...(choice.adjust ?? {}) };
  const next = fn({ ...(adjust[day] ?? {}) });
  if (Object.values(next).some((v) => (Array.isArray(v) ? v.length : v && Object.keys(v).length))) adjust[day] = next;
  else delete adjust[day];
  const cutoff = addDays(day, -ADJUST_DAYS);
  for (const d of Object.keys(adjust)) if (d < cutoff) delete adjust[d];
  const { adjust: _, ...base } = choice;
  return Object.keys(adjust).length ? { ...base, adjust } : base;
}

export const skipTask = (choice: CourseChoice, day: string, key: string) =>
  withDayChange(choice, day, (c) => ({ ...c, skip: [...new Set([...(c.skip ?? []), key])] }));

export const unskipTask = (choice: CourseChoice, day: string, key: string) =>
  withDayChange(choice, day, (c) => ({ ...c, skip: (c.skip ?? []).filter((k) => k !== key) }));

/** Skip it today and add it to the next study day. */
export function moveTask(choice: CourseChoice, day: string, key: string): CourseChoice {
  let next = addDays(day, 1);
  for (let i = 0; i < 7 && !isStudyDay(next, choice.days); i++) next = addDays(next, 1);
  return withDayChange(skipTask(choice, day, key), next, (c) => ({ ...c, add: [...new Set([...(c.add ?? []), key])] }));
}

/** Today's `key` swapped for `to`. A swap of a swap points back at the original. */
export function swapTask(choice: CourseChoice, day: string, key: string, to: string): CourseChoice {
  return withDayChange(choice, day, (c) => {
    const swap = { ...(c.swap ?? {}) };
    const from = Object.keys(swap).find((k) => swap[k] === key) ?? key;
    if (from === to) delete swap[from];
    else swap[from] = to;
    return { ...c, swap };
  });
}

/** What `key` could be swapped for today: other activities in the plan, same skill first. */
export function swapOptions(choice: CourseChoice, goal: number, day: string, key: string): PlanTask[] {
  const today = new Set(tasksFor(choice, goal, day).map((t) => t.key));
  const acts = actsNow(choice);
  const skill = CATALOG.find((t) => t.key === key)?.skill;
  const free = CATALOG.filter((t) => acts[t.key] !== 'off' && !today.has(t.key));
  return [...free.filter((t) => t.skill === skill), ...free.filter((t) => t.skill !== skill)];
}

/** The day's amount at a glance — words, sessions and roughly how long they take. */
export interface Amount { words: number; sessions: number }
export const PRESETS: { id: 'light' | 'steady' | 'intense'; words: number; sessions: number }[] = [
  { id: 'light', words: 10, sessions: 1 },
  { id: 'steady', words: 20, sessions: 2 },
  { id: 'intense', words: 30, sessions: 3 },
];

/** Sessions a day as set, or as the goal implies. */
export const sessionsOf = (choice: CourseChoice, goal: number) => choice.sessions ?? tasksPerDay(goal);

/** Minutes for a day: about half a minute a word, seven a session. */
export const minutesFor = ({ words, sessions }: Amount) => Math.max(5, Math.round((words * 0.5 + sessions * 7) / 5) * 5);

export const presetOf = (a: Amount) => PRESETS.find((p) => p.words === a.words && p.sessions === a.sessions)?.id ?? null;

/**
 * Where the course lands against the test: the day it finishes at this pace,
 * how many days before (+) or after (−) the test that is, and the words a
 * study day that would finish it the day before.
 */
export function examOutlook(choice: CourseChoice, stages: Stage[], goal: number, today: string) {
  if (!choice.examDate || choice.examDate <= today) return null;
  const finish = addDays(today, daysLeft(stages, goal, choice.days));
  const studyDays = studyDaysBetween(today, choice.examDate, choice.days);
  const needed = Math.ceil(wordsLeft(stages) / Math.max(1, studyDays));
  return { finish, spare: daysBetween(finish, choice.examDate), needed };
}

export { cleanDate };

/** A stored value, or null if it isn't a course this build understands. */
export function parseChoice(v: unknown): CourseChoice | null {
  if (!v || typeof v !== 'object') return null;
  const c = v as Record<string, unknown>;
  if (!COURSES.includes(c.id as CourseId)) return null;
  if (!CEFR.includes(c.level as Cefr) || !CEFR.includes(c.target as Cefr)) return null;
  if (typeof c.startedOn !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(c.startedOn)) return null;
  const o = planOptions(c);
  const examDate = cleanDate(c.examDate);
  return {
    id: c.id as CourseId,
    level: c.level as Cefr,
    target: c.target as Cefr,
    startedOn: c.startedOn,
    // An IELTS course always has a band: one the server dropped (a band it
    // didn't know yet) falls back to the lowest that needs the course's words.
    ...(c.id === 'ielts'
      ? { band: typeof c.band === 'string' && (IELTS_BANDS as readonly string[]).includes(c.band) ? c.band : bandFor(c.target as Cefr) }
      : {}),
    ...(c.id === 'ielts' && IELTS_PAPERS.includes(c.paper as IeltsPaper) ? { paper: c.paper as IeltsPaper } : {}),
    ...(o.focus && Object.keys(o.focus).length ? { focus: o.focus } : {}),
    ...(o.say !== undefined ? { say: o.say } : {}),
    ...(o.acts && Object.keys(o.acts).length ? { acts: o.acts } : {}),
    ...(o.days ? { days: o.days } : {}),
    ...(o.sessions !== undefined ? { sessions: o.sessions } : {}),
    ...(examDate ? { examDate } : {}),
    ...(o.adjust && Object.keys(o.adjust).length ? { adjust: o.adjust } : {}),
  };
}
