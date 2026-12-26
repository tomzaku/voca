import { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { bareWord, drawRound, drillAnswer, GRAMMAR_LESSONS, GRAMMAR_LEVELS, roundSize, type Drill, type GrammarLesson, type Text } from '../../data/grammar';
import { isCompleted, useGrammarProgress } from '../../hooks/useGrammarProgress';
import { useWeakLesson } from '../../hooks/useTodaysTasks';
import { useAuth } from '../../hooks/useAuth';
import { useCourse } from '../../hooks/useCourse';
import { useLocale } from '../../i18n/locale';
import { PASS_SCORE, type GrammarProgress } from '../../lib/grammarApi';
import { glass } from './widgetStyles';
import { usePlanTick } from './usePlanTick';
import { openInVoca } from './widgetBridge';

const levelAt = (level: string) => GRAMMAR_LEVELS.findIndex((l) => l.level === level);

/**
 * The lesson "Up next" on the course page, but from the learner's starting
 * level on — the plan's grammar task opens there. Past everything at that
 * level and above, the first unpassed lesson anywhere; all passed, any lesson.
 */
function pick(records: Record<string, GrammarProgress>, from: string | undefined, not?: string): GrammarLesson {
  const start = Math.max(0, levelAt(from ?? 'A1'));
  const todo = GRAMMAR_LESSONS.filter((l) => !isCompleted(records[l.id]) && l.id !== not);
  const pool = todo.filter((l) => levelAt(l.level) >= start);
  if (pool.length) return pool[0];
  if (todo.length) return todo[0];
  const rest = GRAMMAR_LESSONS.filter((l) => l.id !== not);
  return rest[Math.floor(Math.random() * rest.length)];
}

/**
 * A grammar lesson in the card: its rule in brief, then the lesson's own
 * practice round, graded and recorded exactly as on /grammar — so a pass here
 * marks the lesson done there too. Finishing the round is the plan's session.
 */
export function WidgetGrammar() {
  const { user } = useAuth();
  const records = useGrammarProgress((s) => s.records);
  const sync = useGrammarProgress((s) => s.sync);
  const level = useCourse((s) => s.course?.level);
  // As the page does: another device may have got further. Quiet, so offline
  // the device's own copy picks the lesson.
  useEffect(() => { if (user) void sync(); }, [user, sync]);
  // Pinned once chosen: passing it mustn't swap the lesson out from under its result.
  // The plan names the lesson their mistakes ask for, so that one comes first.
  const weak = useWeakLesson();
  const [chosen, setChosen] = useState(() => weak ?? pick(records, level).id);
  const lesson = GRAMMAR_LESSONS.find((l) => l.id === chosen) ?? pick(records, level);
  // Keyed by lesson: moving on drops the round in progress.
  return <Lesson key={lesson.id} lesson={lesson} onNext={() => setChosen(pick(records, level, lesson.id).id)} />;
}

type Step = 'learn' | 'practice' | 'result';

function Lesson({ lesson, onNext }: { lesson: GrammarLesson; onNext: () => void }) {
  const intl = useIntl();
  const t = (id: string, values?: Record<string, string | number>) => intl.formatMessage({ id }, values);
  const locale = useLocale((s) => s.locale);
  const tr = (x: Text) => x[locale] ?? x.en;
  const recordAttempt = useGrammarProgress((s) => s.recordAttempt);
  const done = useGrammarProgress((s) => isCompleted(s.records[lesson.id]));
  const onDone = usePlanTick('grammar');
  const [step, setStep] = useState<Step>('learn');
  const [results, setResults] = useState<boolean[]>([]);
  // Bumped on retry so the drills remount with no answers.
  const [round, setRound] = useState(0);
  const fullLesson = () => openInVoca(`/grammar?lesson=${encodeURIComponent(lesson.id)}`);

  const finish = (r: boolean[]) => {
    recordAttempt(lesson.id, r.filter(Boolean).length, r.length);
    onDone();
    setResults(r);
    setStep('result');
  };

  return (
    <div className="h-full flex flex-col gap-2">
      <div className="flex items-center gap-1.5 min-w-0">
        <span className={`shrink-0 ${glass.chip}`}>{lesson.level}</span>
        <p className="flex-1 min-w-0 truncate text-sm font-semibold">{tr(lesson.title)}</p>
        {done && <Icon icon="lucide:circle-check" width={15} className="shrink-0 text-accent-green" />}
        <button type="button" onClick={fullLesson} className={`shrink-0 ${glass.tool}`} aria-label={t('widget.grammar.fullLesson')} title={t('widget.grammar.fullLesson')}>
          <Icon icon="lucide:external-link" width={15} />
        </button>
        <button type="button" onClick={onNext} className={`shrink-0 ${glass.tool}`} aria-label={t('widget.grammar.another')} title={t('widget.grammar.another')}>
          <Icon icon="lucide:shuffle" width={15} />
        </button>
      </div>

      {step === 'learn' && (
        <>
          <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-2">
            <p className="text-[13px] leading-relaxed text-white/85">{tr(lesson.rule)}</p>
            <div className="flex flex-wrap gap-1">
              {lesson.pattern.slice(0, 3).map((p) => <span key={p} className={glass.chip}>{p}</span>)}
            </div>
            {lesson.examples.slice(0, 2).map((e) => (
              <p key={e} className={`px-2.5 py-1 text-[13px] ${glass.field}`}><Highlight text={e} /></p>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setStep('practice')} className={`px-3 py-1.5 ${glass.pill}`}>
              {t('grammar.practice', { count: roundSize(lesson) })}
            </button>
            <span className="flex-1" />
            <button type="button" onClick={fullLesson} className={glass.link}>{t('widget.grammar.fullLesson')}</button>
          </div>
        </>
      )}

      {step === 'practice' && <Practice key={round} lesson={lesson} onFinish={finish} />}

      {step === 'result' && (
        <Result
          results={results}
          onRetry={() => { setRound((n) => n + 1); setStep('practice'); }}
          onReview={() => setStep('learn')}
          onNext={onNext}
        />
      )}
    </div>
  );
}

/** `**part**` → that part bold, the rest plain. */
function Highlight({ text }: { text: string }) {
  return <>{text.split(/\*\*(.+?)\*\*/g).map((part, i) => (i % 2 ? <strong key={i} className="text-white">{part}</strong> : part))}</>;
}

function Practice({ lesson, onFinish }: { lesson: GrammarLesson; onFinish: (results: boolean[]) => void }) {
  const intl = useIntl();
  const t = (id: string) => intl.formatMessage({ id });
  // A fresh draw from the lesson's pool each round (a retry remounts this).
  const [drills] = useState(() => drawRound(lesson));
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const drill = drills[index];
  const answered = results.length > index;
  const last = index === drills.length - 1;
  const ok = results[index];
  const next = () => { if (last) onFinish(results); else setIndex((i) => i + 1); };

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <div className="flex-1 flex gap-1">
          {drills.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 flex-1 rounded-full ${
                i < results.length ? (results[i] ? 'bg-accent-green' : 'bg-accent-red') : i === index ? 'bg-white' : 'bg-white/20'
              }`}
            />
          ))}
        </div>
        <span className="text-[11px] text-white/65 tabular-nums">{index + 1}/{drills.length}</span>
      </div>

      <div key={index} className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-2">
        <p className={glass.heading}>{t(DRILL_LABEL[drill.kind])}</p>
        <DrillBody drill={drill} answered={answered} grade={(r) => setResults((rs) => [...rs, r])} />
        {answered && (
          <div className={`flex items-start gap-1.5 px-2.5 py-1.5 rounded-[10px] ${ok ? 'bg-accent-green/20' : 'bg-accent-red/20'}`}>
            <Icon icon={ok ? 'lucide:circle-check' : 'lucide:circle-x'} width={15} className={`shrink-0 mt-0.5 ${ok ? 'text-accent-green' : 'text-accent-red'}`} />
            <div className="min-w-0 text-[13px]">
              <p className="text-[11px] text-white/70">{t(ok ? 'grammar.correct' : 'grammar.notQuite')}</p>
              <p className="font-semibold">{drillAnswer(drill)}</p>
            </div>
          </div>
        )}
      </div>

      {answered && (
        <button type="button" onClick={next} className={`self-end px-3 py-1.5 ${glass.pill}`}>
          {t(last ? 'grammar.seeResult' : 'grammar.next')}
        </button>
      )}
    </div>
  );
}

const DRILL_LABEL: Record<Drill['kind'], string> = {
  choice: 'grammar.drillChoice',
  error: 'grammar.drillError',
  order: 'grammar.drillOrder',
};

type DrillProps<K extends Drill['kind']> = { drill: Extract<Drill, { kind: K }>; answered: boolean; grade: (ok: boolean) => void };

function DrillBody({ drill, answered, grade }: { drill: Drill; answered: boolean; grade: (ok: boolean) => void }) {
  switch (drill.kind) {
    case 'choice': return <ChoiceDrill drill={drill} answered={answered} grade={grade} />;
    case 'error': return <ErrorDrill drill={drill} answered={answered} grade={grade} />;
    case 'order': return <OrderDrill drill={drill} answered={answered} grade={grade} />;
  }
}

/** One full set of classes per state, as in WidgetChoices. */
const optionClass = (state: 'open' | 'right' | 'wrong' | 'dim') => `rounded-[10px] border text-[13px] font-medium transition-colors ${
  state === 'wrong' ? 'border-accent-red/70 bg-accent-red/20 animate-shake'
  : state === 'right' ? 'border-accent-green/70 bg-accent-green/20'
  : state === 'dim' ? 'border-white/10 bg-white/[0.04] text-white/50'
  : 'border-white/20 bg-white/[0.06] hover:bg-white/[0.14] cursor-pointer'
}`;

function ChoiceDrill({ drill, answered, grade }: DrillProps<'choice'>) {
  const [picked, setPicked] = useState<number | null>(null);
  const [before, after] = drill.prompt.split('___');
  return (
    <>
      <p className="text-sm font-semibold leading-relaxed">
        {before}
        <span className={`inline-block min-w-12 px-1 mx-0.5 border-b-2 text-center ${
          picked === null ? 'border-white/50' : picked === drill.answer ? 'border-accent-green text-accent-green' : 'border-accent-red text-accent-red'
        }`}>
          {picked === null ? ' ' : drill.options[picked]}
        </span>
        {after}
      </p>
      <div className="grid grid-cols-3 gap-1.5">
        {drill.options.map((opt, i) => (
          <button
            key={opt}
            type="button"
            disabled={answered}
            onClick={() => { setPicked(i); grade(i === drill.answer); }}
            className={`px-2 py-1.5 ${optionClass(!answered ? 'open' : i === drill.answer ? 'right' : i === picked ? 'wrong' : 'dim')}`}
          >
            {opt}
          </button>
        ))}
      </div>
    </>
  );
}

function ErrorDrill({ drill, answered, grade }: DrillProps<'error'>) {
  const [picked, setPicked] = useState<number | null>(null);
  const tokens = drill.sentence.split(' ');
  const wrongAt = tokens.findIndex((tok) => bareWord(tok) === drill.wrong);
  return (
    <div className="flex flex-wrap gap-1 text-sm font-semibold">
      {tokens.map((tok, i) => (
        <button
          key={i}
          type="button"
          disabled={answered}
          onClick={() => { setPicked(i); grade(i === wrongAt); }}
          className={`px-1.5 py-0.5 rounded-md transition-colors ${
            !answered ? 'bg-white/[0.08] hover:bg-white/[0.18] cursor-pointer'
            // Underlined, not struck out: the mistake may be a word missing before it.
            : i === wrongAt ? 'bg-accent-red/25 underline decoration-wavy underline-offset-4'
            : i === picked ? 'bg-accent-orange/25'
            : ''
          }`}
        >
          {tok}
        </button>
      ))}
    </div>
  );
}

function shuffled(n: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function OrderDrill({ drill, answered, grade }: DrillProps<'order'>) {
  const intl = useIntl();
  // Indexes into `chunks`, so a repeated word stays two tiles. A shuffle that
  // lands on the answer isn't a drill.
  const [bank] = useState(() => {
    let order = shuffled(drill.chunks.length);
    for (let tries = 0; tries < 5 && order.every((v, i) => v === i); tries++) order = shuffled(drill.chunks.length);
    return order;
  });
  const [placed, setPlaced] = useState<number[]>([]);
  const left = bank.filter((i) => !placed.includes(i));
  const ok = placed.map((i) => drill.chunks[i]).join(' ') === drill.chunks.join(' ');
  const tile = 'px-2 py-1 rounded-[10px] border text-[13px] font-medium';
  return (
    <>
      <div className={`min-h-9 flex flex-wrap content-start gap-1 p-1.5 rounded-[10px] border border-dashed ${
        answered ? (ok ? 'border-accent-green/70 bg-accent-green/10' : 'border-accent-red/70 bg-accent-red/10') : 'border-white/30'
      }`}>
        {placed.map((i) => (
          <button key={i} type="button" disabled={answered} onClick={() => setPlaced((p) => p.filter((x) => x !== i))} className={`${tile} border-white/30 bg-white/[0.14] cursor-pointer`}>
            {drill.chunks[i]}
          </button>
        ))}
      </div>
      {left.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {left.map((i) => (
            <button key={i} type="button" onClick={() => setPlaced((p) => [...p, i])} className={`${tile} ${optionClass('open')}`}>
              {drill.chunks[i]}
            </button>
          ))}
        </div>
      )}
      {!answered && left.length === 0 && (
        <button type="button" onClick={() => grade(ok)} className={`self-start px-3 py-1.5 ${glass.pill}`}>
          {intl.formatMessage({ id: 'grammar.check' })}
        </button>
      )}
    </>
  );
}

function Result({ results, onRetry, onReview, onNext }: {
  results: boolean[];
  onRetry: () => void;
  onReview: () => void;
  onNext: () => void;
}) {
  const intl = useIntl();
  const t = (id: string, values?: Record<string, string | number>) => intl.formatMessage({ id }, values);
  const correct = results.filter(Boolean).length;
  const passed = Math.round((correct / results.length) * 100) >= PASS_SCORE;
  return (
    <div className="flex-1 min-h-0 flex flex-col items-center justify-center gap-2 text-center">
      <span className={`w-10 h-10 rounded-full flex items-center justify-center ${passed ? 'bg-accent-green/30' : 'bg-white/15'}`}>
        <Icon icon={passed ? 'lucide:trophy' : 'lucide:rotate-ccw'} width={20} />
      </span>
      <p className="text-sm font-semibold">{t('grammar.scoreLine', { correct, total: results.length })}</p>
      <p className={glass.muted}>{t(passed ? 'grammar.passed' : 'grammar.notPassed', { pass: PASS_SCORE })}</p>
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {passed ? (
          <button type="button" onClick={onNext} className={`px-3 py-1.5 ${glass.pill}`}>{t('grammar.nextLesson')}</button>
        ) : (
          <>
            <button type="button" onClick={onRetry} className={`px-3 py-1.5 ${glass.pill}`}>{t('grammar.tryAgain')}</button>
            <button type="button" onClick={onReview} className={glass.link}>{t('grammar.reviewRule')}</button>
          </>
        )}
      </div>
    </div>
  );
}
