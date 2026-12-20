import { describe, expect, it } from 'vitest';
import { TASK_KEYS } from '../../../supabase/functions/_shared/coursePlan.ts';
import { PLAN_ACTIVITY, WORDS_ACTIVITY } from './planTasks';
import { findActivity } from './registry';

// A course can schedule any of TASK_KEYS; each must lead somewhere in the
// world, or its line in the plan would open nothing.

describe('plan tasks in the world', () => {
  it('has an activity for every task a course can schedule', () => {
    expect([...TASK_KEYS].filter((k) => !PLAN_ACTIVITY[k])).toEqual([]);
  });
  it('points only at activities that exist', () => {
    const ids = [...Object.values(PLAN_ACTIVITY), WORDS_ACTIVITY];
    expect(ids.filter((id) => !findActivity(id))).toEqual([]);
  });
});
