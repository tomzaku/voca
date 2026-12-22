import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useCourse } from '../../hooks/useCourse';
import { useDailyGoal } from '../../hooks/useDailyGoal';
import { localDateString } from '../../hooks/useStreak';
import {
  actsNow, addDays, CATALOG, nextAct, sayCount, sayShare, SAY_PASS, SAY_SHARES, SKILL_ICON, SKILLS, tasksFor, withAct,
  type Act, type CourseChoice, type Skill,
} from '../../lib/course';

/**
 * Which activities the plan picks from, as chips grouped by skill: tap once to
 * put one in, again to see it more often, again to leave it out. Plus how many
 * of the day's words to say aloud. Only the changes are stored
 * (`course.acts`); the rotation in coursePlan.ts does the rest, so tonight's
 * reminder names what this card's week line counts.
 */
export function PlanActivities({ course }: { course: CourseChoice }) {
  const setCourse = useCourse((s) => s.setCourse);
  const goal = useDailyGoal((s) => s.goal);
  const changed = Object.keys(course.acts ?? {}).length > 0 || Object.keys(course.focus ?? {}).length > 0 || course.say !== undefined;
  return (
    <section className="card-game border-accent-cyan p-5 sm:p-6 flex flex-col gap-4">
      <header className="flex items-start gap-3">
        <Icon icon="lucide:shapes" className="text-2xl text-accent-cyan shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-display font-bold text-text-primary"><FormattedMessage id="plan.acts.title" /></h2>
          <p className="text-sm text-text-muted"><FormattedMessage id="plan.acts.hint" /></p>
        </div>
        {changed && (
          <button
            onClick={() => { const { acts: _a, focus: _f, say: _s, ...base } = course; setCourse(base); }}
            className="text-xs font-bold text-text-muted hover:text-text-primary shrink-0"
          >
            <FormattedMessage id="plan.focus.reset" />
          </button>
        )}
      </header>
      <ActivityChips course={course} goal={goal} onChange={setCourse} />
    </section>
  );
}

const CHIP: Record<Act, string> = {
  off: 'border-border bg-bg-card text-text-muted hover:text-text-primary',
  on: 'border-accent-purple bg-accent-purple/10 text-accent-purple',
  more: 'border-accent-orange bg-accent-orange/10 text-accent-orange',
};

/**
 * The chips and the week they add up to, on their own — the plan page saves
 * each tap, onboarding holds them until "Start my plan".
 */
export function ActivityChips({ course, goal, onChange }: {
  course: CourseChoice;
  /** Words a day — onboarding's choice, not yet the saved one. */
  goal: number;
  onChange: (c: CourseChoice) => void;
}) {
  const intl = useIntl();
  const acts = actsNow(course);
  const today = localDateString();

  // What the coming week holds at this mix — the effect of a tap, made visible.
  const perSkill = new Map<Skill, number>();
  for (let d = 0; d < 7; d++) {
    for (const t of tasksFor(course, goal, addDays(today, d))) {
      if (!t.byResult) perSkill.set(t.skill, (perSkill.get(t.skill) ?? 0) + 1);
    }
  }
  const week = SKILLS.filter((s) => perSkill.has(s))
    .map((s) => `${perSkill.get(s)} ${intl.formatMessage({ id: `plan.focus.${s}` }).toLowerCase()}`)
    .join(' · ');

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-bold text-text-muted">
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full border-2 border-border" /><FormattedMessage id="plan.acts.off" /></span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-accent-purple" /><FormattedMessage id="plan.acts.on" /></span>
        <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-accent-orange" /><FormattedMessage id="plan.acts.more" /></span>
      </div>

      {SKILLS.map((skill) => (
        <div key={skill}>
          <p className="flex items-center gap-1.5 mb-2 text-xs font-bold uppercase tracking-wide text-text-muted">
            <Icon icon={SKILL_ICON[skill]} /> <FormattedMessage id={`plan.focus.${skill}`} />
          </p>
          <div className="flex flex-wrap gap-2">
            {CATALOG.filter((t) => t.skill === skill).map((t) => {
              const a = acts[t.key];
              const name = intl.formatMessage({ id: `plan.act.${t.key}` });
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => onChange(withAct(course, t.key, nextAct(a)))}
                  aria-label={intl.formatMessage({ id: `plan.acts.aria.${a}` }, { name })}
                  className={`min-h-11 px-3.5 rounded-full border-2 text-sm font-bold transition-colors ${CHIP[a]}`}
                >
                  {a === 'more' && <span aria-hidden="true">★ </span>}{name}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <SayControl course={course} goal={goal} onChange={onChange} />

      <p className="text-xs font-bold text-accent-cyan">
        {week ? <FormattedMessage id="plan.focus.week" values={{ sessions: week }} /> : <FormattedMessage id="plan.focus.wordsOnly" />}
      </p>
    </div>
  );
}

/**
 * How many of the day's words to say aloud, scoring SAY_PASS or better — a
 * share of the words a day, so it grows with the goal. Off drops the task.
 */
function SayControl({ course, goal, onChange }: {
  course: CourseChoice;
  goal: number;
  onChange: (c: CourseChoice) => void;
}) {
  const intl = useIntl();
  const share = sayShare(course);
  const n = sayCount(goal, share);
  return (
    <div className="flex flex-col gap-2 pt-3 border-t border-border">
      <div className="flex items-center gap-3">
        <Icon icon="lucide:audio-lines" className={`text-lg shrink-0 ${n ? 'text-accent-purple' : 'text-text-muted'}`} />
        <span className="flex-1 min-w-0">
          <span className={`block text-sm font-bold ${n ? 'text-text-primary' : 'text-text-muted line-through'}`}>
            <FormattedMessage id="plan.say.title" />
          </span>
          <span className="block text-xs text-text-muted">
            {n
              ? <FormattedMessage id="plan.say.hint" values={{ n, pass: SAY_PASS }} />
              : <FormattedMessage id="plan.say.offHint" />}
          </span>
        </span>
      </div>
      <div role="radiogroup" aria-label={intl.formatMessage({ id: 'plan.say.title' })} className="flex self-end rounded-lg bg-bg-tertiary p-0.5">
        {SAY_SHARES.map((s) => (
          <button
            key={s}
            role="radio"
            aria-checked={share === s}
            onClick={() => share !== s && onChange({ ...course, say: s })}
            className={`px-2.5 py-1 rounded-md text-xs font-bold tabular-nums transition-colors ${
              share === s
                ? s === 0 ? 'bg-text-muted text-bg-primary' : 'bg-accent-purple text-bg-primary'
                : 'text-text-muted hover:text-text-primary'
            }`}
          >
            {s === 0
              ? <FormattedMessage id="plan.focus.off" />
              : s === 1
                ? <FormattedMessage id="plan.say.all" />
                : intl.formatNumber(s, { style: 'percent' })}
          </button>
        ))}
      </div>
    </div>
  );
}
