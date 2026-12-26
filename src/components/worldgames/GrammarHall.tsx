import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { GRAMMAR_LESSONS, GRAMMAR_LEVELS, bareWord, drawRound, drillAnswer, roundSize, type Drill, type GrammarLesson, type Text } from '../../data/grammar';
import { isCompleted, useGrammarProgress } from '../../hooks/useGrammarProgress';
import { useWeakLesson } from '../../hooks/useTodaysTasks';
import { useLocale } from '../../i18n/locale';
import { PASS_SCORE } from '../../lib/grammarApi';
import { playCorrect, playWin, playWrong } from '../../lib/sfx';
import { speakText } from '../../lib/tts';
import { HudCenter, PixelButton, PixelIcon } from './pixel';
import { ChatCaption, ChatReply, KeeperChat, KeeperPanel } from './KeeperChat';
import { useChromeClose } from './pixel/ActivityChrome';
import { useFromPlan } from './world';

// Grammar with Thầy Đồ at Văn Miếu: the app's Grammar course (data/grammar),
// one lesson at a time — the rule, its examples, then the drills — saved to
// the same progress as the Grammar page (useGrammarProgress), so a lesson
// passed here is passed there. It opens on the lesson you're up to, not the
// list: the day's plan sends you here to do one, and the list is one close
// away. Every screen closes from its corner — a step back, or out from the list.
// The lesson is the teacher handing you the rule (his chat, with Practise as
// your reply) and the list is his panel, so both wear the drills' dress.

type Step = { at: 'list' } | { at: 'learn'; lesson: GrammarLesson } | { at: 'practice'; lesson: GrammarLesson } | { at: 'result'; lesson: GrammarLesson; results: boolean[] };

function useTr() {
  const locale = useLocale((s) => s.locale);
  return (t: Text) => t[locale] ?? t.en;
}

/** `**part**` → that part in gold, the rest plain. */
function Marked({ text }: { text: string }) {
  return <>{text.split(/(\*\*[^*]+\*\*)/).map((p, i) => (p.startsWith('**') ? <b key={i} className="text-[var(--px-gold)]">{p.slice(2, -2)}</b> : p))}</>;
}

export function GrammarHall() {
  // From the plan, the lesson it named: the one your mistakes ask for.
  const weak = useWeakLesson();
  const fromPlan = useFromPlan();
  const [step, setStep] = useState<Step>(() => {
    const { records } = useGrammarProgress.getState();
    const upNext = (fromPlan && GRAMMAR_LESSONS.find((l) => l.id === weak)) || GRAMMAR_LESSONS.find((l) => !isCompleted(records[l.id]));
    return upNext ? { at: 'learn', lesson: upNext } : { at: 'list' };
  });
  if (step.at === 'learn') return <Learn lesson={step.lesson} onPractice={() => setStep({ at: 'practice', lesson: step.lesson })} onBack={() => setStep({ at: 'list' })} />;
  if (step.at === 'practice') return <Practice lesson={step.lesson} onBack={() => setStep({ at: 'learn', lesson: step.lesson })} onDone={(results) => setStep({ at: 'result', lesson: step.lesson, results })} />;
  if (step.at === 'result') {
    const n = GRAMMAR_LESSONS.indexOf(step.lesson), next = GRAMMAR_LESSONS[n + 1];
    return <Result lesson={step.lesson} results={step.results} onRetry={() => setStep({ at: 'practice', lesson: step.lesson })} onNext={next ? () => setStep({ at: 'learn', lesson: next }) : null} onList={() => setStep({ at: 'list' })} />;
  }
  return <List onOpen={(lesson) => setStep({ at: 'learn', lesson })} />;
}

/** Practice from the keeper's menu: drills straight away, no rule to read
 *  first — a mixed round from every lesson you've passed, or the first
 *  lesson's until one is. Nothing is saved: a mixed round is no lesson's
 *  attempt, and passing a lesson is the lessons' business. */
