import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { readingPassages, type ReadingPassage } from '../data/ieltsReading';
import { useIeltsResults } from '../hooks/useIeltsResults';
import { useIeltsReadingProgress } from '../hooks/useListeningProgress';
import { useReadingDrafts } from '../hooks/useReadingDraft';
import { answeredCount, questionCount, READING_SECONDS, rightCount, type ReadingAnswers } from '../lib/readingRules';
import { playCorrect } from '../lib/sfx';
import { ReadingPanes, ReadingSides, type ReadingSide } from './ReadingPanes';

// "IELTS Reading" — a passage beside its questions (ReadingPanes). Checked all
// at once, then every answer points to the line that settles it.

const HOME = '/reading/ielts';
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/* ─── The open passage ───────────────────────────────────────── */

function PassageView({ passage, onAgain }: { passage: ReadingPassage; onAgain: () => void }) {
  const intl = useIntl();
  const navigate = useNavigate();
  const total = questionCount(passage);
  const { record } = useIeltsResults({ freshFor: Infinity });

  const [draft] = useState(() => useReadingDrafts.getState().drafts[passage.id]);
  const [answers, setAnswers] = useState<ReadingAnswers>(draft?.answers ?? {});
  const [seconds, setSeconds] = useState(draft?.seconds ?? 0);
  const [checked, setChecked] = useState(false);
  const [side, setSide] = useState<ReadingSide>('passage');

  // The clock runs while it's on screen: a phone put away isn't reading time.
  useEffect(() => {
    if (checked) return;
    const t = setInterval(() => { if (!document.hidden) setSeconds((s) => s + 1); }, 1000);
    return () => clearInterval(t);
  }, [checked]);
  const latest = useRef({ answers, seconds, checked });
  useEffect(() => { latest.current = { answers, seconds, checked }; });
  useEffect(() => {
    const keep = () => {
      const { checked: done, ...now } = latest.current;
      if (!done && answeredCount(now.answers)) useReadingDrafts.getState().save(passage.id, now);
    };
    window.addEventListener('pagehide', keep);
    return () => { window.removeEventListener('pagehide', keep); keep(); };
  }, [passage.id]);

  const right = checked ? rightCount(passage, answers) : 0;
  const check = () => {
    const correct = rightCount(passage, answers);
    setChecked(true);
    setSide('questions');
    useReadingDrafts.getState().clear(passage.id);
    useIeltsReadingProgress.getState().markPracticed(passage.id, { correct, total });
    record([{ skill: 'reading', itemId: passage.id, at: Date.now(), score: { correct, total } }]);
    if (correct === total) playCorrect();
    window.scrollTo({ top: 0 });
  };

  const next = readingPassages[(readingPassages.indexOf(passage) + 1) % readingPassages.length];
  const left = READING_SECONDS - seconds;
  const time = checked ? clock(seconds) : left >= 0 ? clock(left) : `+${clock(-left)}`;

  return (
    <>
      <ReadingPanes passage={passage} answers={answers} checked={checked} side={side} onSide={setSide} onAnswer={(n, v) => setAnswers((a) => ({ ...a, [n]: v }))} />

      <div className="sticky bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[5] mt-4 mx-auto max-w-xl p-2 rounded-2xl border border-border bg-bg-card/95 backdrop-blur shadow-lg flex flex-wrap items-center gap-2">
        <ReadingSides side={side} onSide={setSide} />
        <span title={intl.formatMessage({ id: checked ? 'reading.timeUsed' : 'reading.timeLeft' })} className={`flex items-center gap-1.5 px-2 text-sm font-bold tabular-nums ${!checked && left < 0 ? 'text-accent-orange' : 'text-text-secondary'}`}>
          <Icon icon="lucide:clock" width={15} /> {time}
        </span>
        <span className={`text-sm font-bold tabular-nums ${checked ? 'text-base text-accent-green' : 'text-text-muted'}`}>{checked ? right : answeredCount(answers)}/{total}</span>
        <span className="flex-1" />
        {checked ? (
          <>
            <button onClick={onAgain} aria-label={intl.formatMessage({ id: 'reading.again' })} title={intl.formatMessage({ id: 'reading.again' })} className="w-10 h-10 rounded-full flex items-center justify-center text-text-secondary hover:bg-bg-hover cursor-pointer"><Icon icon="lucide:rotate-ccw" width={17} /></button>
            <button onClick={() => navigate(`${HOME}/${next.id}`)} className="h-10 px-5 rounded-full text-sm font-bold bg-accent-cyan text-bg-primary hover:opacity-90 cursor-pointer flex items-center gap-2"><FormattedMessage id="reading.next" /> <Icon icon="lucide:arrow-right" width={16} /></button>
          </>
        ) : (
          <button onClick={check} disabled={!answeredCount(answers)} className="h-10 px-5 rounded-full text-sm font-bold bg-accent-cyan text-bg-primary hover:opacity-90 disabled:opacity-40 cursor-pointer disabled:cursor-default"><FormattedMessage id="reading.check" /></button>
        )}
      </div>
    </>
  );
}

