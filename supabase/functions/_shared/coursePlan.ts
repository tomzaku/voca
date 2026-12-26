// Which skill sessions a course schedules on which day — shared, unmodified,
// by the app (src/lib/course.ts) and the edge functions (`notify`, `plan`).
// It's the one rule both sides must agree on: the reminder names today's
// tasks, the app lists and ticks them, and a mismatch would be a reminder for
// something the app never asks for. So it lives once, here, with no imports,
// and both bundlers pull it in.

export type CourseId = 'everyday' | 'ielts';
export type Skill = 'listening' | 'speaking' | 'writing' | 'grammar';

export interface TaskSpec {
  /** Slug — what a done task is logged as (plan_task_log.task). */
  key: string;
  skill: Skill;
  /** Message id for the task's name in the app. */
  labelId: string;
  /** Its name in a notification, which is English-only server copy. */
  name: string;
  /** Where it opens. */
  path: string;
  /** `?tab=` the page must be on for a visit to count; none = any. */
  tab?: string;
  /** Ticked by a result (a word said well), never by reaching the page. */
  byResult?: boolean;
  /** How many of something it asks for — `{n}` in its name. */
  count?: number;
}

// The sessions each course rotates through, in order. Skills alternate so two
// consecutive days never repeat one, and no key appears twice — a day takes up
// to three consecutive entries, and each must be its own task.
export const POOLS: Record<CourseId, TaskSpec[]> = {
  everyday: [
    { key: 'podcast', skill: 'listening', labelId: 'plan.task.podcast', name: 'a podcast', path: '/listening', tab: 'podcast' },
    { key: 'conversation', skill: 'speaking', labelId: 'plan.task.conversation', name: 'a short conversation', path: '/speaking/conversation' },
    { key: 'grammar', skill: 'grammar', labelId: 'plan.task.grammar', name: 'a grammar lesson', path: '/grammar' },
    { key: 'dictation', skill: 'listening', labelId: 'plan.task.dictation', name: 'dictation', path: '/listening', tab: 'dictation' },
    { key: 'dialogue', skill: 'speaking', labelId: 'plan.task.dialogue', name: 'a daily dialogue', path: '/speaking/dialogue' },
    { key: 'improve-writing', skill: 'writing', labelId: 'plan.task.improveWriting', name: 'a short paragraph', path: '/writing/improve' },
  ],
  ielts: [
    { key: 'ielts-listening', skill: 'listening', labelId: 'plan.task.ieltsListening', name: 'IELTS listening', path: '/listening', tab: 'ielts' },
    { key: 'ielts-speaking', skill: 'speaking', labelId: 'plan.task.ieltsSpeaking', name: 'IELTS speaking', path: '/speaking/ielts' },
    { key: 'ielts-writing', skill: 'writing', labelId: 'plan.task.ieltsWriting', name: 'an IELTS writing task', path: '/writing/ielts' },
    { key: 'grammar', skill: 'grammar', labelId: 'plan.task.grammar', name: 'a grammar lesson', path: '/grammar' },
    { key: 'comprehension', skill: 'listening', labelId: 'plan.task.comprehension', name: 'listening comprehension', path: '/listening', tab: 'comprehension' },
    { key: 'conversation', skill: 'speaking', labelId: 'plan.task.conversation', name: 'a short conversation', path: '/speaking/conversation' },
  ],
};

export const COURSE_IDS = Object.keys(POOLS) as CourseId[];

export const SKILLS: Skill[] = ['listening', 'speaking', 'writing', 'grammar'];

/**
 * How much of a skill the learner wants: none of it, or more of it. Normal is
 * the absence of an entry, so a course without a `focus` is the course as
 * designed and an old client's stored course still means what it meant.
 */
export type FocusLevel = 'off' | 'more';
export type Focus = Partial<Record<Skill, FocusLevel>>;

// Sessions a course doesn't schedule by default, added for a skill turned up
// to "more" — so more speaking is more kinds of speaking, not the same two
// again. Any already in the course's pool are skipped.
export const EXTRAS: Record<Skill, TaskSpec[]> = {
  listening: [
    { key: 'comprehension', skill: 'listening', labelId: 'plan.task.comprehension', name: 'listening comprehension', path: '/listening', tab: 'comprehension' },
    { key: 'dictation', skill: 'listening', labelId: 'plan.task.dictation', name: 'dictation', path: '/listening', tab: 'dictation' },
  ],
  speaking: [
    { key: 'read-aloud', skill: 'speaking', labelId: 'plan.task.readAloud', name: 'reading aloud', path: '/speaking/read' },
    { key: 'shadowing', skill: 'speaking', labelId: 'plan.task.shadowing', name: 'shadowing a video', path: '/speaking/video' },
  ],
  writing: [
    { key: 'improve-writing', skill: 'writing', labelId: 'plan.task.improveWriting', name: 'a short paragraph', path: '/writing/improve' },
  ],
  grammar: [],
};

