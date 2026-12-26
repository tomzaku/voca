import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { ieltsConversations } from '../data/englishIelts';
import { useAuth } from '../hooks/useAuth';
import { finishPlanTask } from '../hooks/useCourse';
import { useIeltsMock, type IeltsMock, type MockAnswer } from '../hooks/useIeltsMock';
import { useIeltsSpeakingScore, type SavedSpeakingScore } from '../hooks/useIeltsSpeakingScore';
import { useIsPro } from '../hooks/useProStatus';
import { isPracticed, useSpeakingProgress } from '../hooks/useSpeakingProgress';
import { buildMock, mockMinutes, MOCK_MAX_SECONDS, type MockChoice, type MockSection } from '../lib/ieltsMock';
import { PART_META } from '../lib/ieltsParts';
import { MIN_SPOKEN_WORDS, overallRange, rangeLabel, type SpokenRun } from '../lib/ieltsSpeakingScore';
import { mockPath, scriptPath } from '../lib/speakingRoutes';
import { IELTS_PREP_SECONDS } from '../lib/speakingRules';
import { safeLocalStorage } from '../lib/safeStorage';
import { Playback } from './AnswerRecorder';
import { bandColor, SpeakingBands } from './IeltsSpeakingScore';
import { ToggleSwitch } from './ToggleSwitch';

// A mock IELTS Speaking test, one screen at a time: what's coming, the exam
// itself, then how it went. The exam shows as little as an exam room would —
// the examiner, the question, and whose turn it is. Running it is
// useIeltsMock's; what's in it is lib/ieltsMock's.

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const CARD = 'rounded-2xl border border-border bg-bg-card';
const PRIMARY = 'btn-3d inline-flex items-center justify-center gap-2 px-6 py-3 text-base font-bold bg-accent-cyan text-bg-primary disabled:opacity-60';
const QUIET = 'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-text-secondary bg-bg-tertiary hover:text-text-primary hover:bg-bg-hover transition-colors cursor-pointer';

/** Seconds since it appeared. */
function useSeconds(): number {
  const [from] = useState(() => Date.now());
  const [now, setNow] = useState(from);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(t); }, []);
  return Math.floor((now - from) / 1000);
}

