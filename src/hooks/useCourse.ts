// The learner's course — chosen at onboarding, kept in the `settings`
// resource and mirrored in localStorage so a visitor without an account keeps
// theirs. Same shape as useDailyGoal: local first, the server is the copy that
// follows you between devices.
//
// Also which plan tasks were done on which day: the `plan` resource, with a
// local mirror of recent days so ticks show instantly, survive offline, and
// work signed out. The calendar reads past days through `ensureDays`.
//
// And today's words said well enough, for the say-words task: kept on this
// device only. Once there are enough, the task ticks, and that tick is what
// syncs.

import { create } from 'zustand';
import { fetchSettings, saveSettings } from '../lib/settingsApi';
import { fetchPlanDays, markPlanTask } from '../lib/planApi';
import { addDays, isStudyDay, MISTAKES_KEY, parseChoice, SAY_KEY, SAY_PASS, tasksFor, type CourseChoice } from '../lib/course';
import { useDailyGoal } from './useDailyGoal';
import { localDateString } from './useStreak';

const KEY = 'voca.course';
const LOG_KEY = 'voca.planLog';
const SAID_KEY = 'voca.saidToday';
const CHEERED_KEY = 'voca.planCheered';
/** Days of ticks kept locally — the calendar fetches anything older. */
const LOCAL_DAYS = 60;

type Log = Record<string, string[]>;

function loadLocal(): CourseChoice | null {
  try { return parseChoice(JSON.parse(localStorage.getItem(KEY) ?? 'null')); } catch { return null; }
}

function storeLocal(c: CourseChoice | null) {
  try {
    if (c) localStorage.setItem(KEY, JSON.stringify(c));
    else localStorage.removeItem(KEY);
  } catch { /* private mode */ }
}

function loadLog(): Log {
  try {
    const v = JSON.parse(localStorage.getItem(LOG_KEY) ?? 'null');
    if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
    const out: Log = {};
    for (const [day, keys] of Object.entries(v)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(day) && Array.isArray(keys)) out[day] = keys.filter((k) => typeof k === 'string');
    }
    return out;
  } catch { return {}; }
}

/** The words said well on a day, stored as `{ day, words }`. */
function loadSaid(): { saidOn: string; said: string[] } {
  const saidOn = localDateString();
  try {
    const v = JSON.parse(localStorage.getItem(SAID_KEY) ?? 'null');
    if (v?.day === saidOn && Array.isArray(v.words)) return { saidOn, said: v.words.filter((w: unknown) => typeof w === 'string') };
  } catch { /* private mode */ }
  return { saidOn, said: [] };
}

/** Tasks already cheered today, so a second session of one doesn't cheer again. */
function loadCheered(day: string): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(CHEERED_KEY) ?? 'null');
    if (v?.day === day && Array.isArray(v.keys)) return v.keys.filter((k: unknown) => typeof k === 'string');
  } catch { /* private mode */ }
  return [];
}

/** Mirror the recent part of the log; older days live on the server. */
function storeLog(log: Log) {
  const cutoff = addDays(localDateString(), -LOCAL_DAYS);
  const recent = Object.fromEntries(Object.entries(log).filter(([day]) => day >= cutoff));
  try { localStorage.setItem(LOG_KEY, JSON.stringify(recent)); } catch { /* private mode */ }
}

interface CourseState {
  course: CourseChoice | null;
  setCourse: (c: CourseChoice | null) => void;
  /** Day → task keys done that day. */
  log: Log;
  /** Tick a task for today. */
  markDone: (key: string) => void;
  /**
   * A session of `key` was just finished — a dictation run, a scored essay.
   * Ticks it and, the first time today, asks TaskDoneCard to cheer. Off-plan
   * tasks are ignored, so pages can call it without checking the plan.
   */
  finishTask: (key: string) => void;
  /** The task TaskDoneCard is cheering, until it's closed. */
  cheer: string | null;
  clearCheer: () => void;
  /** Words said at SAY_PASS or better on `saidOn` (today, until midnight passes), lower-cased. */
  said: string[];
  saidOn: string;
  /** A try at saying `word` scored `score` (0–100): counts it, and ticks say-words once there are enough. */
  recordSaid: (word: string, score: number) => void;
  /** Make sure the log covers `from`..`to` (inclusive), from the server. */
  ensureDays: (from: string, to: string) => Promise<void>;
  loadFromRemote: () => Promise<void>;
}

