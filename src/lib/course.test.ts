import { describe, expect, it } from 'vitest';
import {
  addDays, bandToCefr, currentStage, daysBetween, daysLeft, everydayTarget, makeChoice, paceWeeks, parseChoice,
  planStages, planWeeks, SAY_KEY, sayCount, tasksFor, tasksPerDay, taskHref, visitMatches, withFocus,
  actsNow, examOutlook, moveTask, skipTask, studyDaysBetween, swapOptions, swapTask, withAct, CATALOG, type CourseChoice,
  doneTasks, MISTAKES_KEY, requiredTasks, todaysTasks, toggleDay, WEEK, withCourse, withDays, withLevel, withSessions,
} from './course';
import { POOLS, SAY_SINCE, TASK_KEYS, poolFor, scheduledTasks } from '../../supabase/functions/_shared/coursePlan.ts';
import { CEFR_WORDS } from '../data/cefrWords';

const day0 = '2026-11-01';

describe('targets', () => {
  it('maps IELTS bands onto the vocabulary band they need', () => {
    expect(bandToCefr('5.0')).toBe('B1');
    expect(bandToCefr('5.5')).toBe('B2');
    expect(bandToCefr('6.5')).toBe('B2');
    expect(bandToCefr('7.0')).toBe('C1');
    expect(bandToCefr('8.0')).toBe('C1');
    expect(bandToCefr('8.5')).toBe('C2');
    expect(bandToCefr('9.0')).toBe('C2');
  });

  it('aims everyday English one band up, capped at C2', () => {
    expect(everydayTarget('A1')).toBe('A2');
    expect(everydayTarget('C2')).toBe('C2');
  });
});

describe('planStages', () => {
  it('covers every band from start to target', () => {
    const stages = planStages(makeChoice('ielts', 'A2', '6.5', day0), {});
    expect(stages.map((s) => s.cefr)).toEqual(['A2', 'B1', 'B2']);
    expect(stages.every((s) => s.seen === 0 && s.total > 0)).toBe(true);
  });

  it('gives a learner already past the target just the target band', () => {
    const stages = planStages(makeChoice('ielts', 'C2', '6.0', day0), {});
    expect(stages.map((s) => s.cefr)).toEqual(['B2']);
  });

  it('counts seen words case-insensitively and moves on from a finished band', () => {
    const a1 = CEFR_WORDS.filter((w) => w.level === 1);
    const progress = Object.fromEntries(a1.map((w) => [w.word.toUpperCase(), { word: w.word, seenAt: '' }]));
    const stages = planStages(makeChoice('everyday', 'A1', undefined, day0), progress);
    expect(stages[0].seen).toBe(stages[0].total);
    expect(currentStage(stages).cefr).toBe('A2');
    expect(daysLeft(stages, 10)).toBe(Math.ceil(stages[1].total / 10));
  });
});

describe('tasksFor', () => {
  const c = makeChoice('ielts', 'B1', '6.5', day0);

  it('scales with the daily goal', () => {
    expect(tasksFor(c, 5, day0)).toHaveLength(tasksPerDay(5));
    expect(tasksFor(c, 30, day0)).toHaveLength(3);
  });

  it('rotates day to day, and is stable within a day', () => {
    expect(tasksFor(c, 10, day0)[0].key).toBe(tasksFor(c, 10, day0)[0].key);
    expect(tasksFor(c, 10, '2026-11-02')[0].key).not.toBe(tasksFor(c, 10, day0)[0].key);
    expect(daysBetween(day0, '2026-11-08')).toBe(7);
  });

  it('matches a visit on path and tab, and links with both', () => {
    const [t] = tasksFor(c, 10, day0);
    expect(t.path).toBe('/listening');
    expect(visitMatches(t, '/listening', 'ielts')).toBe(true);
    expect(visitMatches(t, '/listening', 'podcast')).toBe(false);
    expect(taskHref(t)).toBe('/listening?tab=ielts');
  });
});

describe('parseChoice', () => {
  it('round-trips a choice and rejects junk', () => {
    const c = makeChoice('everyday', 'B1', undefined, day0);
    expect(parseChoice(JSON.parse(JSON.stringify(c)))).toEqual(c);
    expect(parseChoice({ ...c, id: 'toefl' })).toBeNull();
    expect(parseChoice({ ...c, startedOn: 'yesterday' })).toBeNull();
    expect(parseChoice(null)).toBeNull();
  });
});

