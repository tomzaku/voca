import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useCourse } from '../../hooks/useCourse';
import { useDailyGoal } from '../../hooks/useDailyGoal';
import { localDateString } from '../../hooks/useStreak';
import {
  addDays, SKILL_ICON, SKILLS, tasksFor, withFocus, type CourseChoice, type FocusLevel, type Skill,
} from '../../lib/course';

const LEVELS: (FocusLevel | 'normal')[] = ['off', 'normal', 'more'];

/**
 * The learner's say in what the plan asks of them: each skill off, as the
 * course has it, or more. Only the choice is stored (`course.focus`); the
 * rotation in coursePlan.ts does the rest, so tonight's reminder names the
 * same sessions this card's week line counts.
 */
export function PlanFocus({ course }: { course: CourseChoice }) {
  const setCourse = useCourse((s) => s.setCourse);
  const goal = useDailyGoal((s) => s.goal);
  return (
    <section className="card-game border-accent-cyan p-5 sm:p-6 flex flex-col gap-4">
      <header className="flex items-start gap-3">
        <Icon icon="lucide:sliders-horizontal" className="text-2xl text-accent-cyan shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-display font-bold text-text-primary"><FormattedMessage id="plan.focus.title" /></h2>
          <p className="text-sm text-text-muted"><FormattedMessage id="plan.focus.hint" /></p>
        </div>
        {Object.keys(course.focus ?? {}).length > 0 && (
          <button
            onClick={() => setCourse(SKILLS.reduce((c, s) => withFocus(c, s, 'normal'), course))}
            className="text-xs font-bold text-text-muted hover:text-text-primary shrink-0"
          >
            <FormattedMessage id="plan.focus.reset" />
          </button>
        )}
      </header>
      <FocusControls course={course} goal={goal} onChange={setCourse} />
    </section>
  );
}

/**
 * The switches and the week they add up to, on their own — the plan page
 * saves each tap, onboarding holds them until "Start my plan".
 */
export function FocusControls({ course, goal, onChange }: {
  course: CourseChoice;
  /** Words a day — onboarding's choice, not yet the saved one. */
  goal: number;
  onChange: (c: CourseChoice) => void;
}) {
  const intl = useIntl();
  const focus = course.focus ?? {};
  const today = localDateString();

  // What the coming week holds at this mix — the effect of a tap, made visible.
  const perSkill = new Map<Skill, number>();
  for (let d = 0; d < 7; d++) {
    for (const t of tasksFor(course, goal, addDays(today, d))) perSkill.set(t.skill, (perSkill.get(t.skill) ?? 0) + 1);
  }
  const week = SKILLS.filter((s) => perSkill.has(s))
    .map((s) => `${perSkill.get(s)} ${intl.formatMessage({ id: `plan.focus.${s}` }).toLowerCase()}`)
    .join(' · ');

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {SKILLS.map((skill) => {
          const current = focus[skill] ?? 'normal';
          return (
            <li key={skill} className="flex items-center gap-3">
              <Icon icon={SKILL_ICON[skill]} className={`text-lg shrink-0 ${current === 'off' ? 'text-text-muted' : 'text-accent-purple'}`} />
              <span className={`flex-1 min-w-0 text-sm font-bold ${current === 'off' ? 'text-text-muted line-through' : 'text-text-primary'}`}>
                <FormattedMessage id={`plan.focus.${skill}`} />
              </span>
              <div role="radiogroup" aria-label={intl.formatMessage({ id: `plan.focus.${skill}` })} className="flex rounded-lg bg-bg-tertiary p-0.5">
                {LEVELS.map((level) => (
                  <button
                    key={level}
                    role="radio"
                    aria-checked={current === level}
                    onClick={() => current !== level && onChange(withFocus(course, skill, level))}
                    className={`px-2.5 py-1 rounded-md text-xs font-bold transition-colors ${
                      current === level
                        ? level === 'off' ? 'bg-text-muted text-bg-primary' : level === 'more' ? 'bg-accent-orange text-bg-primary' : 'bg-accent-purple text-bg-primary'
                        : 'text-text-muted hover:text-text-primary'
                    }`}
                  >
                    <FormattedMessage id={`plan.focus.${level}`} />
                  </button>
                ))}
              </div>
            </li>
          );
        })}
      </ul>

      <p className="text-xs text-text-muted">
        {week ? <FormattedMessage id="plan.focus.week" values={{ sessions: week }} /> : <FormattedMessage id="plan.focus.wordsOnly" />}
      </p>
    </div>
  );
}
