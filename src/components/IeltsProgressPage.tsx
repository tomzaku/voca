import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Link } from 'react-router-dom';
import { useCourse } from '../hooks/useCourse';
import { useIeltsPicture } from '../hooks/useIeltsPicture';
import { useIeltsSitting } from '../hooks/useIeltsSitting';
import { localDateString } from '../hooks/useStreak';
import { daysBetween } from '../lib/course';
import { overallBand, weakest, type Estimate } from '../lib/ieltsBand';
import { IELTS_SKILLS, type IeltsSkill } from '../lib/ieltsResults';
import { bandLabel, SKILL_META } from '../lib/ieltsSkillMeta';
import { BandTrend } from './BandTrend';

// Where a learner stands in all four skills at once: the estimated band in
// each, which way it's going, and how far there is to the one they're after.
// The working out is lib/ieltsBand's.

const CARD = 'rounded-2xl border border-border bg-bg-card';

function Figure({ labelId, children }: { labelId: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-4xl font-display font-bold tabular-nums text-text-primary leading-none">{children}</div>
      <div className="mt-1.5 text-[11px] font-bold uppercase tracking-wide text-text-muted"><FormattedMessage id={labelId} /></div>
    </div>
  );
}

function SkillCard({ skill, estimate, target, focus }: { skill: IeltsSkill; estimate: Estimate | null; target: number | null; focus: boolean }) {
  const intl = useIntl();
  // Practice can't measure Listening: only a mock keeps the transcript back.
  const toMock = !estimate && skill === 'listening';
  const gap = estimate && target !== null ? target - (estimate.high ?? estimate.band) : null;
  const name = intl.formatMessage({ id: `ielts.${skill}` });
  return (
    <Link to={toMock ? '/ielts/mock' : SKILL_META[skill].path} className={`${CARD} flex flex-col p-4 sm:p-5 hover:border-accent-cyan/50 transition-colors ${focus ? 'border-accent-orange/60' : ''}`}>
      <span className="flex items-center gap-2 text-sm font-bold text-text-secondary">
        <Icon icon={SKILL_META[skill].icon} width={17} className="text-accent-cyan" /> {name}
        <Icon icon="lucide:chevron-right" width={16} className="ml-auto text-text-muted" />
      </span>
      {estimate ? (
        <>
          <span className="mt-2 mb-4 flex flex-wrap items-baseline gap-x-3">
            <span className="text-3xl font-display font-bold tabular-nums text-text-primary">{bandLabel(estimate)}</span>
            {gap !== null && (
              <span className={`text-xs font-bold ${gap > 0 ? 'text-text-muted' : 'text-accent-green'}`}>
                <FormattedMessage id={gap > 0 ? 'ielts.gap' : 'ielts.reached'} values={{ gap: gap.toFixed(1) }} />
              </span>
            )}
            {focus && <span className="text-xs font-bold text-accent-orange"><FormattedMessage id="ielts.focus" /></span>}
          </span>
          {/* One attempt isn't a trend. */}
          {estimate.trend.length > 1 && <span className="mt-auto"><BandTrend points={estimate.trend} target={target} label={name} /></span>}
        </>
      ) : <span className="mt-3 text-sm text-text-muted"><FormattedMessage id={toMock ? 'ielts.needMock' : 'ielts.noBand'} /></span>}
    </Link>
  );
}

export function IeltsProgressPage() {
  const intl = useIntl();
  const { skills, mocks } = useIeltsPicture();
  const { sitting } = useIeltsSitting();
  const course = useCourse((s) => s.course);
  const target = course?.id === 'ielts' && course.band ? Number(course.band) : null;
  const days = course?.id === 'ielts' && course.examDate ? daysBetween(localDateString(), course.examDate) : null;
  const overall = overallBand(skills);
  const focus = weakest(skills, target);
  const going = !!sitting && sitting.done.length < IELTS_SKILLS.length;

  return (
    <div className="max-w-page mx-auto px-4 py-8">
      <h1 className="mb-6 text-base font-bold text-text-primary"><FormattedMessage id="ielts.title" /></h1>
      <div className="max-w-4xl mx-auto space-y-4">
        <section className={`${CARD} p-5 flex flex-wrap items-center gap-x-10 gap-y-5`}>
          <Figure labelId="ielts.overall">{overall === null ? '–' : overall.toFixed(1)}</Figure>
          {target === null
            ? <Link to="/plan" className="text-sm font-bold text-accent-cyan hover:underline"><FormattedMessage id="ielts.setTarget" /></Link>
            : <Figure labelId="ielts.target">{target.toFixed(1)}</Figure>}
          {days !== null && days >= 0 && (
            <span className="flex items-center gap-1.5 text-sm font-bold text-text-secondary"><Icon icon="lucide:calendar" width={16} /> <FormattedMessage id="ielts.daysLeft" values={{ count: days }} /></span>
          )}
          <Link to="/ielts/mock" className="btn-3d sm:ml-auto inline-flex items-center gap-2 px-5 py-2.5 text-sm font-bold bg-accent-cyan text-bg-primary">
            <Icon icon="lucide:clipboard-check" width={17} /> <FormattedMessage id={going ? 'ielts.mockContinue' : 'ielts.mock'} />
          </Link>
        </section>

        <div className="grid gap-4 sm:grid-cols-2">
          {IELTS_SKILLS.map((s) => <SkillCard key={s} skill={s} estimate={skills[s]} target={target} focus={focus === s} />)}
        </div>
        <p className="text-xs text-text-muted"><FormattedMessage id="ielts.estimate" /></p>

        {mocks.length > 0 && (
          <section className={`${CARD} p-4 sm:p-5 overflow-x-auto`}>
            <h2 className="mb-2 text-sm font-bold text-text-secondary"><FormattedMessage id="ielts.mocks" /></h2>
            <table className="w-full text-sm tabular-nums">
              <thead>
                <tr className="text-left text-text-muted">
                  <th />
                  {IELTS_SKILLS.map((s) => (
                    <th key={s} className="py-1.5 pr-3 font-normal"><Icon icon={SKILL_META[s].icon} width={15} role="img" aria-label={intl.formatMessage({ id: `ielts.${s}` })} /></th>
                  ))}
                  <th className="py-1.5 text-right text-xs font-bold"><FormattedMessage id="ielts.overall" /></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {mocks.map((m) => (
                  <tr key={m.id}>
                    <td className="py-2 pr-3 whitespace-nowrap text-text-secondary">{intl.formatDate(m.at, { day: 'numeric', month: 'short', year: '2-digit' })}</td>
                    {IELTS_SKILLS.map((s) => <td key={s} className="py-2 pr-3 whitespace-nowrap text-text-primary">{m.skills[s] ? bandLabel(m.skills[s]) : '–'}</td>)}
                    <td className="py-2 text-right font-bold text-text-primary">{m.overall?.toFixed(1) ?? '–'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </div>
    </div>
  );
}