function PartChip({ part }: { part: MockSection['part'] }) {
  return <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border shrink-0 ${PART_META[part].chip}`}>{part}</span>;
}

/** Sat as the last part of a whole IELTS test: its bands go with that test's, and so does the learner afterwards. */
export interface ExamPart {
  /** The whole test's id. */
  id: string;
  onFinished: () => void;
  onExit: () => void;
}

/* ─── Before ─────────────────────────────────────────────────── */

function ReadyScreen({ title, sections, mock, from, full, pro, showQuestions, onShowQuestions }: {
  title: React.ReactNode;
  sections: MockSection[];
  mock: IeltsMock;
  /** The conversation it was reached from, if any: test on that, or sit the whole thing. */
  from: string | undefined;
  full: boolean;
  pro: boolean;
  showQuestions: boolean;
  onShowQuestions: (on: boolean) => void;
}) {
  const starting = mock.phase === 'starting';
  return (
    <div className={`${CARD} p-5 sm:p-8 animate-fade-in`}>
      {from && (
        <nav className="flex gap-1 p-1 mb-5 rounded-xl bg-bg-tertiary">
          {[false, true].map((f) => (
            <Link
              key={String(f)}
              to={mockPath({ from, full: f })}
              replace
              aria-current={f === full ? 'page' : undefined}
              className={`flex-1 py-2 rounded-lg text-center text-[13px] font-bold transition-colors ${f === full ? 'bg-bg-card text-accent-cyan shadow-sm' : 'text-text-muted hover:text-text-primary'}`}
            >
              <FormattedMessage id={f ? 'speaking.mockFull' : 'speaking.mockThis'} />
            </Link>
          ))}
        </nav>
      )}
      <h2 className="text-2xl font-extrabold text-text-primary leading-tight">{title}</h2>
      <p className="mt-1 text-sm text-text-muted"><FormattedMessage id="speaking.mockAbout" values={{ minutes: mockMinutes(sections) }} /></p>

      <ol className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
        {sections.map((s) => (
          <li key={s.part} className="flex items-center gap-2 text-sm font-semibold text-text-secondary">
            <PartChip part={s.part} /> <FormattedMessage id={PART_META[s.part].nameId} />
          </li>
        ))}
      </ol>
      <p className="mt-5 flex items-center gap-2 text-sm text-text-secondary">
        <Icon icon="lucide:mic" width={16} className="shrink-0 text-accent-cyan" /> <FormattedMessage id="speaking.mockHow" />
      </p>
      {!pro && (
        <p className="mt-4 rounded-xl bg-accent-yellow/10 px-3.5 py-2.5 text-xs text-text-secondary leading-relaxed"><FormattedMessage id="speaking.mockProNote" /></p>
      )}

      <button
        type="button"
        role="switch"
        aria-checked={showQuestions}
        onClick={() => onShowQuestions(!showQuestions)}
        className="mt-5 w-full flex items-center gap-3 rounded-xl bg-bg-tertiary/60 px-4 py-3 text-left hover:bg-bg-tertiary transition-colors cursor-pointer"
      >
        <span className="flex-1 min-w-0 text-sm font-bold text-text-primary"><FormattedMessage id="speaking.mockShowQuestions" /></span>
        <ToggleSwitch checked={showQuestions} />
      </button>

      {mock.phase === 'no-mic' && (
        <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl bg-accent-red/10 px-3.5 py-2.5 text-sm text-accent-red leading-relaxed">
          <Icon icon="lucide:mic-off" width={16} className="mt-0.5 shrink-0" /> <FormattedMessage id="speaking.mockNoMic" />
        </p>
      )}
      <button onClick={() => void mock.start()} disabled={starting} className={`${PRIMARY} mt-6 w-full sm:w-auto`}>
        <Icon icon={starting ? 'lucide:loader-circle' : 'lucide:play'} width={18} className={starting ? 'animate-spin' : ''} />
        <FormattedMessage id={starting ? 'speaking.mockStarting' : 'speaking.mockStart'} />
      </button>
    </div>
  );
}

/* ─── During ─────────────────────────────────────────────────── */

function CueCard({ card }: { card: NonNullable<MockSection['questions'][number]['card']> }) {
  return (
    <div className="w-full rounded-2xl border border-accent-orange/25 bg-accent-orange/[0.06] p-4 sm:p-5 text-left">
      <p className="flex items-center gap-1.5 text-xs font-bold text-accent-orange">
        <Icon icon="lucide:id-card" width={14} /> <FormattedMessage id="speaking.ieltsCueCard" />
      </p>
      <p className="mt-2 text-lg font-bold text-text-primary leading-snug">{card.task}</p>
      <p className="mt-3 text-sm text-text-muted">You should say:</p>
      <ul className="mt-1 space-y-1">
        {card.points.map((p) => (
          <li key={p} className="flex items-start gap-2 text-[15px] text-text-secondary leading-relaxed">
            <span className="mt-[9px] w-1.5 h-1.5 rounded-full bg-accent-orange/70 shrink-0" /> {p}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Counts the minute down, and says when it's over. */
function PrepClock({ onOver }: { onOver: () => void }) {
  const left = Math.max(0, IELTS_PREP_SECONDS - useSeconds());
  useEffect(() => { if (left === 0) onOver(); }, [left, onOver]);
  return <Ring share={left / IELTS_PREP_SECONDS} color="text-accent-orange"><span className="text-xl font-extrabold tabular-nums text-text-primary">{clock(left)}</span></Ring>;
}

/** Fills towards the longest the answer may run. */
function TalkClock({ max, level }: { max: number; level: number }) {
  const s = useSeconds();
  return (
    <span className="relative flex">
      {/* Swells with the voice, so it's plain the microphone is hearing them. */}
      <span aria-hidden className="absolute inset-0 rounded-full bg-accent-cyan/20 transition-transform duration-100" style={{ transform: `scale(${1 + level * 0.5})` }} />
      <Ring share={Math.min(1, s / max)} color="text-accent-cyan">
        <span className="flex flex-col items-center text-accent-cyan">
          <Icon icon="lucide:mic" width={24} />
          <span className="mt-0.5 text-xs font-bold tabular-nums text-text-primary">{clock(s)}</span>
        </span>
      </Ring>
    </span>
  );
}

function Ring({ share, color, children }: { share: number; color: string; children: React.ReactNode }) {
  const r = 45, round = 2 * Math.PI * r;
  return (
    <span className="relative w-24 h-24 rounded-full bg-bg-card flex items-center justify-center">
      <svg viewBox="0 0 96 96" className={`absolute inset-0 -rotate-90 ${color}`} aria-hidden>
        <circle cx="48" cy="48" r={r} fill="none" stroke="var(--color-border)" strokeWidth="4" />
        <circle cx="48" cy="48" r={r} fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeDasharray={round} strokeDashoffset={round * (1 - share)} className="transition-[stroke-dashoffset] duration-500 ease-linear" />
      </svg>
      {children}
    </span>
  );
}

/** The examiner: rings go out from them while they speak. */
function Examiner({ speaking, thinking }: { speaking: boolean; thinking: boolean }) {
  return (
    <span className="relative w-24 h-24 flex items-center justify-center">
      {speaking && <span aria-hidden className="absolute inset-0 rounded-full bg-accent-orange/20 animate-ping motion-reduce:animate-none [animation-duration:1.8s]" />}
      <span className="relative w-24 h-24 rounded-full bg-accent-orange/15 text-accent-orange flex items-center justify-center">
        {/* Opaque under the tint, or the ring shows through. */}
        <span aria-hidden className="absolute inset-0 -z-10 rounded-full bg-bg-card" />
        <Icon icon={thinking ? 'lucide:ellipsis' : 'lucide:user-round'} width={36} className={thinking ? 'animate-pulse' : ''} />
      </span>
    </span>
  );
}

function ExamScreen({ sections, mock, showQuestions, onLeave }: {
  sections: MockSection[]; mock: IeltsMock; showQuestions: boolean; onLeave: () => void;
}) {
  const { phase, at, question, asked, writing } = mock;
  const [leaving, setLeaving] = useState(false);
  const [notes, setNotes] = useState('');
  const section = sections[at.section];
  const prep = phase === 'prep';
  const answering = phase === 'answering' && !writing;
  const missed = phase === 'missed';
  // The card is handed over once the examiner has said what it's for.
  const card = question.card;
  const statusId = missed ? 'speaking.mockMissed' : prep ? 'speaking.mockPrep' : writing ? 'speaking.mockWriting'
    : answering ? 'speaking.mockYourTurn' : phase === 'thinking' ? 'speaking.mockThinking' : 'speaking.mockAsking';

  return (
    // Clip, not hidden: hidden would make this the scroller and unstick the foot.
    <div className={`${CARD} overflow-clip animate-fade-in`}>
      {/* Where you are */}
      <div className="px-4 sm:px-6 pt-4">
        <div className="flex items-center gap-3">
          <PartChip part={section.part} />
          <span className="flex-1 min-w-0 text-xs text-text-muted truncate">
            <span className="font-bold text-text-primary"><FormattedMessage id={PART_META[section.part].nameId} /></span>
            {' · '}<FormattedMessage id="speaking.mockQuestionOf" values={{ n: at.question + 1, total: section.questions.length }} />
          </span>
          {!leaving && (
            <button onClick={() => setLeaving(true)} className="flex items-center gap-1 text-xs font-semibold text-text-muted hover:text-text-primary cursor-pointer">
              <Icon icon="lucide:x" width={14} /> <FormattedMessage id="speaking.mockLeave" />
            </button>
          )}
        </div>
        <div className="mt-3 flex gap-1" aria-hidden>
          {sections.map((s, i) => s.questions.map((_, q) => {
            const done = i < at.section || (i === at.section && q < at.question);
            const here = i === at.section && q === at.question;
            return <span key={`${i}-${q}`} className={`h-1.5 flex-1 rounded-full transition-colors ${q === 0 && i > 0 ? 'ml-2' : ''} ${done ? 'bg-accent-cyan' : here ? 'bg-accent-cyan/40' : 'bg-bg-tertiary'}`} />;
          }))}
        </div>
        {leaving && (
          <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-bg-tertiary/70 px-3.5 py-2.5 animate-fade-in">
            <p className="flex-1 min-w-[12rem] text-sm text-text-primary"><FormattedMessage id="speaking.mockLeaveAsk" /></p>
            <button onClick={() => setLeaving(false)} className="px-3 py-1.5 rounded-full text-xs font-bold bg-accent-cyan text-bg-primary cursor-pointer"><FormattedMessage id="speaking.mockStay" /></button>
            <button onClick={onLeave} className="px-3 py-1.5 rounded-full text-xs font-bold text-accent-red hover:bg-accent-red/10 cursor-pointer"><FormattedMessage id="speaking.mockLeave" /></button>
          </div>
        )}
      </div>

      {/* The room */}
      <div className="min-h-[26rem] px-4 sm:px-10 py-8 flex flex-col items-center justify-center gap-5 text-center">
        {prep ? <PrepClock onOver={() => void mock.startTalking()} />
          : answering ? <TalkClock key={`${at.section}-${at.question}`} max={MOCK_MAX_SECONDS[section.part]} level={mock.level} />
            : <Examiner speaking={phase === 'asking'} thinking={phase === 'thinking' || writing} />}
        <div aria-live="polite">
          <p className={`text-sm font-bold ${answering ? 'text-accent-cyan' : missed ? 'text-accent-red' : prep ? 'text-accent-orange' : 'text-text-muted'}`}><FormattedMessage id={statusId} /></p>
          {missed && <p className="mt-1 text-xs text-text-muted"><FormattedMessage id="speaking.mockMissedHint" /></p>}
          {writing && mock.modelProgress > 0 && mock.modelProgress < 100 && (
            <p className="mt-1 text-xs text-text-muted"><FormattedMessage id="games.speakPreparingModel" values={{ pct: Math.round(mock.modelProgress) }} /></p>
          )}
        </div>

        {card ? (
          <>
            <CueCard card={card} />
            {(prep || notes) && (
              <label className="w-full text-left">
                <span className="block mb-1 text-xs font-semibold text-text-muted"><FormattedMessage id="speaking.mockNotes" /></span>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  readOnly={!prep}
                  rows={3}
                  className="w-full rounded-xl border border-border bg-bg-card px-3.5 py-2.5 text-sm text-text-primary leading-relaxed outline-none focus:border-accent-cyan/50 resize-y"
                />
              </label>
            )}
          </>
        ) : phase !== 'thinking' && !writing && (showQuestions
          ? <p key={asked} className="max-w-xl text-xl sm:text-2xl font-bold text-text-primary leading-snug animate-fade-in">{asked}</p>
          : phase === 'asking' && <p className="flex items-center gap-2 text-sm text-text-muted"><Icon icon="lucide:ear" width={16} /> <FormattedMessage id="speaking.mockListenOnly" /></p>)}
      </div>

      {/* The one thing to press, always in the same place */}
      <div className="sticky bottom-0 min-h-[5.25rem] px-4 sm:px-6 py-4 border-t border-border bg-bg-card/95 backdrop-blur flex flex-wrap items-center justify-center gap-3">
        {prep && (
          <button onClick={() => void mock.startTalking()} className={PRIMARY}><Icon icon="lucide:mic" width={18} /> <FormattedMessage id="speaking.mockReady" /></button>
        )}
        {!card && ((answering && !mock.speaking) || missed) && (
          <button onClick={mock.repeat} className={QUIET}><Icon icon="lucide:rotate-ccw" width={14} /> <FormattedMessage id="speaking.mockRepeat" /></button>
        )}
        {answering && (
          <button onClick={mock.finishAnswer} disabled={!mock.recording} className={PRIMARY}><Icon icon="lucide:check" width={18} /> <FormattedMessage id="speaking.mockFinish" /></button>
        )}
        {missed && (
          <>
            <button onClick={() => void mock.skip()} className={QUIET}><FormattedMessage id="speaking.mockSkip" /> <Icon icon="lucide:arrow-right" width={14} /></button>
            <button onClick={mock.tryAgain} className={PRIMARY}><Icon icon="lucide:mic" width={18} /> <FormattedMessage id="speaking.mockTryAgain" /></button>
          </>
        )}
      </div>
    </div>
  );
}

/* ─── After ──────────────────────────────────────────────────── */

/** A take to play back; its address lives as long as this does. */
function Take({ audio }: { audio: Blob }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const made = URL.createObjectURL(audio);
    setUrl(made); // eslint-disable-line react-hooks/set-state-in-effect -- made and released together, so a dev remount can't keep a dead one
    return () => URL.revokeObjectURL(made);
  }, [audio]);
  return url ? <Playback url={url} /> : null;
}

/** One part, marked as soon as it's on screen — nobody finishes a test to press "mark it". */
function PartResult({ section, index, answers, mock, alone, exam, onBand, onSettled }: {
  section: MockSection; index: number; answers: MockAnswer[]; mock: IeltsMock;
  /** The only part: open from the start, its name already in the title. */
  alone: boolean;
  exam?: ExamPart;
  onBand: (index: number, saved: SavedSpeakingScore) => void;
  /** Marked, or not going to be. */
  onSettled: (index: number) => void;
}) {
  const scoring = useIeltsSpeakingScore(section.conversationIds[0], section.part, { compare: alone, mock: exam?.id });
  const { result, scoring: marking, locked, score } = scoring;
  const [run, setRun] = useState<SpokenRun | null>(null);
  const [tried, setTried] = useState(false);
  const scoreRef = useRef(score);
  useEffect(() => { scoreRef.current = score; });

  const { runFor } = mock;
  useEffect(() => {
    let live = true;
    void runFor(index).then(async (r) => {
      if (!live) return;
      setRun(r);
      if (r.enough && !locked) await scoreRef.current(r);
      if (live) setTried(true);
    });
    return () => { live = false; };
  }, [runFor, index, locked]);
  useEffect(() => { if (result && !marking) onBand(index, result); }, [result, marking, index, onBand]);

  const waiting = !run || marking || (run.enough && !locked && !tried);
  useEffect(() => { if (!waiting) onSettled(index); }, [waiting, index, onSettled]);
  return (
    <section className={`${CARD} p-4 sm:p-6`}>
      {!alone && (
        <h3 className="flex items-center gap-2 mb-4 text-base font-bold text-text-primary">
          <PartChip part={section.part} /> <FormattedMessage id={PART_META[section.part].nameId} />
        </h3>
      )}

      {result ? <SpeakingBands saved={result} />
        : waiting ? (
          <p className="flex items-center gap-2 text-sm text-text-muted" role="status"><Icon icon="lucide:loader-circle" width={16} className="animate-spin" /> <FormattedMessage id="speaking.mockMarking" /></p>
        ) : !run.enough ? (
          <p className="text-sm text-text-muted"><FormattedMessage id="speaking.mockTooShort" values={{ count: MIN_SPOKEN_WORDS }} /></p>
        ) : (
          <div className="flex flex-wrap items-center gap-3 rounded-xl bg-accent-cyan/[0.08] p-3.5">
            <p className="flex-1 min-w-[11rem] text-sm text-text-secondary"><FormattedMessage id={locked ? 'speaking.scoreOffer' : 'speaking.mockMarkFailed'} /></p>
            <button onClick={() => void score(run)} className="px-4 py-2 rounded-full text-xs font-bold bg-accent-cyan text-bg-primary hover:opacity-90 cursor-pointer flex items-center gap-1.5">
              <FormattedMessage id={locked ? 'speaking.mockSeeBand' : 'speaking.mockTryAgain'} />
              {locked && <span className="text-[9px] px-1 py-px rounded bg-bg-primary/20 font-extrabold uppercase tracking-wider">Pro</span>}
            </button>
          </div>
        )}

      <details open={alone || undefined} className="group mt-5 border-t border-border pt-4">
        <summary className="flex items-center gap-2 text-sm font-bold text-text-primary cursor-pointer list-none [&::-webkit-details-marker]:hidden">
          <FormattedMessage id="speaking.mockAnswers" /> <span className="font-normal text-text-muted tabular-nums">{answers.length}</span>
          <Icon icon="lucide:chevron-down" width={16} className="ml-auto text-text-muted transition-transform group-open:rotate-180" />
        </summary>
        {answers.length === 0 && <p className="mt-3 text-sm text-text-muted"><FormattedMessage id="speaking.mockNoAnswers" /></p>}
        <ol className="mt-1 divide-y divide-border">
          {answers.map((a, i) => (
            <li key={i} className="py-3.5">
              <p className="text-xs font-semibold text-text-muted leading-snug">{a.question}</p>
              <p className="mt-1 text-sm text-text-primary leading-relaxed">{a.answer}</p>
              {a.audio && <div className="mt-2 flex"><Take audio={a.audio} /></div>}
            </li>
          ))}
        </ol>
      </details>
    </section>
  );
}

function ResultScreen({ sections, mock, sameAgain, exam, onAgain }: {
  sections: MockSection[]; mock: IeltsMock; sameAgain: boolean; exam?: ExamPart; onAgain: () => void;
}) {
  const [bands, setBands] = useState<Record<number, SavedSpeakingScore>>({});
  const [onBand] = useState(() => (i: number, saved: SavedSpeakingScore) => setBands((b) => (b[i] === saved ? b : { ...b, [i]: saved })));
  const [settled, setSettled] = useState<number[]>([]);
  const [onSettled] = useState(() => (i: number) => setSettled((l) => (l.includes(i) ? l : [...l, i])));
  // One band for the whole test only when every part of it was marked.
  const all = sections.length > 1 && sections.every((_, i) => bands[i]) ? overallRange(sections.map((_, i) => bands[i].score)) : null;
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => { top.current?.scrollIntoView({ block: 'start' }); }, []);
  const modelId = sections.length === 1 ? sections[0].conversationIds[0] : null;

  return (
    <div ref={top} className="space-y-4 scroll-mt-24 animate-fade-in">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="flex-1 min-w-0 flex items-center gap-2 text-2xl font-extrabold text-text-primary">
          <Icon icon="lucide:circle-check" width={24} className="text-accent-green shrink-0" /> <FormattedMessage id="speaking.mockDone" />
        </h2>
        {all && (
          <p className="flex items-baseline gap-2">
            <span className="text-sm text-text-muted"><FormattedMessage id="speaking.mockOverall" /></span>
            <span className={`text-3xl font-display font-bold tabular-nums ${bandColor(all.low)}`}>{rangeLabel(all)}</span>
          </p>
        )}
      </div>
      {sections.map((s, i) => (
        <PartResult key={s.part} section={s} index={i} answers={mock.answers.filter((a) => a.section === i)} mock={mock} alone={sections.length === 1} exam={exam} onBand={onBand} onSettled={onSettled} />
      ))}
      {exam ? (
        // Leaving stops the marking, so it waits for it.
        <button onClick={exam.onExit} disabled={settled.length < sections.length} className={PRIMARY}><FormattedMessage id="ielts.done" /></button>
      ) : (
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <button onClick={onAgain} className={PRIMARY}><Icon icon="lucide:rotate-ccw" width={17} /> <FormattedMessage id={sameAgain ? 'speaking.mockSameAgain' : 'speaking.mockAgain'} /></button>
          <Link to={modelId ? scriptPath('ielts', modelId) : scriptPath('ielts')} className={QUIET}>
            <Icon icon={modelId ? 'lucide:book-open' : 'lucide:arrow-left'} width={14} /> <FormattedMessage id={modelId ? 'speaking.mockModel' : 'speaking.mockBack'} />
          </Link>
        </div>
      )}
    </div>
  );
}

/* ─── The page ───────────────────────────────────────────────── */

const SHOW_KEY = 'voca.ieltsMock.showQuestions';

export function Mock({ choice, origin, exam, onAgain }: { choice: MockChoice; origin?: string; exam?: ExamPart; onAgain: () => void }) {
  const intl = useIntl();
  // Drawn once: answering marks conversations practised, which would redraw it.
  const [sections] = useState(() => buildMock(ieltsConversations, choice, (id) => isPracticed(useSpeakingProgress.getState().questions[id])));
  const { user } = useAuth();
  const { isPro } = useIsPro();
  const pro = !!user && isPro;
  const [showQuestions, setShowQuestions] = useState(() => safeLocalStorage.getItem(SHOW_KEY) !== '0');
  const keepShow = (on: boolean) => { setShowQuestions(on); safeLocalStorage.setItem(SHOW_KEY, on ? '1' : '0'); };

  const mock = useIeltsMock(sections, {
    adaptive: pro,
    onDone: () => {
      sections.flatMap((s) => s.conversationIds).forEach((id) => useSpeakingProgress.getState().markPracticed(id));
      finishPlanTask('ielts-speaking');
      exam?.onFinished();
    },
  });

  const from = choice.from ? ieltsConversations.find((c) => c.id === choice.from) : undefined;
  const title = from ? from.title.replace(/^Part \d\s*[—-]\s*/, '')
    : intl.formatMessage({ id: 'speaking.mockFull' });
  const before = mock.phase === 'ready' || mock.phase === 'starting' || (mock.phase === 'no-mic' && !mock.asked);

  if (before || mock.phase === 'no-mic') {
    return <ReadyScreen title={title} sections={sections} mock={mock} from={origin} full={!from} pro={pro} showQuestions={showQuestions} onShowQuestions={keepShow} />;
  }
  if (mock.phase === 'done') return <ResultScreen sections={sections} mock={mock} sameAgain={!!from} exam={exam} onAgain={onAgain} />;
  return <ExamScreen sections={sections} mock={mock} showQuestions={showQuestions} onLeave={onAgain} />;
}

export function IeltsMockPage() {
  const [params] = useSearchParams();
  const [attempt, setAttempt] = useState(0);
  const origin = ieltsConversations.find((c) => c.id === params.get('from'))?.id;
  const choice: MockChoice = params.has('full') ? {} : { from: origin };
  return (
    <div className="max-w-page mx-auto px-4 py-8">
      <h1 className="flex items-center gap-1.5 mb-6 text-base min-w-0">
        <Link to={scriptPath('ielts')} className="font-medium text-text-muted hover:text-text-secondary transition-colors"><FormattedMessage id="speaking.tabIelts" /></Link>
        <span className="text-text-muted/50">/</span>
        <span className="font-bold text-text-primary"><FormattedMessage id="speaking.mockTitle" /></span>
      </h1>
      <div className="max-w-3xl mx-auto">
        {/* Another test is a fresh one: new questions, nothing carried over. */}
        <Mock key={`${attempt}:${params}`} choice={choice} origin={origin} onAgain={() => setAttempt((n) => n + 1)} />
      </div>
    </div>
  );
}