describe('the shared rotation', () => {
  it('never repeats a task within a day, at any goal, on any day', () => {
    for (const id of ['everyday', 'ielts'] as const) {
      for (const goal of [5, 10, 20, 30]) {
        for (let d = 0; d < 14; d++) {
          const keys = scheduledTasks(id, day0, goal, addDays(day0, d)).map((t) => t.key);
          expect(new Set(keys).size).toBe(keys.length);
        }
      }
    }
  });

  it('has no tasks before the course began, and slug keys the log accepts', () => {
    expect(scheduledTasks('ielts', day0, 10, '2026-10-31')).toEqual([]);
    for (const t of Object.values(POOLS).flat()) expect(t.key).toMatch(/^[a-z0-9-]{1,40}$/);
    expect(TASK_KEYS.has('ielts-writing')).toBe(true);
  });

  it('puts the grammar level on the link only', () => {
    const c = makeChoice('everyday', 'B1', undefined, day0);
    const grammar = [0, 1, 2, 3, 4, 5].flatMap((d) => tasksFor(c, 10, addDays(day0, d))).find((t) => t.skill === 'grammar')!;
    expect(taskHref(grammar)).toBe('/grammar?level=B1');
  });
});

describe('planWeeks', () => {
  const c = makeChoice('everyday', 'A1', undefined, day0);

  it('splits each band into goal-sized weeks that never straddle bands', () => {
    const stages = planStages(c, {});
    const weeks = planWeeks(c, stages, 10, day0);
    const a1 = weeks.filter((w) => w.stage === 'A1');
    expect(a1.length).toBe(Math.ceil(stages[0].total / 70));
    expect(a1[0]).toMatchObject({ from: 1, to: 70, status: 'current', start: day0 });
    expect(weeks.find((w) => w.stage === 'A2')!.from).toBe(1);
    expect(weeks[1].start).toBe(addDays(day0, 7));
    expect(weeks[0].tasks.reduce((n, t) => n + t.count, 0)).toBe(7);
  });

  it('marks seen weeks done and measures pace against the calendar', () => {
    const a1 = CEFR_WORDS.filter((w) => w.level === 1).slice(0, 140);
    const progress = Object.fromEntries(a1.map((w) => [w.word, { word: w.word, seenAt: '' }]));
    const stages = planStages(c, progress);
    const today = addDays(day0, 21);
    const weeks = planWeeks(c, stages, 10, today);
    expect(weeks.slice(0, 3).map((w) => w.status)).toEqual(['done', 'done', 'current']);
    expect(weeks[2].start).toBe(today);
    expect(paceWeeks(c, weeks, today)).toBe(-1);
  });
});

describe('focus', () => {
  const week = (c: ReturnType<typeof makeChoice>, goal: number) =>
    Array.from({ length: 14 }, (_, d) => tasksFor(c, goal, addDays(day0, d))).flat();

  it('leaves a course without a focus exactly as designed', () => {
    expect(poolFor('everyday')).toEqual(POOLS.everyday);
    expect(poolFor('ielts', {})).toEqual(POOLS.ielts);
  });

  it('drops a skill turned off, and schedules nothing when every skill is', () => {
    const c = withFocus(makeChoice('everyday', 'A1', undefined, day0), 'listening', 'off');
    expect(week(c, 30).some((t) => t.skill === 'listening')).toBe(false);
    const none = (['listening', 'speaking', 'writing', 'grammar'] as const).reduce((x, s) => withFocus(x, s, 'off'), c);
    expect(week(none, 30)).toEqual([]);
  });

  it('gives a skill turned up more sessions, including new kinds, without repeats in a day', () => {
    const plain = makeChoice('everyday', 'A1', undefined, day0);
    const more = withFocus(plain, 'speaking', 'more');
    const count = (c: typeof plain) => week(c, 10).filter((t) => t.skill === 'speaking').length;
    expect(count(more)).toBeGreaterThan(count(plain));
    expect(week(more, 30).some((t) => t.key === 'shadowing')).toBe(true);
    for (let d = 0; d < 14; d++) {
      for (const goal of [5, 20, 30]) {
        const keys = tasksFor(more, goal, addDays(day0, d)).map((t) => t.key);
        expect(new Set(keys).size).toBe(keys.length);
        expect(keys).toHaveLength(tasksPerDay(goal));
      }
    }
  });

  it('caps a day at the distinct sessions left', () => {
    const only = (['listening', 'speaking', 'writing'] as const).reduce(
      (x, s) => withFocus(x, s, 'off'), makeChoice('ielts', 'B1', '6.5', day0));
    expect(tasksFor(only, 30, day0).map((t) => t.key)).toEqual(['grammar']);
  });

  it('round-trips through storage, normal clearing the entry', () => {
    const c = withFocus(withFocus(makeChoice('ielts', 'B1', '6.5', day0), 'writing', 'more'), 'listening', 'off');
    expect(parseChoice(JSON.parse(JSON.stringify(c)))).toEqual(c);
    expect(parseChoice({ ...c, focus: { writing: 'loads', nope: 'off' } })!.focus).toBeUndefined();
    expect(withFocus(withFocus(c, 'writing', 'normal'), 'listening', 'normal').focus).toBeUndefined();
    expect(TASK_KEYS.has('shadowing')).toBe(true);
  });
});

