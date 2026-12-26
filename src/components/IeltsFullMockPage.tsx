import { lazy, Suspense, useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage } from 'react-intl';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useIeltsResults } from '../hooks/useIeltsResults';
import { useIeltsSitting } from '../hooks/useIeltsSitting';
import { useIsPro } from '../hooks/useProStatus';
import { mockReport } from '../lib/ieltsBand';
import { IELTS_SKILLS, type IeltsSkill } from '../lib/ieltsResults';
import { EXAM_MINUTES } from '../lib/ieltsSitting';
import { bandLabel, SKILL_META } from '../lib/ieltsSkillMeta';

// A whole mock IELTS test. One screen is both the way in and the report: the
// four parts, each to sit in one go but not all in one day, filling with bands
// as they're handed in. Each part loads its own question bank when it's opened.

const ListeningStage = lazy(() => import('./ieltsmock/ListeningStage').then((m) => ({ default: m.ListeningStage })));
const ReadingStage = lazy(() => import('./ieltsmock/ReadingStage').then((m) => ({ default: m.ReadingStage })));
const WritingStage = lazy(() => import('./ieltsmock/WritingStage').then((m) => ({ default: m.WritingStage })));
const SpeakingStage = lazy(() => import('./ieltsmock/SpeakingStage').then((m) => ({ default: m.SpeakingStage })));
const SpeakingReview = lazy(() => import('./ieltsmock/SpeakingStage').then((m) => ({ default: m.SpeakingReview })));

export function IeltsFullMockPage() {
  const { user } = useAuth();
  const { isPro, loading } = useIsPro();
  const test = useIeltsSitting();
  const { sitting } = test;
  const { results } = useIeltsResults();
  const [params, setParams] = useSearchParams();
  const open = sitting ? IELTS_SKILLS.find((s) => s === params.get('part')) ?? null : null;
  useEffect(() => { window.scrollTo({ top: 0 }); }, [open]);
  const report = sitting ? mockReport(sitting.id, results) : null;
  // Decided when it's opened: Speaking marks itself after it's finished, and
  // turning into the review then would throw that away.
  const [reviewing, setReviewing] = useState(() => !!report?.skills.speaking);

  const go = (skill: IeltsSkill) => {
    if (!sitting) test.start();
    setReviewing(!!report?.skills[skill]);
    setParams({ part: skill });
  };
  const exit = () => setParams({}, { replace: true });
  const [sure, setSure] = useState(false);
  const allDone = !!sitting && IELTS_SKILLS.every((s) => sitting.done.includes(s));
  const next = IELTS_SKILLS.find((s) => !sitting?.done.includes(s));
  const restart = () => {
    if (!allDone && !sure) { setSure(true); return; }
    setSure(false);
    test.start();
  };

  const userId = user?.id ?? '';
  return (
    <div className="max-w-page mx-auto px-4 py-6">
      <h1 className="flex items-center gap-1.5 mb-5 text-base min-w-0">
        <Link to="/ielts" className="font-medium text-text-muted hover:text-text-secondary transition-colors"><FormattedMessage id="ielts.title" /></Link>
        <span className="text-text-muted/50">/</span>
        {open ? (
          <>
            <Link to="/ielts/mock" className="font-medium text-text-muted hover:text-text-secondary transition-colors"><FormattedMessage id="ielts.mock" /></Link>
            <span className="text-text-muted/50">/</span>
            <span className="font-bold text-text-primary"><FormattedMessage id={`ielts.${open}`} /></span>
          </>
        ) : <span className="font-bold text-text-primary"><FormattedMessage id="ielts.mock" /></span>}
      </h1>

      {open && sitting ? (
        // A new test is a new paper: nothing carried over from the last.
        <Suspense key={sitting.id} fallback={<Icon icon="lucide:loader-circle" width={24} className="mx-auto mt-16 animate-spin text-text-muted" />}>
          {open === 'reading' ? <ReadingStage test={test} userId={userId} onExit={exit} /> : (
            <div className="max-w-3xl mx-auto">
              {open === 'listening' && <ListeningStage test={test} userId={userId} onExit={exit} />}
              {open === 'writing' && <WritingStage test={test} userId={userId} onExit={exit} />}
              {open === 'speaking' && (reviewing ? <SpeakingReview mock={sitting.id} onExit={exit} /> : <SpeakingStage test={test} onExit={exit} />)}
            </div>
          )}
        </Suspense>
      ) : (
        <div className="max-w-2xl mx-auto">
          {report?.overall != null && (
            <p className="mb-5 text-center">
              <span className="block text-5xl font-display font-bold tabular-nums text-text-primary">{report.overall.toFixed(1)}</span>
              <span className="text-xs font-bold uppercase tracking-wide text-text-muted"><FormattedMessage id="ielts.overall" /></span>
            </p>
          )}
          <ul className="rounded-2xl border border-border bg-bg-card divide-y divide-border">
            {IELTS_SKILLS.map((skill) => {
              const done = !!sitting?.done.includes(skill);
              const band = report?.skills[skill], score = report?.scores[skill];
              const label = !done ? (sitting?.[skill as 'listening' | 'reading' | 'writing'] ? 'continue' : 'start')
                : band ? 'review' : skill === 'writing' ? 'mark' : 'again';
              return (
                <li key={skill} className="flex items-center gap-3.5 p-4">
                  <span className="w-11 h-11 shrink-0 rounded-xl bg-accent-cyan/10 text-accent-cyan flex items-center justify-center"><Icon icon={SKILL_META[skill].icon} width={21} /></span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-[15px] font-bold text-text-primary"><FormattedMessage id={`ielts.${skill}`} /></span>
                    <span className="block text-xs text-text-muted tabular-nums">
                      {score ? `${score.correct}/${score.total}` : done ? !band && <FormattedMessage id="ielts.notMarked" /> : <FormattedMessage id="ielts.minutes" values={{ minutes: EXAM_MINUTES[skill] }} />}
                    </span>
                  </span>
                  {band && <span className="text-xl font-display font-bold tabular-nums text-text-primary">{bandLabel(band)}</span>}
                  <button onClick={() => go(skill)} className={`shrink-0 h-9 px-4 rounded-full text-xs font-bold cursor-pointer ${skill === next ? 'bg-accent-cyan text-bg-primary hover:opacity-90' : 'bg-bg-tertiary text-text-secondary hover:text-text-primary'}`}>
                    <FormattedMessage id={`ielts.${label}`} />
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            {!loading && !isPro && <p className="flex-1 text-xs text-text-muted"><FormattedMessage id="ielts.proNote" /></p>}
            {!!sitting && (allDone || next !== 'listening' || !!sitting.listening) && (
              <button onClick={restart} onBlur={() => setSure(false)} className={`ml-auto h-9 px-4 rounded-full text-xs font-bold cursor-pointer flex items-center gap-1.5 ${allDone ? 'bg-accent-cyan text-bg-primary' : sure ? 'text-accent-red bg-accent-red/10' : 'text-text-muted hover:text-text-primary'}`}>
                <Icon icon="lucide:rotate-ccw" width={14} /> <FormattedMessage id={allDone ? 'ielts.newTest' : sure ? 'ielts.sure' : 'ielts.startOver'} />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
