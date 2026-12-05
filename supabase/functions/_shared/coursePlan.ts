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
}

// The sessions each course rotates through, in order. Skills alternate so two
// consecutive days never repeat one, and no key appears twice — a day takes up
// to three consecutive entries, and each must be its own task.
export const POOLS: Record<CourseId, TaskSpec[]> = {
  everyday: [
    { key: 'podcast', skill: 'listening', labelId: 'plan.task.podcast', name: 'a podcast', path: '/listening', tab: 'podcast' },
    { key: 'conversation', skill: 'speaking', labelId: 'plan.task.conversation', name: 'a short conversation', path: '/speaking', tab: 'conversation' },
    { key: 'grammar', skill: 'grammar', labelId: 'plan.task.grammar', name: 'a grammar lesson', path: '/grammar' },
    { key: 'dictation', skill: 'listening', labelId: 'plan.task.dictation', name: 'dictation', path: '/listening', tab: 'dictation' },
    { key: 'dialogue', skill: 'speaking', labelId: 'plan.task.dialogue', name: 'a daily dialogue', path: '/speaking', tab: 'dialogue' },
    { key: 'improve-writing', skill: 'writing', labelId: 'plan.task.improveWriting', name: 'a short paragraph', path: '/writing/improve' },
  ],
  ielts: [
    { key: 'ielts-listening', skill: 'listening', labelId: 'plan.task.ieltsListening', name: 'IELTS listening', path: '/listening', tab: 'ielts' },
    { key: 'ielts-speaking', skill: 'speaking', labelId: 'plan.task.ieltsSpeaking', name: 'IELTS speaking', path: '/speaking', tab: 'ielts' },
    { key: 'ielts-writing', skill: 'writing', labelId: 'plan.task.ieltsWriting', name: 'an IELTS writing task', path: '/writing/ielts' },
    { key: 'grammar', skill: 'grammar', labelId: 'plan.task.grammar', name: 'a grammar lesson', path: '/grammar' },
    { key: 'comprehension', skill: 'listening', labelId: 'plan.task.comprehension', name: 'listening comprehension', path: '/listening', tab: 'comprehension' },
    { key: 'conversation', skill: 'speaking', labelId: 'plan.task.conversation', name: 'a short conversation', path: '/speaking', tab: 'conversation' },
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
    { key: 'read-aloud', skill: 'speaking', labelId: 'plan.task.readAloud', name: 'reading aloud', path: '/speaking', tab: 'read' },
    { key: 'shadowing', skill: 'speaking', labelId: 'plan.task.shadowing', name: 'shadowing a video', path: '/speaking', tab: 'video' },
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

/**
 * The rotation a course runs with the learner's focus applied. Off drops a
 * skill's sessions; more adds its extras and gives each of its sessions two
 * turns a cycle, spread evenly so skills still alternate. With nothing turned
 * up, it's the course's own hand-ordered pool, minus anything turned off.
 */
export function poolFor(course: CourseId, focus: Focus = {}): TaskSpec[] {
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
  // Each skill's turns at evenly spaced points round the cycle; ties keep the
  // course's skill order, so the result is the same on every device.
  const order = [...bySkill.keys()];
  return [...bySkill].flatMap(([skill, tasks]) => tasks.map((t, j) => ({ t, at: (j + 0.5) / tasks.length, rank: order.indexOf(skill) })))
    .sort((a, b) => a.at - b.at || a.rank - b.rank)
    .map((x) => x.t);
}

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

/**
 * The sessions for `day`: `tasksPerDay(goal)` entries of the course's pool,
 * starting where the previous day left off — so over a week every kind of
 * session comes round, whatever the goal. A task already picked for the day is
 * passed over (a focused pool lists some twice). Days before the course began
 * have none.
 */
export function scheduledTasks(course: CourseId, startedOn: string, goal: number, day: string, focus?: Focus): TaskSpec[] {
  const pool = poolFor(course, focus);
  const offset = daysBetween(startedOn, day);
  if (!pool.length || offset < 0) return [];
  const n = Math.min(tasksPerDay(goal), new Set(pool.map((t) => t.key)).size);
  const out: TaskSpec[] = [];
  for (let i = offset * n; out.length < n; i++) {
    const t = pool[i % pool.length];
    if (!out.some((o) => o.key === t.key)) out.push(t);
  }
  return out;
}

/** Every task key any course can schedule — what the log accepts. */
export const TASK_KEYS = new Set([...Object.values(POOLS), ...Object.values(EXTRAS)].flat().map((t) => t.key));
