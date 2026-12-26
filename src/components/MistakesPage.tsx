import { useCallback, useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { finishPlanTask } from '../hooks/useCourse';
import { useMistakes } from '../hooks/useMistakes';
import { MISTAKES_KEY } from '../lib/course';
import { useLocale } from '../i18n/locale';
import { LEARNED, MISTAKE_KINDS, mistakeKey, PER_SESSION, saidPhrase, wrotePhrase, type Mistake } from '../lib/mistakes';
import { MISTAKES_PATH, MISTAKES_PRACTICE_PATH, scriptPath } from '../lib/speakingRoutes';
import { AnswerPanel, RecordButton, useAnswerRecorder } from './AnswerRecorder';
import { ReadAloud } from './ReadAloud';
import { IpaText, IpaToggle } from './IpaText';
import { LINE_SILENCE, PracticeDock } from './scriptPractice';

type Course = typeof import('../data/grammar');
let loaded: Course | null = null;

/** The Grammar course, for its lessons' names; it's big, so the page doesn't wait for it. */
function useGrammarCourse(): Course | null {
  const [course, setCourse] = useState(loaded);
  useEffect(() => {
    let live = true;
    // Without it only the links are missing.
    if (!loaded) void import('../data/grammar').then((c) => { loaded = c; if (live) setCourse(c); }, () => {});
    return () => { live = false; };
  }, []);
  return course;
}

/** The lesson that teaches what went wrong. */
function LessonLink({ id }: { id?: string }) {
  const course = useGrammarCourse();
  const locale = useLocale((s) => s.locale);
  const lesson = id && course?.lessonById(id);
  if (!lesson) return null;
  return (
    <Link to={`/grammar?lesson=${lesson.id}`} className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-accent-cyan/10 text-accent-cyan hover:bg-accent-cyan/20 transition-colors">
      <Icon icon="lucide:spell-check" width={13} /> {lesson.title[locale] ?? lesson.title.en}
    </Link>
  );
}

// Your own mistakes: the whole list to look back over, and practice, a few at a
// time. In practice, here's what you said or wrote, put it right. The
// right way stays blurred until you've tried — remembering it is the practice —
// and each comes round again days later until it sticks (lib/mistakes.ts).

const PRIMARY = 'flex-1 flex items-center justify-center gap-2 h-10 px-5 rounded-full text-sm font-bold whitespace-nowrap bg-accent-cyan text-bg-primary hover:opacity-90 transition-opacity cursor-pointer';
const CARD = 'rounded-2xl border border-border bg-bg-card';

interface CardProps {
  mistake: Mistake;
  /** Times right so far, as it is now rather than when dealt. */
  step: number;
  /** The first try, or a look at the answer: what counts. */
  onFirst: (right: boolean) => void;
  onDismiss: () => void;
  onNext: () => void;
}

/** How far along it is: a dot for each time it's been right, and learned once they're full. */
function Steps({ step }: { step: number }) {
  const label = useIntl().formatMessage({ id: 'speaking.mistakesSteps' }, { step, total: LEARNED });
  return (
    <span role="img" aria-label={label} title={label} className="inline-flex gap-1">
      {Array.from({ length: LEARNED }, (_, i) => <span key={i} className={`w-2 h-2 rounded-full transition-colors ${i < step ? 'bg-accent-green' : 'bg-bg-tertiary border border-border'}`} />)}
    </span>
  );
}

/** Only the first try counts: getting it right after reading it isn't remembering it. */
function useFirstTry(onFirst: (right: boolean) => void) {
  const counted = useRef(false);
  const latest = useRef(onFirst);
  useEffect(() => { latest.current = onFirst; });
  return useCallback((ok: boolean) => { if (!counted.current) { counted.current = true; latest.current(ok); } }, []);
}

/** What was wrong, over the right way: blurred until `shown`. */
function Phrases({ mistake, step, right, shown, onPeek, onDismiss }: Pick<CardProps, 'mistake' | 'step' | 'onDismiss'> & { right: boolean; shown: boolean; onPeek: () => void }) {
  const intl = useIntl();
  const written = mistake.source === 'writing';
  return (
    <div className={`${CARD} p-5 sm:p-8`}>
      <div className="flex items-center justify-between gap-3">
        <span className="flex items-center gap-3 text-xs font-bold text-text-muted"><FormattedMessage id={written ? 'speaking.mistakesYouWrote' : 'speaking.mistakesYouSaid'} /> <Steps step={step} /></span>
        <button onClick={onDismiss} className="flex items-center gap-1 text-xs font-semibold text-text-muted hover:text-text-primary cursor-pointer">
          <Icon icon="lucide:x" width={13} /> <FormattedMessage id={written ? 'speaking.mistakesNotMineWritten' : 'speaking.mistakesNotMine'} />
        </button>
      </div>
      <p className="mt-2 text-xl sm:text-2xl font-bold leading-snug text-text-secondary line-through decoration-accent-red/60 decoration-2">{mistake.said}</p>

      <div className="mt-6 pt-6 border-t border-border">
        <div className="flex items-center justify-between gap-3 min-h-8">
          <span className={`flex items-center gap-1.5 text-xs font-bold ${right ? 'text-accent-green' : 'text-accent-cyan'}`}>
            {right && <Icon icon="lucide:circle-check" width={15} />}
            <FormattedMessage id={right ? 'speaking.mistakesRight' : written ? 'speaking.mistakesWriteRight' : 'speaking.mistakesSayRight'} />
          </span>
          {shown && <ReadAloud text={mistake.better} />}
        </div>
        {shown ? (
          <p className={`mt-1 text-xl sm:text-2xl font-extrabold leading-snug ${right ? 'text-accent-green' : 'text-text-primary'}`}><IpaText text={mistake.better} /></p>
        ) : (
          <button
            onClick={onPeek}
            aria-label={intl.formatMessage({ id: 'speaking.mistakesShow' })}
            title={intl.formatMessage({ id: 'speaking.mistakesShow' })}
            className="mt-1 block text-left text-xl sm:text-2xl font-extrabold leading-snug text-text-primary blur-[7px] hover:blur-[6px] transition-[filter] select-none cursor-pointer"
          >
            {mistake.better}
          </button>
        )}
        {shown && mistake.why && <p className="mt-2 text-sm text-text-muted leading-relaxed animate-fade-in">{mistake.why}</p>}
        {shown && <LessonLink id={mistake.lesson} />}
      </div>
    </div>
  );
}

const BAR = 'w-full sm:w-96 mx-auto p-2 rounded-2xl border border-border bg-bg-card/95 backdrop-blur shadow-lg flex items-center gap-2';
const NextButton = ({ onNext, focus }: { onNext: () => void; focus?: boolean }) => (
  <button autoFocus={focus} onClick={onNext} className={PRIMARY}><FormattedMessage id="speaking.mistakesNext" /> <Icon icon="lucide:arrow-right" width={16} /></button>
);

function SpokenCard({ mistake, step, onFirst, onDismiss, onNext }: CardProps) {
  const [peeked, setPeeked] = useState(false);
  const rec = useAnswerRecorder(undefined, mistake.better, { stopOnSilence: LINE_SILENCE });
  const { heard } = rec;
  const right = !!heard && saidPhrase(mistake.better, heard);
  const [tried, setTried] = useState(false);
  if (heard && !tried) setTried(true);
  const shown = peeked || tried;
  const noMic = rec.phase === 'unsupported' || rec.phase === 'denied';
  const count = useFirstTry(onFirst);
  useEffect(() => { if (heard) count(right); }, [heard, right, count]);

  return (
    <article>
      <Phrases mistake={mistake} step={step} right={right} shown={shown} onPeek={() => { setPeeked(true); count(false); }} onDismiss={onDismiss} />
      <div className={`${CARD} mt-3 overflow-hidden [&>:first-child]:border-t-0 empty:hidden`}><AnswerPanel rec={rec} /></div>
      <PracticeDock>
        <div className={BAR}>
          {shown && !noMic && <RecordButton rec={rec} />}
          {!shown && !noMic && <RecordButton rec={rec} big />}
          {!shown && noMic && (
            <button onClick={() => { count(true); setTried(true); }} className={PRIMARY}><Icon icon="lucide:check" width={16} /> <FormattedMessage id="conversation.saidIt" /></button>
          )}
          {shown && <NextButton onNext={onNext} />}
        </div>
      </PracticeDock>
    </article>
  );
}

/** One made in writing is put right in writing: spelling can't be heard. */
function WrittenCard({ mistake, step, onFirst, onDismiss, onNext }: CardProps) {
  const intl = useIntl();
  const [text, setText] = useState('');
  const [typed, setTyped] = useState<string | null>(null);
  const [peeked, setPeeked] = useState(false);
  const right = typed !== null && wrotePhrase(mistake.better, typed);
  const shown = peeked || typed !== null;
  const count = useFirstTry(onFirst);
  const check = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    setTyped(text);
    count(wrotePhrase(mistake.better, text));
  };
  return (
    <article>
      <Phrases mistake={mistake} step={step} right={right} shown={shown} onPeek={() => { setPeeked(true); count(false); }} onDismiss={onDismiss} />
      {typed !== null && !right && <p className={`${CARD} mt-3 px-5 py-3 text-base text-accent-red animate-fade-in`}>{typed}</p>}
      <PracticeDock>
        {shown ? <div className={BAR}><NextButton onNext={onNext} focus /></div> : (
          <form onSubmit={check} className={BAR}>
            <input
              autoFocus
              value={text}
              onChange={(e) => setText(e.target.value)}
              aria-label={intl.formatMessage({ id: 'speaking.mistakesWriteRight' })}
              // The browser mustn't do the spelling.
              spellCheck={false}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              className="flex-1 min-w-0 h-10 px-3 rounded-full bg-bg-tertiary text-base text-text-primary outline-none focus:ring-2 ring-accent-cyan/50"
            />
            <button disabled={!text.trim()} className={`${PRIMARY} !flex-none disabled:opacity-40`}><FormattedMessage id="speaking.mistakesCheck" /></button>
          </form>
        )}
      </PracticeDock>
    </article>
  );
}