/** A stored focus, kept to known skills and levels; anything else is normal. */
export function cleanFocus(v: unknown): Focus {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
  const out: Focus = {};
  for (const skill of SKILLS) {
    const level = (v as Record<string, unknown>)[skill];
    if (level === 'off' || level === 'more') out[skill] = level;
  }
  return out;
}

/* ─── Activities, one by one ─────────────────────────────────── */

// Every session any course can schedule, by skill — what the learner picks
// from. A course's own pool is what's on when they haven't picked.
export const CATALOG: TaskSpec[] = (() => {
  const all = [...Object.values(POOLS), ...Object.values(EXTRAS)].flat();
  const seen = new Set<string>();
  const unique = all.filter((t) => !seen.has(t.key) && seen.add(t.key));
  return SKILLS.flatMap((skill) => unique.filter((t) => t.skill === skill));
})();

/**
 * One activity: left out, in the rotation, or in it twice as often. Stored as
 * the learner's changes from their course's own pool, so a course as designed
 * stores nothing. Once there are any, they replace `focus` (the older,
 * per-skill switch) — the app converts one into the other on the first tap.
 */
export type Act = 'off' | 'on' | 'more';
export type Acts = Partial<Record<string, Act>>;

export function cleanActs(v: unknown): Acts {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
  const out: Acts = {};
  for (const t of CATALOG) {
    const a = (v as Record<string, unknown>)[t.key];
    if (a === 'off' || a === 'on' || a === 'more') out[t.key] = a;
  }
  return out;
}

/** An activity's state: the learner's pick, else whether the course has it. */
export function actOf(course: CourseId, acts: Acts, key: string): Act {
  return acts[key] ?? ((POOLS[course] ?? []).some((t) => t.key === key) ? 'on' : 'off');
}

/** The rotation from picked activities: each skill's turns spread evenly round the cycle. */
function poolFromActs(course: CourseId, acts: Acts): TaskSpec[] {
  const own = POOLS[course] ?? [];
  const ordered = [...own, ...CATALOG.filter((t) => !own.some((o) => o.key === t.key))];
  return spread(ordered.flatMap((t) => {
    const a = actOf(course, acts, t.key);
    return a === 'off' ? [] : a === 'more' ? [t, t] : [t];
  }));
}

/** Each skill's sessions at evenly spaced points round the cycle, so skills alternate. */
function spread(tasks: TaskSpec[]): TaskSpec[] {
  const bySkill = new Map<Skill, TaskSpec[]>();
  for (const t of tasks) bySkill.set(t.skill, [...(bySkill.get(t.skill) ?? []), t]);
  // Ties keep the first-seen skill order, so the result is the same on every device.
  const order = [...bySkill.keys()];
  return [...bySkill].flatMap(([skill, ts]) => ts.map((t, j) => ({ t, at: (j + 0.5) / ts.length, rank: order.indexOf(skill) })))
    .sort((a, b) => a.at - b.at || a.rank - b.rank)
    .map((x) => x.t);
}

/**
 * The rotation a course runs with the learner's focus applied. Off drops a
 * skill's sessions; more adds its extras and gives each of its sessions two
 * turns a cycle, spread evenly so skills still alternate. With nothing turned
 * up, it's the course's own hand-ordered pool, minus anything turned off.
 */
export function poolFor(course: CourseId, focus: Focus = {}, acts: Acts = {}): TaskSpec[] {
  if (Object.keys(acts).length) return poolFromActs(course, acts);
  const base = (POOLS[course] ?? []).filter((t) => focus[t.skill] !== 'off');
  if (!SKILLS.some((s) => focus[s] === 'more')) return base;
  const bySkill = new Map<Skill, TaskSpec[]>();
  for (const t of base) bySkill.set(t.skill, [...(bySkill.get(t.skill) ?? []), t]);
  for (const s of SKILLS) {
    if (focus[s] !== 'more') continue;
    const have = new Set(base.map((t) => t.key));
    const tasks = [...(bySkill.get(s) ?? []), ...EXTRAS[s].filter((t) => !have.has(t.key))];
    bySkill.set(s, [...tasks, ...tasks]);
  }
  return spread([...bySkill.values()].flat());
}