/** Ranges already fetched this session, so paging the calendar back and forth is free. */
const fetched = new Set<string>();

export const useCourse = create<CourseState>((set, get) => ({
  course: loadLocal(),
  log: loadLog(),
  ...loadSaid(),

  setCourse: (course) => {
    set({ course });
    storeLocal(course);
    // Quiet: signed out it's a no-op, and the local copy stands either way.
    void saveSettings({ course });
  },

  markDone: (key) => {
    const day = localDateString();
    const today = get().log[day] ?? [];
    if (today.includes(key)) return;
    const log = { ...get().log, [day]: [...today, key] };
    set({ log });
    storeLog(log);
    void markPlanTask(day, key);
  },

  cheer: null,
  clearCheer: () => set({ cheer: null }),

  finishTask: (key) => {
    const course = get().course;
    const day = localDateString();
    if (!course) return;
    // Mistakes aren't on the schedule: their page says whether today asked for them.
    if (key === MISTAKES_KEY ? !isStudyDay(day, course.days) : !tasksFor(course, useDailyGoal.getState().goal, day).some((t) => t.key === key)) return;
    get().markDone(key);
    const cheered = loadCheered(day);
    if (cheered.includes(key)) return;
    try { localStorage.setItem(CHEERED_KEY, JSON.stringify({ day, keys: [...cheered, key] })); } catch { /* private mode */ }
    set({ cheer: key });
  },

  recordSaid: (word, score) => {
    const w = word.trim().toLowerCase();
    if (!w || score < SAY_PASS) return;
    const day = localDateString();
    // Past midnight, yesterday's list starts over.
    const before = get().saidOn === day ? get().said : [];
    const said = before.includes(w) ? before : [...before, w];
    set({ said, saidOn: day });
    try { localStorage.setItem(SAID_KEY, JSON.stringify({ day, words: said })); } catch { /* private mode */ }
    const course = get().course;
    const task = course && tasksFor(course, useDailyGoal.getState().goal, day).find((t) => t.key === SAY_KEY);
    if (task && said.length >= (task.count ?? 1)) get().finishTask(SAY_KEY);
  },

  ensureDays: async (from, to) => {
    const range = `${from}|${to}`;
    if (fetched.has(range)) return;
    fetched.add(range);
    const days = await fetchPlanDays(from, to);
    if (!days) { fetched.delete(range); return; }
    // Union, never replace: a tick made on this device a moment ago may not
    // have reached the server yet.
    const log = { ...get().log };
    for (const { day, tasks } of days) log[day] = [...new Set([...(log[day] ?? []), ...tasks])];
    set({ log });
    storeLog(log);
  },

  loadFromRemote: async () => {
    const settings = await fetchSettings();
    if (settings) {
      const remote = parseChoice(settings.course);
      if (remote) {
        set({ course: remote });
        storeLocal(remote);
      } else {
        // Chosen on this device before signing in — carry it up to the account.
        const local = loadLocal();
        if (local) void saveSettings({ course: local });
      }
    }
    // Today's ticks made signed out go up with the account, so the reminder
    // tonight knows they're done.
    const day = localDateString();
    for (const key of get().log[day] ?? []) void markPlanTask(day, key);
    fetched.clear();
    await get().ensureDays(addDays(day, -LOCAL_DAYS), day);
  },
}));

/** For pages that finish a session: tick and cheer `key` if it's on today's plan. */
export const finishPlanTask = (key: string) => useCourse.getState().finishTask(key);