/** Nothing to say right now, and the one thing to do about it. */
function Rest({ icon, titleId, note, children }: { icon: string; titleId: string; note?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className={`${CARD} px-6 py-14 text-center animate-fade-in`}>
      <Icon icon={icon} width={40} className="mx-auto text-accent-green" />
      <h2 className="mt-4 text-xl font-extrabold text-text-primary"><FormattedMessage id={titleId} /></h2>
      {note && <p className="mt-1.5 text-sm text-text-muted">{note}</p>}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">{children}</div>
    </div>
  );
}

const PILL = 'h-10 px-5 inline-flex items-center gap-2 rounded-full text-sm font-bold transition cursor-pointer';
const MAIN = `${PILL} bg-accent-cyan text-bg-primary hover:opacity-90`;
const QUIET = `${PILL} bg-bg-tertiary text-text-primary hover:bg-bg-hover`;

const Loading = () => <p className="py-20 flex justify-center" role="status"><Icon icon="lucide:loader-circle" width={24} className="animate-spin text-text-muted" /></p>;

interface Asked {
  /** The one picked from the list. */
  only?: string;
  /** Come from a result: the ones just made, before any older ones due. */
  newest?: boolean;
}

/** As asked; otherwise what's due, or older ones again. */
function Session({ only, newest }: Asked) {
  const { kept, due, waiting, next, synced, answer, dismiss } = useMistakes();
  const deal = () => {
    const one = kept.find((m) => mistakeKey(m) === only);
    if (one) return [one];
    return newest && due.length ? [...due].sort((a, b) => b.at - a.at).slice(0, PER_SESSION) : next;
  };
  // Dealt once: answering one moves it out of `due`, which would shuffle the rest.
  const [cards, setCards] = useState<Mistake[] | null>(null);
  const [at, setAt] = useState(0);
  const [right, setRight] = useState(0);
  /** Whether today's plan asked for this. */
  const [planned, setPlanned] = useState(false);
  // With nothing due here, another device's may still be on their way.
  if (!cards && kept.length && (synced || due.length || only)) {
    setCards(deal());
    setPlanned(waiting.length > 0);
  }

  if (!cards) return synced ? <Navigate to={MISTAKES_PATH} replace /> : <Loading />;
  // Every one of them was dismissed.
  if (!cards.length) return <Navigate to={MISTAKES_PATH} replace />;

  const card = cards[at];
  if (!card) {
    return (
      <Rest icon="lucide:circle-check" titleId="speaking.mistakesDone" note={<FormattedMessage id="speaking.mistakesScore" values={{ right, total: cards.length }} />}>
        {due.length > 0 && (
          <button onClick={() => { setCards(due.slice(0, PER_SESSION)); setAt(0); setRight(0); }} className={MAIN}>
            <FormattedMessage id="speaking.mistakesMore" values={{ count: Math.min(due.length, PER_SESSION) }} />
          </button>
        )}
        <Link to={MISTAKES_PATH} className={QUIET}><FormattedMessage id="speaking.mistakesAll" /></Link>
      </Rest>
    );
  }
  // The plan's task is a round of the ones waiting; one picked out, or new ones, only count once none are left.
  const finish = () => {
    const left = waiting.some((m) => mistakeKey(m) !== mistakeKey(card));
    if (planned && at + 1 >= cards.length && (!left || (!only && !newest))) finishPlanTask(MISTAKES_KEY);
  };
  const Card = card.source === 'writing' ? WrittenCard : SpokenCard;
  return (
    <>
      <div className="mb-4 flex gap-1.5" role="progressbar" aria-valuemin={0} aria-valuemax={cards.length} aria-valuenow={at}>
        {cards.map((c, i) => <span key={mistakeKey(c)} className={`h-1.5 flex-1 rounded-full ${i < at ? 'bg-accent-cyan' : i === at ? 'bg-accent-cyan/50' : 'bg-bg-tertiary'}`} />)}
      </div>
      <Card
        key={mistakeKey(card)}
        mistake={card}
        step={(kept.find((m) => mistakeKey(m) === mistakeKey(card)) ?? card).step}
        onFirst={(ok) => { answer(card, ok); if (ok) setRight((n) => n + 1); }}
        onDismiss={() => { finish(); dismiss(card); setCards(cards.filter((x) => x !== card)); }}
        onNext={() => { finish(); setAt((n) => n + 1); }}
      />
    </>
  );
}