/* ─── Saying the day's words ─────────────────────────────────── */

// A daily task beside the rotation: say some of today's words aloud and score
// 70% or better on them ("Say it" on the word card, or in the Mac widget). The
// learner picks how many, as a share of their words a day; absent is 20%.

export const SAY_KEY = 'say-words';
/** The pronunciation score (0–100) a word must reach to count. */
export const SAY_PASS = 70;
export const SAY_SHARES = [0, 0.1, 0.2, 0.5, 1] as const;
export const DEFAULT_SAY_SHARE = 0.2;
/** The day the task began: earlier days weren't asked for it, so they don't show it missed. */
export const SAY_SINCE = '2026-12-17';

/** A stored share, if it's one of the choices; anything else means the default. */
export function cleanSayShare(v: unknown): number | undefined {
  return typeof v === 'number' && (SAY_SHARES as readonly number[]).includes(v) ? v : undefined;
}

/** Words to say for a words-a-day goal at `share` — at least one, unless it's off. */
export function sayCount(goal: number, share: number = DEFAULT_SAY_SHARE): number {
  return share > 0 ? Math.max(1, Math.ceil(Math.max(1, goal) * share)) : 0;
}

/** The say-words task for a day, or null when it's off or the day is before it began. */
export function sayTask(goal: number, day: string, share?: number): TaskSpec | null {
  const n = sayCount(goal, share ?? DEFAULT_SAY_SHARE);
  if (!n || day < SAY_SINCE) return null;
  return {
    key: SAY_KEY, skill: 'speaking', labelId: 'plan.task.sayWords', path: '/say', byResult: true, count: n,
    name: n === 1 ? 'saying one of today’s words aloud' : `saying ${n} of today’s words aloud`,
  };
}

/**
 * Practising the learner's own mistakes. Not in TASK_KEYS: no course schedules
 * it. The app puts it on today's plan while any are waiting, which only it knows.
 */
export const MISTAKES_KEY = 'mistakes';

/** Skill sessions a day for a words-a-day goal — a bigger goal means a longer day. */
export function tasksPerDay(goal: number): number {
  if (goal >= 30) return 3;
  if (goal >= 20) return 2;
  return 1;
}

const DAY_MS = 86_400_000;

/** Whole days between two YYYY-MM-DD dates. */
export function daysBetween(from: string, to: string): number {
  const a = Date.parse(`${from}T00:00:00Z`);
  const b = Date.parse(`${to}T00:00:00Z`);
  return Number.isFinite(a) && Number.isFinite(b) ? Math.round((b - a) / DAY_MS) : 0;
}

/** YYYY-MM-DD `n` days after `day`. */
export function addDays(day: string, n: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY_MS).toISOString().slice(0, 10);
}

/* ─── Study days, amounts and one-day changes ────────────────── */

/** Weekdays (0 = Sunday) studied; absent means every day. Never empty, never all seven. */
export function cleanDays(v: unknown): number[] | undefined {
  if (!Array.isArray(v)) return undefined;
  const days = [...new Set(v.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort((a, b) => a - b);
  return days.length > 0 && days.length < 7 ? days : undefined;
}

/** Practice sessions a day, chosen apart from the words — absent means tasksPerDay(goal). */
export const MAX_SESSIONS = 4;
export function cleanSessions(v: unknown): number | undefined {
  return Number.isInteger(v) && (v as number) >= 0 && (v as number) <= MAX_SESSIONS ? (v as number) : undefined;
}

/** A YYYY-MM-DD date, or undefined. */
export function cleanDate(v: unknown): string | undefined {
  return typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v)) ? v : undefined;
}

/**
 * One day's changes to its sessions: skipped (gone, and not missed), swapped
 * for another activity, or added (moved over from the day before).
 */
export interface DayChange { skip?: string[]; swap?: Record<string, string>; add?: string[] }
export type Adjust = Record<string, DayChange>;
/** Days of changes kept — enough for the calendar's recent weeks; older days fall off. */
export const ADJUST_DAYS = 35;

