import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { readingPassages, type ReadingPassage } from '../data/ieltsReading';
import { useIeltsReadingProgress } from '../hooks/useListeningProgress';
import { useReadingDrafts } from '../hooks/useReadingDraft';
import {
  answeredCount, around, isRight, letter, numbered, numeral, questionCount, READING_SECONDS, rightCount, TRUTHS,
  type NumberedGroup, type NumberedQuestion, type ReadingAnswers,
} from '../lib/readingRules';
import { playCorrect } from '../lib/sfx';

// "IELTS Reading" — a passage beside its questions, each scrolling by itself as
// on the computer test; a phone shows one or the other. Checked all at once,
// then every answer points to the line that settles it.

const HOME = '/reading/ielts';
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/* ─── Answering ──────────────────────────────────────────────── */

const PICK = 'transition-colors cursor-pointer disabled:cursor-default';

/** How one possible answer looks: picked, and once checked, right or wrong. */
function tone(q: NumberedQuestion, value: string, given: string | undefined, checked: boolean): string {
  const picked = given === value;
  if (checked && isRight(q, value)) return 'border-accent-green/50 bg-accent-green/10 text-accent-green';
  if (checked && picked) return 'border-accent-red/50 bg-accent-red/10 text-accent-red';
  if (picked) return 'border-accent-cyan bg-accent-cyan/10 text-accent-cyan';
  return `border-border text-text-secondary ${checked ? 'opacity-60' : 'hover:border-text-muted/50 hover:text-text-primary'}`;
}

interface AnswerProps { q: NumberedQuestion; given: string | undefined; checked: boolean; onAnswer: (value: string) => void }

/** A row of short answers: TRUE / FALSE / NOT GIVEN, or the paragraphs' letters. */
function Buttons({ q, given, checked, onAnswer, values }: AnswerProps & { values: readonly string[] }) {
  return (
    <div className="mt-2.5 flex flex-wrap gap-1.5" role="group">
      {values.map((v) => (
        <button key={v} onClick={() => onAnswer(v)} disabled={checked} aria-pressed={given === v} className={`min-w-10 px-3 py-1.5 rounded-lg border text-xs font-bold ${PICK} ${tone(q, v, given, checked)}`}>{v}</button>
      ))}
    </div>
  );
}

function Options({ q, given, checked, onAnswer }: AnswerProps) {
  return (
    <div className="mt-2.5 space-y-1.5" role="group">
      {q.options!.map((o, i) => (
        <button key={o} onClick={() => onAnswer(letter(i))} disabled={checked} aria-pressed={given === letter(i)} className={`w-full flex gap-2.5 px-3 py-2 rounded-lg border text-left text-sm leading-snug ${PICK} ${tone(q, letter(i), given, checked)}`}>
          <b>{letter(i)}</b> {o}
        </button>
      ))}
    </div>
  );
}

/** What it should have been, beside an answer that doesn't show it by itself. */
const Correct = ({ children }: { children: React.ReactNode }) => (
  <span className="font-bold text-accent-green"><Icon icon="lucide:arrow-right" width={12} className="inline mr-1 text-text-muted" aria-hidden />{children}</span>
);
const fieldTone = (right: boolean, checked: boolean) => (!checked ? 'border-border focus:border-accent-cyan/60' : right ? 'border-accent-green/50 bg-accent-green/10 text-accent-green' : 'border-accent-red/50 bg-accent-red/10 text-accent-red');

