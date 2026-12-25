import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Link, Navigate, useLocation, useSearchParams } from 'react-router-dom';
import { useMistakes } from '../hooks/useMistakes';
import { useLocale } from '../i18n/locale';
import { LEARNED, MISTAKE_KINDS, mistakeKey, PER_SESSION, saidPhrase, type Mistake } from '../lib/mistakes';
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
// time. In practice, here's what you said, say it right. The
// right way stays blurred until you've tried — remembering it is the practice —
// and each comes round again days later until it sticks (lib/mistakes.ts).

const PRIMARY = 'flex-1 flex items-center justify-center gap-2 h-10 px-5 rounded-full text-sm font-bold whitespace-nowrap bg-accent-cyan text-bg-primary hover:opacity-90 transition-opacity cursor-pointer';
const CARD = 'rounded-2xl border border-border bg-bg-card';

function MistakeCard({ mistake, onFirst, onDismiss, onNext }: {
  mistake: Mistake;
  /** The first try, or a look at the answer: what counts. */
  onFirst: (right: boolean) => void;
  onDismiss: () => void;
  onNext: () => void;
}) {
  const intl = useIntl();
  const [peeked, setPeeked] = useState(false);
  const rec = useAnswerRecorder(undefined, mistake.better, { stopOnSilence: LINE_SILENCE });
  const { heard } = rec;
  const right = !!heard && saidPhrase(mistake.better, heard);
  const [tried, setTried] = useState(false);
  if (heard && !tried) setTried(true);
  const shown = peeked || tried;
  const noMic = rec.phase === 'unsupported' || rec.phase === 'denied';

  // Only the first counts: saying it after reading it isn't remembering it.
  const counted = useRef(false);
  const count = (ok: boolean) => { if (!counted.current) { counted.current = true; onFirst(ok); } };
  const countRef = useRef(count);
  useEffect(() => { countRef.current = count; });
  useEffect(() => { if (heard) countRef.current(right); }, [heard, right]);
  const peek = () => { setPeeked(true); count(false); };

  return (
    <article>
      <div className={`${CARD} p-5 sm:p-8`}>
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-bold text-text-muted"><FormattedMessage id="speaking.mistakesYouSaid" /></span>
          <button onClick={onDismiss} className="flex items-center gap-1 text-xs font-semibold text-text-muted hover:text-text-primary cursor-pointer">
            <Icon icon="lucide:x" width={13} /> <FormattedMessage id="speaking.mistakesNotMine" />
          </button>
        </div>
        <p className="mt-2 text-xl sm:text-2xl font-bold leading-snug text-text-secondary line-through decoration-accent-red/60 decoration-2">{mistake.said}</p>

        <div className="mt-6 pt-6 border-t border-border">
          <div className="flex items-center justify-between gap-3 min-h-8">
            <span className={`flex items-center gap-1.5 text-xs font-bold ${right ? 'text-accent-green' : 'text-accent-cyan'}`}>
              {right && <Icon icon="lucide:circle-check" width={15} />}
              <FormattedMessage id={right ? 'speaking.mistakesRight' : 'speaking.mistakesSayRight'} />
            </span>
            {shown && <ReadAloud text={mistake.better} />}
          </div>
          {shown ? (
            <p className={`mt-1 text-xl sm:text-2xl font-extrabold leading-snug ${right ? 'text-accent-green' : 'text-text-primary'}`}><IpaText text={mistake.better} /></p>
          ) : (
            <button
              onClick={peek}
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

      <div className={`${CARD} mt-3 overflow-hidden [&>:first-child]:border-t-0 empty:hidden`}><AnswerPanel rec={rec} /></div>

      <PracticeDock>
        <div className="w-full sm:w-96 mx-auto p-2 rounded-2xl border border-border bg-bg-card/95 backdrop-blur shadow-lg flex items-center gap-2">
          {shown && !noMic && <RecordButton rec={rec} />}
          {!shown && !noMic && <RecordButton rec={rec} big />}
          {!shown && noMic && (
            <button onClick={() => { count(true); setTried(true); }} className={PRIMARY}><Icon icon="lucide:check" width={16} /> <FormattedMessage id="conversation.saidIt" /></button>
          )}
          {shown && (
            <button onClick={onNext} className={PRIMARY}><FormattedMessage id="speaking.mistakesNext" /> <Icon icon="lucide:arrow-right" width={16} /></button>
          )}
        </div>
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

/** `only`: the one picked from the list. Otherwise what's due, or older ones again. */
function Session({ only }: { only?: string }) {
  const { kept, due, next, synced, answer, dismiss } = useMistakes();
  const deal = () => {
    const one = kept.find((m) => mistakeKey(m) === only);
    return one ? [one] : next;
  };
  // Dealt once: answering one moves it out of `due`, which would shuffle the rest.
  const [cards, setCards] = useState<Mistake[] | null>(null);
  const [at, setAt] = useState(0);
  const [right, setRight] = useState(0);
  // With nothing due here, another device's may still be on their way.
  if (!cards && kept.length && (synced || due.length || only)) setCards(deal());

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
  return (
    <>
      <div className="mb-4 flex gap-1.5" role="progressbar" aria-valuemin={0} aria-valuemax={cards.length} aria-valuenow={at}>
        {cards.map((c, i) => <span key={mistakeKey(c)} className={`h-1.5 flex-1 rounded-full ${i < at ? 'bg-accent-cyan' : i === at ? 'bg-accent-cyan/50' : 'bg-bg-tertiary'}`} />)}
      </div>
      <MistakeCard
        key={mistakeKey(card)}
        mistake={card}
        onFirst={(ok) => { answer(card, ok); if (ok) setRight((n) => n + 1); }}
        onDismiss={() => { dismiss(card); setCards(cards.filter((x) => x !== card)); }}
        onNext={() => setAt((n) => n + 1)}
      />
    </>
  );
}

/** Every mistake, answers showing: for looking back, whether or not any is due. */
function MistakeList() {
  const intl = useIntl();
  const { kept, synced } = useMistakes();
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
        <Link to={MISTAKES_PRACTICE_PATH} className={MAIN}><Icon icon="lucide:mic" width={16} /> {again}</Link>
      </div>
      {groups.map(({ topic, items }) => (
        <section key={topic?.topic ?? 'rest'} className="mb-6">
          {topic && <h2 className="mb-2 px-1 flex items-center gap-1.5 text-xs font-bold text-text-muted"><Icon icon={topic.icon} width={14} /> {topic.title[locale] ?? topic.title.en}</h2>}
          <ul className={`${CARD} divide-y divide-border`}>
            {items.map((m) => (
              <li key={mistakeKey(m)} className="flex items-start gap-3 px-4 sm:px-5 py-4">
                <div className="flex-1 min-w-0">
                  <p className="text-sm leading-snug text-text-muted line-through decoration-accent-red/60">{m.said}</p>
                  <p className="mt-1 text-base font-bold leading-snug text-text-primary">
                    <IpaText text={m.better} />
                    {m.step >= LEARNED && <Icon icon="lucide:circle-check" width={15} role="img" aria-label={intl.formatMessage({ id: 'speaking.mistakesLearned' })} className="inline ml-1.5 text-accent-green" />}
                  </p>
                  {m.why && <p className="mt-1 text-xs leading-relaxed text-text-muted">{m.why}</p>}
                  <LessonLink id={m.lesson} />
                </div>
                <ReadAloud text={m.better} />
                <Link
                  to={MISTAKES_PRACTICE_PATH}
                  state={{ only: mistakeKey(m) }}
                  title={again}
                  aria-label={`${again}: ${m.better}`}
                  className="w-7 h-7 shrink-0 rounded-md flex items-center justify-center border border-border bg-bg-tertiary text-text-muted hover:text-accent-cyan hover:border-accent-cyan/30 transition-colors"
                >
                  <Icon icon="lucide:mic" width={14} />
                </Link>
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
        <Link to={scriptPath('conversation')} className="font-medium text-text-muted hover:text-text-secondary transition-colors"><FormattedMessage id="speaking.speak" /></Link>
        <span className="text-text-muted/50">/</span>
        {practising
          ? <Link to={MISTAKES_PATH} className="font-bold text-text-primary hover:text-accent-cyan transition-colors">{title}</Link>
          : <span className="font-bold text-text-primary">{title}</span>}
        <IpaToggle className="ml-auto" />
      </h1>
      <div className="max-w-2xl mx-auto">{children}</div>
    </div>
  );
}

/** /speaking/mistakes */
export const MistakesPage = () => <Page><MistakeList /></Page>;

/** /speaking/mistakes/practice */
export function MistakesPracticePage() {
  const { state, key } = useLocation();
  return <Page practising><Session key={key} only={(state as { only?: string } | null)?.only} /></Page>;
}