export function GrammarPractice() {
  const [round, setRound] = useState(0);
  const [results, setResults] = useState<boolean[] | null>(null);
  // What was passed when the screen opened; each round draws afresh from it.
  const [pool] = useState<GrammarLesson>(() => {
    const { records } = useGrammarProgress.getState();
    const passed = GRAMMAR_LESSONS.filter((l) => isCompleted(records[l.id]));
    const from = passed.length ? passed : GRAMMAR_LESSONS.slice(0, 1);
    return { ...from[0], drills: from.flatMap((l) => l.drills) };
  });
  const leave = useChromeClose();
  if (!results) return <Practice key={round} lesson={pool} onBack={null} onDone={setResults} />;
  const correct = results.filter(Boolean).length;
  return (
    <HudCenter onClose={leave ?? undefined}>
      <p className="px-title !text-[12px] text-[var(--px-muted)] text-center"><FormattedMessage id="world.actGrammarPractice" /></p>
      <p className={`px-title !text-[40px] text-center my-2 px-num ${correct === results.length ? 'text-[var(--px-good)]' : 'text-[var(--px-gold)]'}`}>{correct} / {results.length}</p>
      <PixelButton tone="gold" block onClick={() => { setResults(null); setRound((r) => r + 1); }}><FormattedMessage id="grammar.tryAgain" /></PixelButton>
    </HudCenter>
  );
}