function Heading({ q, given, checked, onAnswer, headings }: AnswerProps & { headings: string[] }) {
  const intl = useIntl();
  const right = isRight(q, given);
  const named = (v: string) => `${v}. ${headings[headings.findIndex((_, i) => numeral(i) === v)]}`;
  return (
    <div className="mt-2">
      <select
        value={given ?? ''}
        onChange={(e) => onAnswer(e.target.value)}
        disabled={checked}
        aria-label={intl.formatMessage({ id: 'reading.answerFor' }, { n: q.n })}
        className={`select-field w-full pl-3 py-2 rounded-lg border bg-bg-card text-sm text-text-primary outline-none cursor-pointer disabled:cursor-default ${fieldTone(right, checked)}`}
      >
        <option value="">{intl.formatMessage({ id: 'reading.pickHeading' })}</option>
        {headings.map((h, i) => <option key={h} value={numeral(i)}>{numeral(i)}. {h}</option>)}
      </select>
      {checked && !right && <p className="mt-1.5 text-sm"><Correct>{named(q.answers[0])}</Correct></p>}
    </div>
  );
}

function Gap({ q, given, checked, onAnswer }: AnswerProps) {
  const intl = useIntl();
  const [before, after] = q.text.split('___');
  const right = isRight(q, given);
  return (
    <p className="text-sm text-text-primary leading-loose">
      {before}
      <input
        value={given ?? ''}
        onChange={(e) => onAnswer(e.target.value)}
        disabled={checked}
        aria-label={intl.formatMessage({ id: 'reading.answerFor' }, { n: q.n })}
        // It's a spelling test too.
        autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
        maxLength={60}
        className={`w-36 px-2.5 py-1 rounded-lg border bg-bg-card text-sm font-semibold leading-tight outline-none ${fieldTone(right, checked)}`}
      />
      {checked && !right && <> <Correct>{q.answers[0]}</Correct></>}
      {after}
    </p>
  );
}

function Question({ group, letters, onWhy, showing, ...answer }: AnswerProps & {
  group: NumberedGroup; letters: string[]; onWhy: () => void; showing: boolean;
}) {
  const { q, checked, given } = answer;
  const right = isRight(q, given);
  return (
    <li className="flex gap-3 py-4 first:pt-1">
      <span className={`mt-0.5 w-6 h-6 shrink-0 rounded-full flex items-center justify-center text-[11px] font-bold tabular-nums ${
        checked ? (right ? 'bg-accent-green/15 text-accent-green' : 'bg-accent-red/15 text-accent-red') : 'bg-bg-tertiary text-text-secondary'
      }`}>{q.n}</span>
      <div className="flex-1 min-w-0">
        {group.kind === 'gaps' ? <Gap {...answer} /> : (
          <p className="text-sm font-medium text-text-primary leading-relaxed">
            {group.kind === 'headings' ? <FormattedMessage id="reading.paragraphName" values={{ letter: q.text }} /> : q.text}
          </p>
        )}
        {group.kind === 'truth' && <Buttons {...answer} values={TRUTHS} />}
        {group.kind === 'paragraph' && <Buttons {...answer} values={letters} />}
        {group.kind === 'choice' && <Options {...answer} />}
        {group.kind === 'headings' && <Heading {...answer} headings={group.headings!} />}
        {checked && q.proof && (
          <button onClick={onWhy} aria-pressed={showing} className={`mt-2.5 flex items-center gap-1.5 text-xs font-bold cursor-pointer ${showing ? 'text-accent-yellow' : 'text-text-muted hover:text-text-primary'}`}>
            <Icon icon="lucide:highlighter" width={13} /> <FormattedMessage id="reading.why" />
          </button>
        )}
      </div>
    </li>
  );
}

/* ─── The open passage ───────────────────────────────────────── */

const PANE = 'lg:h-[calc(100dvh-14.5rem)] lg:overflow-y-auto [scrollbar-width:thin] rounded-2xl border border-border bg-bg-card p-4 sm:p-6';