export function cleanAdjust(v: unknown): Adjust {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
  const keys = (x: unknown) => (Array.isArray(x) ? [...new Set(x.filter((k): k is string => typeof k === 'string' && TASK_KEYS.has(k)))] : []);
  const days = Object.keys(v).filter((d) => cleanDate(d)).sort().slice(-ADJUST_DAYS);
  const out: Adjust = {};
  for (const day of days) {
    const c = (v as Record<string, Record<string, unknown>>)[day] ?? {};
    const change: DayChange = {};
    const skip = keys(c.skip);
    const add = keys(c.add);
    const swap: Record<string, string> = {};
    if (c.swap && typeof c.swap === 'object' && !Array.isArray(c.swap)) {
      for (const [from, to] of Object.entries(c.swap)) if (TASK_KEYS.has(from) && typeof to === 'string' && TASK_KEYS.has(to) && to !== SAY_KEY) swap[from] = to;
    }
    if (skip.length) change.skip = skip;
    if (add.length) change.add = add;
    if (Object.keys(swap).length) change.swap = swap;
    if (Object.keys(change).length) out[day] = change;
  }
  return out;
}

/** Everything the learner set that shapes a day, beside the course and its start. */
export interface PlanOptions {
  focus?: Focus;
  acts?: Acts;
  say?: number;
  days?: number[];
  sessions?: number;
  adjust?: Adjust;
}

/** The options out of a stored course, each cleaned — what the reminder and the app both read. */
export function planOptions(c: Record<string, unknown>): PlanOptions {
  return {
    focus: cleanFocus(c.focus),
    acts: cleanActs(c.acts),
    say: cleanSayShare(c.say),
    days: cleanDays(c.days),
    sessions: cleanSessions(c.sessions),
    adjust: cleanAdjust(c.adjust),
  };
}

/** The weekday of a YYYY-MM-DD date, 0 = Sunday. */
export const weekday = (day: string) => new Date(Date.parse(`${day}T00:00:00Z`)).getUTCDay();

export const isStudyDay = (day: string, days?: number[]) => !days || days.includes(weekday(day));

/** Study days from `from` up to, not including, `to`. */
export function studyDaysBetween(from: string, to: string, days?: number[]): number {
  const n = daysBetween(from, to);
  if (n <= 0) return 0;
  if (!days) return n;
  const weeks = Math.floor(n / 7);
  let count = weeks * days.length;
  for (let i = weeks * 7; i < n; i++) if (days.includes(weekday(addDays(from, i)))) count++;
  return count;
}

const specOf = (key: string) => CATALOG.find((t) => t.key === key);

/**
 * The sessions for `day`: the day's share of the course's pool, starting
 * where the last study day left off — so over a week every kind of session
 * comes round, whatever the amount. A task already picked for the day is
 * passed over (a pool lists some twice). Then the day's own changes, and,
 * unless it's off or skipped, saying some of the day's words. Days before the
 * course began, and rest days, have none.
 */
export function scheduledTasks(course: CourseId, startedOn: string, goal: number, day: string, opts: PlanOptions = {}): TaskSpec[] {
  if (daysBetween(startedOn, day) < 0 || !isStudyDay(day, opts.days)) return [];
  const pool = poolFor(course, opts.focus, opts.acts);
  const n = Math.min(opts.sessions ?? tasksPerDay(goal), new Set(pool.map((t) => t.key)).size);
  const offset = studyDaysBetween(startedOn, day, opts.days);
  let out: TaskSpec[] = [];
  for (let i = offset * n; pool.length && out.length < n; i++) {
    const t = pool[i % pool.length];
    if (!out.some((o) => o.key === t.key)) out.push(t);
  }
  const change = opts.adjust?.[day] ?? {};
  out = out.map((t) => (change.swap?.[t.key] && specOf(change.swap[t.key])) || t);
  for (const key of change.add ?? []) {
    const t = specOf(key);
    if (t && !out.some((o) => o.key === key)) out.push(t);
  }
  out = out.filter((t, i) => !change.skip?.includes(t.key) && out.findIndex((o) => o.key === t.key) === i);
  const said = change.skip?.includes(SAY_KEY) ? null : sayTask(goal, day, opts.say);
  if (said) out.push(said);
  return out;
}

/** Every task key any course can schedule — what the log accepts. */
export const TASK_KEYS = new Set([...[...Object.values(POOLS), ...Object.values(EXTRAS)].flat().map((t) => t.key), SAY_KEY]);