function List({ onOpen }: { onOpen: (l: GrammarLesson) => void }) {
  const tr = useTr();
  const records = useGrammarProgress((s) => s.records);
  const upNext = GRAMMAR_LESSONS.find((l) => !isCompleted(records[l.id]));
  const done = GRAMMAR_LESSONS.filter((l) => isCompleted(records[l.id])).length;
  return (
    <KeeperPanel
      skill="grammar"
      title={<FormattedMessage id="grammar.title" />}
      aside={<span className="px-num"><FormattedMessage id="grammar.progress" values={{ done, total: GRAMMAR_LESSONS.length }} /></span>}
    >
      {upNext && (
        <button type="button" onClick={() => onOpen(upNext)} className="px-inset px-notch w-full text-left p-3 mb-4 flex items-center gap-3 hover:brightness-110">
          <span className="text-[var(--px-gold)] shrink-0"><PixelIcon name="sword" size={2} /></span>
          <span className="flex-1 min-w-0">
            <span className="block px-title !text-[11px] text-[var(--px-accent)]"><FormattedMessage id="grammar.upNextTag" /> · {upNext.level}</span>
            <span className="block font-bold truncate">{tr(upNext.title)}</span>
            <span className="block text-[13px] text-[var(--px-muted)] truncate">{tr(upNext.summary)}</span>
          </span>
          <span className="px-title !text-[13px] text-[var(--px-gold)] shrink-0">▶ <FormattedMessage id="grammar.start" /></span>
        </button>
      )}
      {GRAMMAR_LEVELS.map(({ level }) => {
        const lessons = GRAMMAR_LESSONS.filter((l) => l.level === level);
        if (!lessons.length) return null;
        const passed = lessons.filter((l) => isCompleted(records[l.id])).length;
        return (
          <div key={level} className="mb-3">
            <div className="flex justify-between px-title !text-[12px] text-[var(--px-muted)] mb-1.5">
              <span>{level}</span>
              <span className="px-num"><FormattedMessage id="grammar.levelDone" values={{ done: passed, total: lessons.length }} /></span>
            </div>
            <div className="flex flex-col gap-1">
              {lessons.map((l) => {
                const ok = isCompleted(records[l.id]);
                return (
                  <button key={l.id} type="button" onClick={() => onOpen(l)} className="px-notch px-frame text-left px-3 py-1.5 flex items-center gap-2.5 hover:brightness-110">
                    <span className={`w-4 shrink-0 text-center ${ok ? 'text-[var(--px-good)]' : 'text-[var(--px-muted)]'}`}>{ok ? '✓' : '·'}</span>
                    <span className="flex-1 min-w-0 truncate font-semibold text-[14px]">{tr(l.title)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </KeeperPanel>
  );
}

function Section({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <div className="mb-3">
      <p className="px-title !text-[12px] text-[var(--px-muted)] mb-1">{title}</p>
      {children}
    </div>
  );
}

function Learn({ lesson, onPractice, onBack }: { lesson: GrammarLesson; onPractice: () => void; onBack: () => void }) {
  const tr = useTr();
  const intl = useIntl();
  return (
    <KeeperChat
      skill="grammar"
      onClose={onBack}
      closeLabel={intl.formatMessage({ id: 'grammar.allLessons' })}
      caption={<ChatCaption label={lesson.level} />}
      line={intl.formatMessage({ id: 'world.grammarLessonLine' })}
      // The lesson itself, scrolling inside his box so Practise stays in reach.
      shows={(
        <div className="max-h-[42vh] overflow-y-auto pr-1 -mr-1">
          <p className="px-title !text-[19px] text-[var(--px-gold)] mb-3 leading-tight">{tr(lesson.title)}</p>
          <Section title={<FormattedMessage id="grammar.form" />}>
            <div className="flex flex-wrap gap-1.5">
              {lesson.pattern.map((p) => <span key={p} className="px-inset px-notch px-2 py-1 text-[13px] font-bold text-[var(--px-gold)]">{p}</span>)}
            </div>
          </Section>
          <Section title={<FormattedMessage id="grammar.rule" />}>
            <p className="text-[14px] leading-snug">{tr(lesson.rule)}</p>
          </Section>
          <Section title={<FormattedMessage id="grammar.examples" />}>
            <ul className="space-y-1">
              {lesson.examples.map((e) => (
                <li key={e} className="flex items-start gap-2 text-[15px]">
                  <button type="button" aria-label="listen" onClick={() => void speakText(e.replace(/\*\*/g, '')).catch(() => {})} className="text-[var(--px-sky)] shrink-0 mt-0.5"><PixelIcon name="speaker" size={2} /></button>
                  <span><Marked text={e} /></span>
                </li>
              ))}
            </ul>
          </Section>
          <Section title={<FormattedMessage id="grammar.viNoteTitle" />}>
            <p className="text-[13px] leading-snug text-[var(--px-muted)]">{tr(lesson.viNote)}</p>
          </Section>
        </div>
      )}
      reply={(
        <ChatReply>
          <PixelButton tone="gold" block onClick={onPractice}>▶ <FormattedMessage id="grammar.practice" values={{ count: roundSize(lesson) }} /></PixelButton>
        </ChatReply>
      )}
    />
  );
}

const shuffle = <T,>(xs: T[]) => xs.map((x) => [Math.random(), x] as const).sort((a, b) => a[0] - b[0]).map(([, x]) => x);

function Practice({ lesson, onBack, onDone }: { lesson: GrammarLesson; onBack: (() => void) | null; onDone: (results: boolean[]) => void }) {
  // A fresh draw from the lesson's pool each round (a retry remounts this).
  const [drills] = useState(() => drawRound(lesson));
  const [i, setI] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const drill = drills[i];
  const answered = results.length > i;
  const grade = (ok: boolean) => {
    if (answered) return;
    if (ok) playCorrect(); else playWrong();
    setResults((r) => [...r, ok]);
  };
  const next = () => (i + 1 < drills.length ? setI(i + 1) : onDone(results));
  return (
    <DrillView
      key={i}
      drill={drill}
      answered={answered}
      grade={grade}
      progress={`${i + 1} / ${drills.length}`}
      onClose={onBack}
      // Whether you had it, and the answer if not — the teacher's to say.
      verdict={answered && (
        <p className={`font-bold text-[15px] ${results[i] ? 'text-[var(--px-good)]' : 'text-[var(--px-bad)]'}`}>
          {results[i] ? <FormattedMessage id="grammar.correct" /> : <><FormattedMessage id="grammar.notQuite" /> <span className="text-[var(--px-text)]">{drillAnswer(drill)}</span></>}
        </p>
      )}
      onward={answered && (
        <PixelButton tone="gold" block onClick={next}>
          <FormattedMessage id={i + 1 < drills.length ? 'grammar.next' : 'grammar.seeResult'} />
        </PixelButton>
      )}
    />
  );
}

/** One drill as a chat with the teacher: what to do and the sentence are
 *  theirs (then their verdict), what you tap or build is yours. */
function DrillView({ drill, answered, grade, progress, onClose, verdict, onward }: {
  drill: Drill;
  answered: boolean;
  grade: (ok: boolean) => void;
  progress: string;
  /** Back to the lesson's rule; none leaves the activity. */
  onClose: (() => void) | null;
  verdict: ReactNode;
  onward: ReactNode;
}) {
  const intl = useIntl();
  const [picked, setPicked] = useState<number | null>(null);
  const [built, setBuilt] = useState<number[]>([]);
  const pool = useMemo(() => (drill.kind === 'order' ? shuffle(drill.chunks.map((c, k) => ({ c, k }))) : []), [drill]);
  const task = intl.formatMessage({ id: drill.kind === 'choice' ? 'grammar.drillChoice' : drill.kind === 'error' ? 'grammar.drillError' : 'grammar.drillOrder' });
  const chat = (shows: ReactNode, reply: ReactNode) => (
    <KeeperChat
      skill="grammar"
      onClose={onClose ?? undefined}
      caption={<ChatCaption aside={progress} />}
      line={task}
      shows={(shows || verdict) && <div className="space-y-2">{shows}{verdict}</div>}
      reply={<ChatReply>{reply}{onward}</ChatReply>}
    />
  );

  if (drill.kind === 'choice') {
    const [before, after] = drill.prompt.split('___');
    return chat(
      <p className="text-[19px] font-bold">
        {before}<span className="inline-block min-w-16 border-b-2 border-[var(--px-gold)] text-[var(--px-gold)]">{picked !== null ? drill.options[picked] : '\u00a0'}</span>{after}
      </p>,
      <div className="flex flex-wrap gap-2">
        {drill.options.map((o, k) => (
          <PixelButton key={o} size="sm" tone={answered ? (k === drill.answer ? 'good' : k === picked ? 'bad' : 'paper') : 'paper'} disabled={answered} onClick={() => { setPicked(k); grade(k === drill.answer); }}>
            {k + 1}. {o}
          </PixelButton>
        ))}
      </div>,
    );
  }

  if (drill.kind === 'error') {
    const words = drill.sentence.split(' ');
    return chat(
      null,
      <p className="text-[19px] font-bold text-center leading-loose">
        {words.map((w, k) => {
          const wrong = bareWord(w) === drill.wrong;
          const state = answered ? (wrong ? 'text-[var(--px-bad)] line-through' : k === picked ? 'text-[var(--px-muted)]' : '') : 'hover:text-[var(--px-gold)]';
          return (
            <button key={k} type="button" disabled={answered} onClick={() => { setPicked(k); grade(wrong); }} className={`mx-1 ${state}`}>{w}</button>
          );
        })}
      </p>,
    );
  }

  const placed = new Set(built);
  const check = () => grade(built.map((k) => drill.chunks[k]).join(' ') === drill.chunks.join(' '));
  return chat(
    null,
    <>
      <div className="px-inset px-notch min-h-12 p-2 flex flex-wrap gap-1.5">
        {built.map((k) => (
          <button key={k} type="button" disabled={answered} onClick={() => setBuilt((b) => b.filter((x) => x !== k))} className="px-notch px-frame px-2.5 py-1 font-bold text-[15px]">{drill.chunks[k]}</button>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-1.5">
        {pool.filter(({ k }) => !placed.has(k)).map(({ c, k }) => (
          <button key={k} type="button" disabled={answered} onClick={() => setBuilt((b) => [...b, k])} className="px-notch px-frame px-2.5 py-1 font-bold text-[15px] hover:brightness-110">{c}</button>
        ))}
      </div>
      {!answered && <PixelButton tone="sky" block disabled={built.length < drill.chunks.length} onClick={check}><FormattedMessage id="grammar.check" /></PixelButton>}
    </>,
  );
}

function Result({ lesson, results, onRetry, onNext, onList }: { lesson: GrammarLesson; results: boolean[]; onRetry: () => void; onNext: (() => void) | null; onList: () => void }) {
  const tr = useTr();
  const recordAttempt = useGrammarProgress((s) => s.recordAttempt);
  const correct = results.filter(Boolean).length;
  const pass = (correct / results.length) * 100 >= PASS_SCORE;
  useChromeClose();
  // Saved once, as the result first shows.
  const saved = useRef(false);
  useEffect(() => {
    if (saved.current) return;
    saved.current = true;
    recordAttempt(lesson.id, correct, results.length);
    if (pass) playWin();
  }, [recordAttempt, lesson.id, correct, results.length, pass]);
  return (
    <HudCenter onClose={onList}>
      <p className="px-title !text-[12px] text-[var(--px-muted)] text-center">{tr(lesson.title)}</p>
      <p className={`px-title !text-[40px] text-center my-2 px-num ${pass ? 'text-[var(--px-good)]' : 'text-[var(--px-gold)]'}`}>{correct} / {results.length}</p>
      <p className="text-center font-bold mb-4">
        {pass ? <FormattedMessage id="grammar.passed" /> : <FormattedMessage id="grammar.notPassed" values={{ pass: PASS_SCORE }} />}
      </p>
      <div className="flex flex-col gap-2">
        {pass && onNext && <PixelButton tone="gold" block onClick={onNext}>▶ <FormattedMessage id="grammar.nextLesson" /></PixelButton>}
        {!pass && <PixelButton tone="gold" block onClick={onRetry}><FormattedMessage id="grammar.tryAgain" /></PixelButton>}
        <PixelButton tone="paper" block onClick={onList}><FormattedMessage id="grammar.backToCourse" /></PixelButton>
      </div>
    </HudCenter>
  );
}
