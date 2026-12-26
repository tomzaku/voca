import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage } from 'react-intl';
import TextareaAutosize from 'react-textarea-autosize';
import { ieltsWritingQuestions, randomIeltsWritingQuestion, type IeltsWritingQuestion } from '../../data/ieltsWriting';
import { useIeltsPaper } from '../../hooks/useIeltsPaper';
import { recordResults } from '../../hooks/useIeltsResults';
import { useSittingClock, type IeltsSitting } from '../../hooks/useIeltsSitting';
import { IELTS_MIN_TO_SCORE, useIeltsWritingScore, wordCount } from '../../hooks/useIeltsWritingScore';
import { useIsPro } from '../../hooks/useProStatus';
import { shortEssayBand, writingBand } from '../../lib/ieltsBand';
import { EXAM_MINUTES, type Sitting } from '../../lib/ieltsSitting';
import { IeltsPrompt, ScoreCard } from '../IeltsWritingPage';
import { BAR_BUTTON, HandIn, StageBar } from './StageBar';

// The mock test's Writing: both tasks on one hour's clock, then marked
// together. The essays stay with the sitting, so marking that failed, or that
// waited for Pro, can still be done later.

const LIMIT = EXAM_MINUTES.writing * 60;
const MAX_ESSAY = 8000;
const TASKS = [0, 1] as const;
type Writing = NonNullable<Sitting['writing']>;

export function WritingStage({ test, userId, onExit }: { test: IeltsSitting; userId: string; onExit: () => void }) {
  const { sitting, update } = test;
  const [paper] = useIeltsPaper();
  const part = sitting?.writing;
  useEffect(() => {
    if (part) return;
    const id = (task: 1 | 2) => randomIeltsWritingQuestion({ paper, task }).id;
    update((s) => (s.writing ? s : { ...s, writing: { ids: [id(1), id(2)], essays: ['', ''], seconds: 0, bands: [null, null] } }));
  }, [part, paper, update]);
  const questions = part?.ids.flatMap((id) => ieltsWritingQuestions.find((q) => q.id === id) ?? []);
  if (!sitting || !part || questions?.length !== 2) return null;
  return sitting.done.includes('writing')
    ? <Marked test={test} part={part} questions={questions} userId={userId} onExit={onExit} />
    : <Desk test={test} part={part} questions={questions} userId={userId} />;
}

/** Keeps the bands so far; the test's Writing band once both are in. */
function keepBands(test: IeltsSitting, userId: string, bands: Writing['bands']) {
  const now = test.current();
  if (!now?.writing || !now.writing.bands.includes(null)) return;
  test.update((s) => (s.writing ? { ...s, writing: { ...s.writing, bands } } : s));
  if (bands.includes(null)) return;
  const band = writingBand(bands[0], bands[1])!;
  recordResults(userId, [{ skill: 'writing', itemId: now.writing.ids.join('+'), at: Date.now(), mock: now.id, band: { low: band, high: band } }]);
}

function Desk({ test, part, questions, userId }: { test: IeltsSitting; part: Writing; questions: IeltsWritingQuestion[]; userId: string }) {
  const { update } = test;
  const [at, setAt] = useState<0 | 1>(0);
  const handIn = () => {
    const now = test.current();
    if (!now?.writing || now.done.includes('writing')) return;
    // Too short to send, but not too short to have a band.
    keepBands(test, userId, now.writing.essays.map((e) => { const n = wordCount(e); return n < IELTS_MIN_TO_SCORE ? shortEssayBand(n) : null; }) as Writing['bands']);
    test.finish('writing');
    window.scrollTo({ top: 0 });
  };
  useSittingClock(true, (passed) => {
    update((s) => (s.writing ? { ...s, writing: { ...s.writing, seconds: s.writing.seconds + passed } } : s));
    if ((test.current()?.writing?.seconds ?? 0) >= LIMIT) handIn();
  });
  const words = part.essays.map(wordCount);
  return (
    <>
      <div className="flex gap-2 mb-3" role="group">
        {TASKS.map((i) => (
          <button key={i} onClick={() => setAt(i)} aria-pressed={i === at} className={`px-3.5 py-1.5 rounded-full border text-xs font-bold cursor-pointer tabular-nums ${i === at ? 'border-accent-cyan bg-accent-cyan/10 text-accent-cyan' : 'border-border text-text-secondary hover:text-text-primary'}`}>
            <FormattedMessage id={i === 0 ? 'writing.ieltsTask1Short' : 'writing.ieltsTask2Short'} /> · {words[i]}/{questions[i].minWords}
          </button>
        ))}
      </div>
      <IeltsPrompt question={questions[at]} scored={false} />
      <TextareaAutosize
        key={at}
        autoFocus
        value={part.essays[at]}
        onChange={(e) => { const v = e.target.value.slice(0, MAX_ESSAY); update((s) => (s.writing ? { ...s, writing: { ...s.writing, essays: s.writing.essays.map((x, i) => (i === at ? v : x)) as [string, string] } } : s)); }}
        minRows={12}
        aria-label={questions[at].prompt}
        // It's a spelling test too.
        spellCheck={false} autoCorrect="off" autoCapitalize="off"
        className="w-full rounded-2xl border border-border bg-bg-card p-4 sm:p-5 text-base text-text-primary leading-relaxed outline-none focus:border-accent-cyan/60 resize-none"
      />
      <StageBar left={Math.max(0, LIMIT - part.seconds)}>
        <span className="text-sm font-bold tabular-nums text-text-muted"><FormattedMessage id="ielts.words" values={{ count: words[at] }} /></span>
        <HandIn blank={words.filter((n) => n === 0).length} onHandIn={handIn} />
      </StageBar>
    </>
  );
}

