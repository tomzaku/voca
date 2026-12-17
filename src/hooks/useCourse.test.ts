import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../lib/planApi', () => ({ fetchPlanDays: vi.fn(async () => null), markPlanTask: vi.fn(async () => null) }));
vi.mock('../lib/settingsApi', () => ({ fetchSettings: vi.fn(async () => null), saveSettings: vi.fn(async () => null) }));

import { markPlanTask } from '../lib/planApi';
import { makeChoice, SAY_KEY } from '../lib/course';
import { useCourse } from './useCourse';
import { useDailyGoal } from './useDailyGoal';
import { localDateString } from './useStreak';

describe('saying words for the plan', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-12-20T10:00:00'));
    useDailyGoal.setState({ goal: 10 });
    useCourse.setState({ course: makeChoice('everyday', 'A1', undefined, '2026-11-01'), log: {}, said: [], saidOn: '2026-12-20' });
    vi.mocked(markPlanTask).mockClear();
  });

  it('counts each word once, only at 70% or better, and ticks at the count', () => {
    const { recordSaid } = useCourse.getState();
    recordSaid('Think', 82);
    recordSaid('think', 90);
    recordSaid('through', 64);
    expect(useCourse.getState().said).toEqual(['think']);
    expect(useCourse.getState().log[localDateString()]).toBeUndefined();
    recordSaid('though', 70);
    expect(useCourse.getState().log[localDateString()]).toContain(SAY_KEY);
    expect(markPlanTask).toHaveBeenCalledWith('2026-12-20', SAY_KEY);
  });

  it('never ticks when the task is off', () => {
    const course = useCourse.getState().course!;
    useCourse.setState({ course: { ...course, say: 0 } });
    for (const w of ['a', 'b', 'c']) useCourse.getState().recordSaid(w, 100);
    expect(useCourse.getState().log[localDateString()]).toBeUndefined();
  });
});