describe('the learner’s mistakes on today’s plan', () => {
  const c = makeChoice('everyday', 'B1', undefined, day0);
  const keys = (choice: typeof c, waiting: boolean, done: string[] = []) => todaysTasks(choice, 10, day0, waiting, done).map((t) => t.key);

  it('is there while any are waiting, stays once done, and never on a rest day', () => {
    expect(keys(c, false)).not.toContain(MISTAKES_KEY);
    expect(keys(c, true).slice(-1)).toEqual([MISTAKES_KEY]);
    expect(keys(c, false, [MISTAKES_KEY])).toContain(MISTAKES_KEY);
    const rest = { ...c, days: [0, 1, 2, 3, 4, 5, 6].filter((d) => d !== new Date(`${day0}T00:00:00Z`).getUTCDay()) };
    expect(keys(rest, true)).toEqual([]);
  });
  it('name the grammar lesson, or leave it as it was', () => {
    // A day with grammar on it.
    const day = Array.from({ length: 14 }, (_, i) => addDays(day0, i)).find((d) => tasksFor(c, 10, d).some((t) => t.key === 'grammar'))!;
    const grammar = (done: string[], weak?: { id: string; title: string }) => todaysTasks(c, 10, day, false, done, weak).find((t) => t.key === 'grammar')!;
    const weak = { id: 'plural-nouns', title: 'Plural nouns' };
    expect(taskHref(grammar([], weak))).toBe('/grammar?lesson=plural-nouns');
    const plain = tasksFor(c, 10, day).find((t) => t.key === 'grammar');
    expect(grammar([])).toEqual(plain);
    expect(grammar(['grammar'], weak)).toEqual(plain);
  });
  it('is optional, so the day is done without it', () => {
    const tasks = todaysTasks(c, 10, day0, true, []);
    expect(requiredTasks(tasks)).toEqual(tasksFor(c, 10, day0));
  });
  it('keeps its name among the things done', () => {
    expect(doneTasks(c, 10, day0, [MISTAKES_KEY]).map((t) => t.key)).toEqual([MISTAKES_KEY]);
  });
});