/** Every mistake, answers showing: for looking back, whether or not any is due. */
function MistakeList() {
  const intl = useIntl();
  const { kept, synced, asOf, dismiss, restore } = useMistakes();
  const course = useGrammarCourse();
  const locale = useLocale((s) => s.locale);
  const [params, setParams] = useSearchParams();
  if (!kept.length) {
    if (!synced) return <Loading />;
    return (
      <Rest icon="lucide:mic" titleId="speaking.mistakesEmpty" note={<FormattedMessage id="speaking.mistakesEmptyNote" />}>
        <Link to={scriptPath('ielts')} className={QUIET}><FormattedMessage id="speaking.mistakesGetBand" /></Link>
      </Rest>
    );
  }
  const remove = (m: Mistake) => {
    dismiss(m);
    toast((t) => (
      <span className="flex items-center gap-3">
        <FormattedMessage id="speaking.mistakesRemoved" />
        <button onClick={() => { restore(m); toast.dismiss(t.id); }} className="font-bold text-accent-cyan cursor-pointer"><FormattedMessage id="speaking.mistakesUndo" /></button>
      </span>
    ));
  };
  const again = intl.formatMessage({ id: 'speaking.mistakesPractice' });
  const kinds = MISTAKE_KINDS.filter((k) => kept.some((m) => m.kind === k));
  const kind = kinds.find((k) => k === params.get('kind'));
  const shown = kind ? kept.filter((m) => m.kind === kind) : kept;
  // Grammar is most of it, so it's split again, by the course's own topics.
  const groups = kind === 'grammar' && course
    ? [...course.GRAMMAR_TOPICS, null].map((t) => ({
        topic: t,
        items: shown.filter((m) => (course.lessonById(m.lesson ?? '')?.topic ?? null) === (t?.topic ?? null)),
      })).filter((g) => g.items.length)
    : [{ topic: null, items: shown }];
  return (
    <>
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {[undefined, ...kinds].map((k) => (
            <button
              key={k ?? 'all'}
              onClick={() => setParams(k ? { kind: k } : {}, { replace: true })}
              aria-pressed={k === kind}
              className={`h-8 px-3 rounded-full text-xs font-bold transition-colors cursor-pointer ${k === kind ? 'bg-text-primary text-bg-primary' : 'bg-bg-tertiary text-text-secondary hover:bg-bg-hover'}`}
            >
              <FormattedMessage id="speaking.mistakesKind" values={{ kind: k ?? 'all' }} /> <span className="opacity-60 tabular-nums">{k ? kept.filter((m) => m.kind === k).length : kept.length}</span>
            </button>
          ))}
        </div>
        <Link to={MISTAKES_PRACTICE_PATH} className={MAIN}><Icon icon="lucide:play" width={16} /> {again}</Link>
      </div>
      {groups.map(({ topic, items }) => (
        <section key={topic?.topic ?? 'rest'} className="mb-6">
          {topic && <h2 className="mb-2 px-1 flex items-center gap-1.5 text-xs font-bold text-text-muted"><Icon icon={topic.icon} width={14} /> {topic.title[locale] ?? topic.title.en}</h2>}
          <ul className={`${CARD} divide-y divide-border`}>
            {items.map((m) => (
              // Stacked on a phone; one line across on a desktop, where the width is there to use.
              <li key={mistakeKey(m)} className="grid grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_8.5rem_auto] gap-x-3 lg:gap-x-6 lg:items-center px-4 sm:px-5 py-4 lg:py-3.5">
                <div className="min-w-0">
                  <p className="text-sm leading-snug text-text-muted line-through decoration-accent-red/60">{m.said}</p>
                  <p className="mt-1 text-base font-bold leading-snug text-text-primary"><IpaText text={m.better} /></p>
                </div>
                <div className="col-span-2 lg:col-span-1 min-w-0">
                  {m.why && <p className="mt-1 lg:mt-0 text-xs lg:text-[13px] leading-relaxed text-text-muted">{m.why}</p>}
                  <LessonLink id={m.lesson} />
                </div>
                <p className="col-span-2 lg:col-span-1 mt-2.5 lg:mt-0 flex lg:flex-col items-center lg:items-start gap-2 lg:gap-1.5 text-xs font-semibold text-text-muted">
                  <Steps step={m.step} />
                  {m.step >= LEARNED
                    ? <span className="flex items-center gap-1 text-accent-green"><Icon icon="lucide:circle-check" width={14} /> <FormattedMessage id="speaking.mistakesLearned" /></span>
                    : m.dueAt > asOf && <FormattedMessage id="speaking.mistakesBack" values={{ date: intl.formatDate(m.dueAt, { day: 'numeric', month: 'short' }) }} />}
                </p>
                <div className="col-start-2 row-start-1 lg:col-start-4 flex items-center gap-2">
                  <ReadAloud text={m.better} />
                  <Link
                    to={MISTAKES_PRACTICE_PATH}
                    state={{ only: mistakeKey(m) }}
                    title={again}
                    aria-label={`${again}: ${m.better}`}
                    className="w-7 h-7 shrink-0 rounded-md flex items-center justify-center border border-border bg-bg-tertiary text-text-muted hover:text-accent-cyan hover:border-accent-cyan/30 transition-colors"
                  >
                    <Icon icon={m.source === 'writing' ? 'lucide:pen-line' : 'lucide:mic'} width={14} />
                  </Link>
                  <button
                    onClick={() => remove(m)}
                    title={intl.formatMessage({ id: 'speaking.mistakesRemove' })}
                    aria-label={`${intl.formatMessage({ id: 'speaking.mistakesRemove' })}: ${m.better}`}
                    className="w-7 h-7 shrink-0 rounded-md flex items-center justify-center text-text-muted hover:text-accent-red transition-colors cursor-pointer"
                  >
                    <Icon icon="lucide:x" width={15} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}

function Page({ practising, children }: { practising?: boolean; children: React.ReactNode }) {
  const title = <FormattedMessage id="speaking.mistakesTitle" />;
  return (
    <div className="max-w-page mx-auto px-4 py-8">
      <h1 className="flex items-center gap-1.5 mb-6 text-base min-w-0">
        <Link to="/plan" className="font-medium text-text-muted hover:text-text-secondary transition-colors"><FormattedMessage id="app.navToday" /></Link>
        <span className="text-text-muted/50">/</span>
        {practising
          ? <Link to={MISTAKES_PATH} className="font-bold text-text-primary hover:text-accent-cyan transition-colors">{title}</Link>
          : <span className="font-bold text-text-primary">{title}</span>}
        <IpaToggle className="ml-auto" />
      </h1>
      {/* One card at a time reads best narrow; the list takes the page. */}
      <div className={practising ? 'max-w-2xl mx-auto' : ''}>{children}</div>
    </div>
  );
}

/** /mistakes */
export const MistakesPage = () => <Page><MistakeList /></Page>;

/** /mistakes/practice */
export function MistakesPracticePage() {
  const { state, key } = useLocation();
  return <Page practising><Session key={key} {...(state as Asked | null)} /></Page>;
}
