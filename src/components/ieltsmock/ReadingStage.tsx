import { useEffect, useState } from 'react';
import { FormattedMessage } from 'react-intl';
import { readingPassages } from '../../data/ieltsReading';
import { recordResults } from '../../hooks/useIeltsResults';
import { useSittingClock, type IeltsSitting } from '../../hooks/useIeltsSitting';
import { useIeltsReadingProgress } from '../../hooks/useListeningProgress';
import { EXAM_MINUTES, pickFresh, type Sitting } from '../../lib/ieltsSitting';
import { answeredCount, questionCount, rightCount } from '../../lib/readingRules';
import { ReadingPanes, ReadingSides, type ReadingSide } from '../ReadingPanes';
import { BAR_BUTTON, HandIn, StageBar } from './StageBar';

// The mock test's Reading: three passages, each harder than the last, on one
// hour's clock that hands them in when it runs out.

const LIMIT = EXAM_MINUTES.reading * 60;

function draw(): NonNullable<Sitting['reading']> {
  const done = useIeltsReadingProgress.getState().questions;
  const ids = ([1, 2, 3] as const).map((level) => pickFresh(readingPassages.filter((p) => p.level === level), done).id);
  return { ids, answers: ids.map(() => ({})), seconds: 0 };
}

export function ReadingStage({ test, userId, onExit }: { test: IeltsSitting; userId: string; onExit: () => void }) {
  const { sitting, update } = test;
  const part = sitting?.reading;
  const checked = !!sitting?.done.includes('reading');
  const [at, setAt] = useState(0);
  const [side, setSide] = useState<ReadingSide>('passage');
  useEffect(() => { if (!part) update((s) => (s.reading ? s : { ...s, reading: draw() })); }, [part, update]);

  const handIn = () => {
    const now = test.current();
    if (!now?.reading || now.done.includes('reading')) return;
    const when = Date.now();
    const results = now.reading.ids.flatMap((id, i) => {
      const p = readingPassages.find((x) => x.id === id);
      return p ? [{ skill: 'reading' as const, itemId: id, at: when, mock: now.id, score: { correct: rightCount(p, now.reading!.answers[i]), total: questionCount(p) } }] : [];
    });
    recordResults(userId, results);
    results.forEach((r) => useIeltsReadingProgress.getState().markPracticed(r.itemId, r.score));
    test.finish('reading');
    setAt(0);
    setSide('questions');
    window.scrollTo({ top: 0 });
  };
  useSittingClock(!!part && !checked, (passed) => {
    update((s) => (s.reading ? { ...s, reading: { ...s.reading, seconds: s.reading.seconds + passed } } : s));
    if ((test.current()?.reading?.seconds ?? 0) >= LIMIT) handIn();
  });

  if (!part) return null;
  const passages = part.ids.map((id) => readingPassages.find((p) => p.id === id));
  const passage = passages[at];
  const total = passages.reduce((n, p) => n + (p ? questionCount(p) : 0), 0);
  const answered = part.answers.reduce((n, a) => n + answeredCount(a), 0);
  return (
    <>
      <div className="flex gap-2 mb-3" role="group">
        {passages.map((p, i) => p && (
          <button key={p.id} onClick={() => { setAt(i); setSide(checked ? 'questions' : 'passage'); }} aria-pressed={i === at} className={`px-3.5 py-1.5 rounded-full border text-xs font-bold cursor-pointer tabular-nums ${i === at ? 'border-accent-cyan bg-accent-cyan/10 text-accent-cyan' : 'border-border text-text-secondary hover:text-text-primary'}`}>
            <FormattedMessage id="reading.passage" values={{ level: i + 1 }} /> · {checked ? rightCount(p, part.answers[i]) : answeredCount(part.answers[i])}/{questionCount(p)}
          </button>
        ))}
      </div>
      {passage && (
        <ReadingPanes
          key={`${passage.id}:${checked}`}
          passage={passage} answers={part.answers[at]} checked={checked} side={side} onSide={setSide}
          onAnswer={(n, v) => update((s) => (s.reading ? { ...s, reading: { ...s.reading, answers: s.reading.answers.map((a, i) => (i === at ? { ...a, [n]: v } : a)) } } : s))}
        />
      )}
      <StageBar left={checked ? undefined : Math.max(0, LIMIT - part.seconds)} answered={checked ? undefined : answered} total={checked ? undefined : total}>
        {checked ? <button onClick={onExit} className={BAR_BUTTON}><FormattedMessage id="ielts.done" /></button> : <HandIn blank={total - answered} onHandIn={handIn} />}
        <ReadingSides side={side} onSide={setSide} />
      </StageBar>
    </>
  );
}