/* ─── The list ───────────────────────────────────────────────── */

const TOPIC_ICON: Record<string, string> = {
  History: 'lucide:hourglass', Nature: 'lucide:leaf', Environment: 'lucide:thermometer-sun',
  Business: 'lucide:briefcase', Psychology: 'lucide:brain', Geography: 'lucide:map',
  Technology: 'lucide:building-2', Language: 'lucide:languages',
  Food: 'lucide:utensils', Health: 'lucide:heart-pulse', Art: 'lucide:palette', Science: 'lucide:flask-conical',
};

function PassageList() {
  const done = useIeltsReadingProgress((s) => s.questions);
  return (
    <div className="space-y-7">
      {([1, 2, 3] as const).map((level) => (
        <section key={level}>
          <h2 className="mb-2.5 text-sm font-bold text-text-secondary"><FormattedMessage id="reading.passage" values={{ level }} /></h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {readingPassages.filter((p) => p.level === level).map((p) => {
              const score = done[p.id]?.score;
              return (
                <Link key={p.id} to={`${HOME}/${p.id}`} className="flex items-center gap-4 rounded-2xl border border-border bg-bg-card p-4 hover:border-accent-cyan/50 transition-colors">
                  <span className="w-11 h-11 shrink-0 rounded-xl bg-accent-cyan/10 text-accent-cyan flex items-center justify-center"><Icon icon={TOPIC_ICON[p.topic] ?? 'lucide:book-open-text'} width={21} /></span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-[15px] font-bold text-text-primary leading-snug">{p.title}</span>
                    <span className="block mt-0.5 text-xs text-text-muted">{p.topic}</span>
                  </span>
                  {score && <span className="text-sm font-bold tabular-nums text-accent-green">{score.correct}/{score.total}</span>}
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

/** /reading/ielts and /reading/ielts/:id */
export function IeltsReadingPage() {
  const { id } = useParams<{ id: string }>();
  const [attempt, setAttempt] = useState(0);
  const passage = readingPassages.find((p) => p.id === id);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [id, attempt]);
  if (id && !passage) return <Navigate to={HOME} replace />;
  return (
    <div className={`max-w-page mx-auto px-4 ${passage ? 'py-5' : 'py-8'}`}>
      <h1 className={`flex items-center gap-1.5 text-base min-w-0 ${passage ? 'mb-4' : 'mb-6'}`}>
        {passage ? (
          <>
            <Link to={HOME} className="font-medium text-text-muted hover:text-text-secondary transition-colors"><FormattedMessage id="reading.title" /></Link>
            <span className="text-text-muted/50">/</span>
            <span className="font-bold text-text-primary"><FormattedMessage id="reading.passage" values={{ level: passage.level }} /></span>
          </>
        ) : <span className="font-bold text-text-primary"><FormattedMessage id="reading.title" /></span>}
      </h1>
      {passage ? <PassageView key={`${passage.id}:${attempt}`} passage={passage} onAgain={() => setAttempt((n) => n + 1)} /> : <PassageList />}
    </div>
  );
}