describe('saying the day’s words', () => {
  const day = '2026-12-20';
  const plain = makeChoice('everyday', 'A1', undefined, day0);
  const say = (c: typeof plain, goal: number, d = day) => tasksFor(c, goal, d).find((t) => t.key === SAY_KEY);

  it('asks for a share of the words a day, 20% unless chosen, at least one', () => {
    expect(say(plain, 10)?.count).toBe(2);
    expect(say(plain, 30)?.count).toBe(6);
    expect(say(plain, 3)?.count).toBe(1);
    expect(say({ ...plain, say: 0.1 }, 10)?.count).toBe(1);
    expect(say({ ...plain, say: 1 }, 20)?.count).toBe(20);
    expect(sayCount(10, 0.5)).toBe(5);
  });

  it('comes on top of the rotation, and stays when every skill is off', () => {
    const tasks = tasksFor(plain, 20, day);
    expect(tasks).toHaveLength(tasksPerDay(20) + 1);
    const none = (['listening', 'speaking', 'writing', 'grammar'] as const).reduce((x, s) => withFocus(x, s, 'off'), plain);
    expect(tasksFor(none, 20, day).map((t) => t.key)).toEqual([SAY_KEY]);
  });

  it('is gone when turned off, and from days before it began', () => {
    expect(say({ ...plain, say: 0 }, 10)).toBeUndefined();
    expect(say(plain, 10, '2026-12-16')).toBeUndefined();
    expect(say(plain, 10, SAY_SINCE)).toBeDefined();
  });

  it('is ticked by a good try, never by a visit, and the log accepts it', () => {
    const task = say(plain, 10)!;
    expect(visitMatches(task, '/say', null)).toBe(false);
    expect(TASK_KEYS.has(SAY_KEY)).toBe(true);
  });

  it('round-trips through storage, keeping only the offered shares', () => {
    const c = { ...plain, say: 0.5 };
    expect(parseChoice(JSON.parse(JSON.stringify(c)))).toEqual(c);
    expect(parseChoice({ ...plain, say: 0 })!.say).toBe(0);
    expect(parseChoice({ ...plain, say: 0.33 })!.say).toBeUndefined();
    expect(parseChoice(plain)!.say).toBeUndefined();
  });
});

describe('activities, one by one', () => {
  const base = makeChoice('everyday', 'B1', undefined, day0);

  it('never schedules Read Aloud, a tool, even when stored — but still names a past tick', () => {
    expect(TASK_KEYS.has('read-aloud')).toBe(false);
    expect(parseChoice({ ...base, acts: { 'read-aloud': 'more' } })).toEqual(base);
    expect(doneTasks(base, 10, day0, ['read-aloud']).map((t) => t.labelId)).toEqual(['plan.task.readAloud']);
  });

  it('starts as the course designed it, with nothing stored', () => {
    const acts = actsNow(base);
    expect(POOLS.everyday.every((t) => acts[t.key] === 'on')).toBe(true);
    expect(acts['ielts-writing']).toBe('off');
    expect(withAct(base, 'podcast', 'on')).toEqual(base);
  });

  it('stores only changes, replaces the older focus, and schedules what is on', () => {
    const c = withAct({ ...base, focus: { writing: 'off' } }, 'shadowing', 'more');
    expect(c.focus).toBeUndefined();
    expect(c.acts).toEqual({ 'improve-writing': 'off', shadowing: 'more' });
    const keys = new Set(Array.from({ length: 28 }, (_, d) => tasksFor(c, 30, addDays(day0, d))).flat().map((t) => t.key));
    expect(keys.has('shadowing')).toBe(true);
    expect(keys.has('improve-writing')).toBe(false);
  });

  it('covers every key the log accepts, and round-trips through storage', () => {
    expect(CATALOG.every((t) => TASK_KEYS.has(t.key))).toBe(true);
    const c = withAct(base, 'grammar', 'off');
    expect(parseChoice(JSON.parse(JSON.stringify(c)))).toEqual(c);
  });
});

describe('study days and amounts', () => {
  const weekdays: CourseChoice = { ...makeChoice('ielts', 'B1', '6.5', day0), days: [1, 2, 3, 4, 5] };

  it('plans nothing on a rest day, and the rotation skips over it', () => {
    // 2026-11-01 is a Sunday.
    expect(scheduledTasks('ielts', day0, 20, day0, { days: [1, 2, 3, 4, 5] })).toEqual([]);
    const monday = tasksFor(weekdays, 20, '2026-11-02').map((t) => t.key);
    const nextMonday = tasksFor(weekdays, 20, '2026-11-09').map((t) => t.key);
    expect(studyDaysBetween('2026-11-02', '2026-11-09', weekdays.days)).toBe(5);
    expect(monday).not.toEqual(nextMonday);
  });

  it('takes sessions a day apart from the words goal', () => {
    const c = { ...weekdays, sessions: 3, say: 0 };
    expect(tasksFor(c, 5, '2026-11-02')).toHaveLength(3);
    expect(tasksFor({ ...c, sessions: 0 }, 30, '2026-11-02')).toEqual([]);
  });

  it('stretches the finish over rest days', () => {
    const stages = planStages(weekdays, {});
    expect(daysLeft(stages, 20, [1, 2, 3, 4, 5])).toBeGreaterThan(daysLeft(stages, 20));
  });

  it('says how the course lands against a test date', () => {
    const stages = planStages(weekdays, {});
    const near = examOutlook({ ...weekdays, examDate: '2026-11-20' }, stages, 10, '2026-11-02')!;
    expect(near.spare).toBeLessThan(0);
    expect(near.needed).toBeGreaterThan(10);
    expect(examOutlook(weekdays, stages, 10, '2026-11-02')).toBeNull();
  });
});