function Marked({ test, part, questions, userId, onExit }: { test: IeltsSitting; part: Writing; questions: IeltsWritingQuestion[]; userId: string; onExit: () => void }) {
  const { isPro, loading } = useIsPro();
  const first = useIeltsWritingScore(), second = useIeltsWritingScore();
  const scorers = [first, second];
  const waiting = part.bands.includes(null);
  const scoring = first.scoring || second.scoring;

  const mark = async () => {
    const got = await Promise.all(TASKS.map(async (i) => part.bands[i] ?? (await scorers[i].score(questions[i], part.essays[i]))?.bandOverall ?? null));
    // Started again meanwhile: these aren't that test's.
    if (test.current()?.writing?.ids.join() === part.ids.join()) keepBands(test, userId, got as Writing['bands']);
  };
  const markRef = useRef(mark);
  useEffect(() => { markRef.current = mark; });
  // Straight away, once: nobody finishes a test to press "mark it".
  const canMark = !loading && isPro;
  useEffect(() => {
    if (!canMark || !test.current()?.writing?.bands.includes(null)) return;
    const t = setTimeout(() => void markRef.current(), 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once it can be marked, not whenever the sitting changes
  }, [canMark]);

  return (
    <>
      <div className="space-y-6">
        {TASKS.map((i) => {
          const { result } = scorers[i];
          const band = part.bands[i];
          return (
            <section key={i}>
              <IeltsPrompt question={questions[i]} scored />
              {result ? <ScoreCard result={result} task={i + 1} />
                : band !== null ? (
                  <p className="text-sm font-bold text-text-primary">
                    {wordCount(part.essays[i]) < IELTS_MIN_TO_SCORE ? <FormattedMessage id="ielts.tooShort" values={{ band: band.toFixed(1) }} /> : <FormattedMessage id="writing.ieltsBand" values={{ band: band.toFixed(1) }} />}
                  </p>
                ) : scorers[i].scoring && (
                  <p role="status" className="flex items-center gap-2 text-sm text-text-muted"><Icon icon="lucide:loader-circle" width={16} className="animate-spin" /> <FormattedMessage id="ielts.marking" /></p>
                )}
              {part.essays[i].trim() && (
                <details className="mt-3 rounded-xl border border-border bg-bg-card px-4 py-3">
                  <summary className="text-sm font-bold text-text-secondary cursor-pointer"><FormattedMessage id="ielts.essay" /></summary>
                  <p className="mt-2 text-sm text-text-primary leading-relaxed whitespace-pre-wrap">{part.essays[i]}</p>
                </details>
              )}
            </section>
          );
        })}
      </div>
      <StageBar>
        {waiting && !scoring && !loading && (
          <button onClick={() => void mark()} className="h-10 px-4 rounded-full text-sm font-bold text-accent-cyan hover:bg-bg-hover cursor-pointer flex items-center gap-1.5">
            <Icon icon="lucide:award" width={16} /> <FormattedMessage id="ielts.mark" />
            {!isPro && <span className="text-[9px] px-1 py-px rounded bg-accent-cyan/15 font-extrabold uppercase tracking-wider">Pro</span>}
          </button>
        )}
        {/* Leaving stops the marking, so it waits for it. */}
        <button onClick={onExit} disabled={scoring} className={BAR_BUTTON}><FormattedMessage id="ielts.done" /></button>
      </StageBar>
    </>
  );
}