function PassageView({ passage, onAgain }: { passage: ReadingPassage; onAgain: () => void }) {
  const intl = useIntl();
  const navigate = useNavigate();
  const groups = useMemo(() => numbered(passage), [passage]);
  const letters = passage.paragraphs.map((_, i) => letter(i));
  const total = questionCount(passage);

  const [draft] = useState(() => useReadingDrafts.getState().drafts[passage.id]);
  const [answers, setAnswers] = useState<ReadingAnswers>(draft?.answers ?? {});
  const [seconds, setSeconds] = useState(draft?.seconds ?? 0);
  const [checked, setChecked] = useState(false);
  const [side, setSide] = useState<'passage' | 'questions'>('passage');
  const [why, setWhy] = useState<NumberedQuestion | null>(null);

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
    if (correct === total) playCorrect();
    questionsRef.current?.scrollTo({ top: 0 });
    window.scrollTo({ top: 0 });
  };

  const questionsRef = useRef<HTMLDivElement>(null);
  const proofRef = useRef<HTMLElement>(null);
  const showWhy = (q: NumberedQuestion) => { setWhy(why?.n === q.n ? null : q); if (why?.n !== q.n) setSide('passage'); };
  useEffect(() => { if (why) proofRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, [why]);

  const next = readingPassages[(readingPassages.indexOf(passage) + 1) % readingPassages.length];
  const left = READING_SECONDS - seconds;
  const time = checked ? clock(seconds) : left >= 0 ? clock(left) : `+${clock(-left)}`;

  return (
    <>
      <div className="lg:grid lg:grid-cols-2 lg:gap-4">
        <section className={`${side === 'passage' ? '' : 'hidden lg:block'} ${PANE}`}>
          <h2 className="text-2xl font-extrabold text-text-primary leading-tight text-balance">{passage.title}</h2>
          <div className="mt-5 space-y-5">
            {passage.paragraphs.map((text, i) => {
              const cut = around(text, why?.proof);
              return (
                <div key={i} className="flex gap-3">
                  <b className="w-4 shrink-0 text-sm leading-7 text-accent-cyan">{letter(i)}</b>
                  <p className="text-[15px] font-medium leading-7 text-text-primary">
                    {cut ? <>{cut[0]}<mark ref={proofRef} className="rounded bg-accent-yellow/30 text-text-primary px-0.5 -mx-0.5">{cut[1]}</mark>{cut[2]}</> : text}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section ref={questionsRef} className={`${side === 'questions' ? '' : 'hidden lg:block'} ${PANE}`}>
          {groups.map((g) => (
            <div key={g.questions[0].n} className="mb-6 last:mb-0">
              <h3 className="text-sm font-extrabold text-text-primary">
                <FormattedMessage id="reading.range" values={{ from: g.questions[0].n, to: g.questions[g.questions.length - 1].n }} />
              </h3>
              <p className="mt-0.5 text-xs text-text-muted"><FormattedMessage id={`reading.${g.kind}`} values={{ max: g.maxWords }} /></p>
              <ol className="mt-2 divide-y divide-border">
                {g.questions.map((q) => (
                  <Question
                    key={q.n}
                    q={q} group={g} letters={letters} checked={checked} given={answers[q.n]}
                    onAnswer={(v) => setAnswers((a) => ({ ...a, [q.n]: v }))}
                    onWhy={() => showWhy(q)} showing={why?.n === q.n}
                  />
                ))}
              </ol>
            </div>
          ))}
        </section>
      </div>

      <div className="sticky bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[5] mt-4 mx-auto max-w-xl p-2 rounded-2xl border border-border bg-bg-card/95 backdrop-blur shadow-lg flex flex-wrap items-center gap-2">
        <div className="lg:hidden w-full flex gap-1 p-1 rounded-xl bg-bg-tertiary" role="group">
          {(['passage', 'questions'] as const).map((s) => (
            <button key={s} onClick={() => setSide(s)} aria-pressed={side === s} className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${side === s ? 'bg-bg-card text-text-primary shadow-sm' : 'text-text-muted'}`}>
              <FormattedMessage id={s === 'passage' ? 'reading.passageTab' : 'reading.questionsTab'} />
            </button>
          ))}
        </div>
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