describe("one day's changes", () => {
  const c: CourseChoice = { ...makeChoice('everyday', 'B1', undefined, day0), say: 0 };
  const day = '2026-11-03';
  const first = tasksFor(c, 20, day)[0].key;

  it('skips a task for that day only', () => {
    const s = skipTask(c, day, first);
    expect(tasksFor(s, 20, day).map((t) => t.key)).not.toContain(first);
    expect(tasksFor(s, 20, addDays(day, 7))).toEqual(tasksFor(c, 20, addDays(day, 7)));
  });

  it('moves a task to the next study day', () => {
    const m = moveTask(c, day, first);
    expect(tasksFor(m, 20, day).map((t) => t.key)).not.toContain(first);
    expect(tasksFor(m, 20, addDays(day, 1)).map((t) => t.key)).toContain(first);
  });

  it('swaps a task, and swapping back clears the change', () => {
    const to = swapOptions(c, 20, day, first)[0].key;
    const s = swapTask(c, day, first, to);
    expect(tasksFor(s, 20, day).map((t) => t.key)).toContain(to);
    expect(swapTask(s, day, to, first).adjust).toBeUndefined();
  });

  it('survives storage, so the reminder reads the same day', () => {
    const s = skipTask(c, day, first);
    expect(parseChoice(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });
});

describe('a stored IELTS course without a band', () => {
  it('falls back to the lowest band for its words, never none', () => {
    const c = parseChoice({ id: 'ielts', level: 'C2', target: 'C2', startedOn: day0 })!;
    expect(c.band).toBe('8.5');
    expect(parseChoice({ id: 'ielts', level: 'B1', target: 'B2', startedOn: day0, band: '9.9' })!.band).toBe('5.5');
  });
});

describe('which IELTS paper', () => {
  const general = { ...makeChoice('ielts', 'B1', '7.0', '2026-12-01'), paper: 'general' as const };
  it('survives storage and a new band, and goes with the course', () => {
    expect(parseChoice(JSON.parse(JSON.stringify(general)))).toEqual(general);
    expect(withCourse(general, 'ielts', '8.0').paper).toBe('general');
    expect(withCourse(general, 'everyday')).not.toHaveProperty('paper');
  });
  it('drops one it doesn’t know', () => {
    expect(parseChoice({ ...general, paper: 'computer' })).not.toHaveProperty('paper');
  });
});

describe('changing the plan’s settings', () => {
  const ielts = { ...makeChoice('ielts', 'B1', '7.0', '2026-12-01'), examDate: '2027-06-01', days: [1, 2], sessions: 3 };

  it('keeps the learner’s days and amount on a new goal, but not the test date or band', () => {
    const c = withCourse(ielts, 'everyday');
    expect(c).toEqual({ id: 'everyday', level: 'B1', target: 'B2', startedOn: '2026-12-01', days: [1, 2], sessions: 3 });
  });

  it('moves the target with the level only on Everyday English', () => {
    expect(withLevel(ielts, 'A1').target).toBe(ielts.target);
    expect(withLevel(withCourse(ielts, 'everyday'), 'A1').target).toBe('A2');
  });

  it('stores nothing for every day, and never drops the last study day', () => {
    expect(withDays(ielts, WEEK)).not.toHaveProperty('days');
    const one = toggleDay(ielts, 2);
    expect(one.days).toEqual([1]);
    expect(toggleDay(one, 1).days).toEqual([1]);
  });

  it('stores sessions only when they differ from what the words imply', () => {
    expect(withSessions(ielts, 20, tasksPerDay(20))).not.toHaveProperty('sessions');
    expect(withSessions(ielts, 20, 0).sessions).toBe(0);
  });
});
