// Shared pieces of the `settings` resource: the column mapping in both
// directions, and the whitelist that decides what a client may write.
//
// Everything here is a preference — something the user chose. The streak lives
// on the same row but is not part of this resource: it's earned, not chosen,
// and it has its own (`streak`).

import { cleanActs, cleanAdjust, cleanDate, cleanDays, cleanFocus, cleanSayShare, cleanSessions } from './coursePlan.ts';

/**
 * Columns the client may read and write, client name → column name.
 *
 * A whitelist, not a translation of the whole row: `api_keys_encrypted` lives
 * on the same row and nothing in the UI reads it, so it never leaves the
 * database. Adding a column here is the deliberate act of exposing it.
 */
export const FIELDS = {
  // Onboarding
  wordPack: 'word_pack',
  motherLanguage: 'mother_language',
  ttsEngine: 'tts_engine',
  ttsVoice: 'tts_voice',
  // Companion
  companionAnimal: 'companion_animal',
  companionName: 'companion_name',
  companionDress: 'companion_dress',
  // Where the learner left off
  activeCollection: 'active_collection',
  guessGame: 'guess_game',
  dailyGoal: 'daily_goal',
  // The course and plan picked at onboarding
  course: 'course',
  // Reminders
  reminderEnabled: 'reminder_enabled',
  reminderTimezone: 'reminder_timezone',
  reminderTimes: 'reminder_times',
  reminderDays: 'reminder_days',
  notifyStreak: 'notify_streak',
  notifyReview: 'notify_review',
} as const;

export type Field = keyof typeof FIELDS;

export const SELECT = Object.values(FIELDS).join(', ');

/** Row → the client's shape. Absent columns come back as null, not missing. */
export function toSettings(row: Record<string, unknown> | null): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [name, column] of Object.entries(FIELDS)) {
    out[name] = row?.[column] ?? null;
  }
  return out;
}

/**
 * A PATCH body → the columns to write. Only keys the caller actually sent are
 * included, so two features updating different settings can't overwrite each
 * other's — which is exactly what the old client-side upserts did.
 *
 * Unknown keys are ignored rather than rejected: an older client sending a
 * field this deploy doesn't know about should still save the rest.
 */
export function fromSettings(body: Record<string, unknown>): Record<string, unknown> {
  const patch: Record<string, unknown> = {};
  for (const [name, column] of Object.entries(FIELDS)) {
    if (!(name in body)) continue;
    patch[column] = name === 'companionDress' ? cleanDress(body[name])
      : name === 'dailyGoal' ? cleanGoal(body[name])
      : name === 'course' ? cleanCourse(body[name])
      : body[name] ?? null;
  }
  return patch;
}

/** The parts of a look the tailor's knows. */
const DRESS_PARTS = ['hair', 'hairColor', 'outfit', 'outfitColor', 'hat', 'back', 'face'];

/**
 * A look, kept to what one is: the known parts, each a short string. It's a
 * JSON column a client writes, so anything else — extra keys, long values,
 * not an object at all — is dropped rather than stored. Which values are
 * valid is the client's to decide (it falls back on anything it doesn't know).
 */
export function cleanDress(v: unknown): Record<string, string> | null {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  const out: Record<string, string> = {};
  for (const part of DRESS_PARTS) {
    const value = (v as Record<string, unknown>)[part];
    if (typeof value === 'string' && value.length <= 24) out[part] = value;
  }
  return Object.keys(out).length ? out : null;
}

/** Highest daily goal accepted — matches the column's check constraint. */
export const MAX_DAILY_GOAL = 100;

/**
 * A daily goal, as a whole number of words in 1..MAX_DAILY_GOAL. Anything else
 * clears it rather than failing the whole PATCH — the client has a default.
 */
export function cleanGoal(v: unknown): number | null {
  if (typeof v !== 'number' || !Number.isFinite(v)) return null;
  const n = Math.round(v);
  return n >= 1 ? Math.min(n, MAX_DAILY_GOAL) : null;
}

const COURSES = ['everyday', 'ielts'];
const CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const PAPERS = ['academic', 'general'];
const BANDS = ['5.0', '5.5', '6.0', '6.5', '7.0', '7.5', '8.0', '8.5', '9.0'];

/**
 * A course, kept to what one is: a known course id, CEFR start and target,
 * an IELTS band (and paper, and test date) only for IELTS, the day it began, any skills
 * or activities turned off or up, how many of the day's words to say aloud,
 * which weekdays are study days, sessions a day, and recent one-day changes
 * (a task skipped, swapped or moved). Like a look, it's JSON a
 * client writes, so anything malformed clears it rather than being stored —
 * the app works without a course.
 */
export function cleanCourse(v: unknown): Record<string, unknown> | null {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  const c = v as Record<string, unknown>;
  const id = typeof c.id === 'string' && COURSES.includes(c.id) ? c.id : null;
  const level = typeof c.level === 'string' && CEFR.includes(c.level) ? c.level : null;
  const target = typeof c.target === 'string' && CEFR.includes(c.target) ? c.target : null;
  const startedOn = typeof c.startedOn === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(c.startedOn) ? c.startedOn : null;
  if (!id || !level || !target || !startedOn) return null;
  const out: Record<string, unknown> = { id, level, target, startedOn };
  if (id === 'ielts' && typeof c.band === 'string' && BANDS.includes(c.band)) out.band = c.band;
  if (id === 'ielts' && typeof c.paper === 'string' && PAPERS.includes(c.paper)) out.paper = c.paper;
  const focus = cleanFocus(c.focus);
  if (Object.keys(focus).length) out.focus = focus;
  const say = cleanSayShare(c.say);
  if (say !== undefined) out.say = say;
  const acts = cleanActs(c.acts);
  if (Object.keys(acts).length) out.acts = acts;
  const days = cleanDays(c.days);
  if (days) out.days = days;
  const sessions = cleanSessions(c.sessions);
  if (sessions !== undefined) out.sessions = sessions;
  const examDate = cleanDate(c.examDate);
  if (id === 'ielts' && examDate) out.examDate = examDate;
  const adjust = cleanAdjust(c.adjust);
  if (Object.keys(adjust).length) out.adjust = adjust;
  return out;
}
