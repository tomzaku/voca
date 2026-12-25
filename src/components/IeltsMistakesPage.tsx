import { useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Link } from 'react-router-dom';
import { useMistakes } from '../hooks/useMistakes';
import { mistakeKey, PER_SESSION, saidPhrase, type Mistake } from '../lib/mistakes';
import { scriptPath } from '../lib/speakingRoutes';
import { AnswerPanel, RecordButton, useAnswerRecorder } from './AnswerRecorder';
import { ReadAloud } from './ReadAloud';
import { IpaText, IpaToggle } from './IpaText';
import { LINE_SILENCE, PracticeDock } from './scriptPractice';

// Your own mistakes, a few at a time: here's what you said, say it right. The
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

const Back = ({ labelId }: { labelId: string }) => (
  <Link to={scriptPath('ielts')} className="h-10 px-5 inline-flex items-center rounded-full text-sm font-bold bg-bg-tertiary text-text-primary hover:bg-bg-hover transition-colors"><FormattedMessage id={labelId} /></Link>
);

function Session() {
  const { list, due, synced, answer, dismiss } = useMistakes();
  // Dealt once: answering one moves it out of `due`, which would shuffle the rest.
  const [cards, setCards] = useState<Mistake[]>(() => due.slice(0, PER_SESSION));
  const [at, setAt] = useState(0);
  const [right, setRight] = useState(0);
  // Another device's, arriving after the page did.
  if (!cards.length && due.length) setCards(due.slice(0, PER_SESSION));

  if (!cards.length) {
    if (!synced) return <p className="py-20 flex justify-center" role="status"><Icon icon="lucide:loader-circle" width={24} className="animate-spin text-text-muted" /></p>;
    return list.length
      ? <Rest icon="lucide:circle-check" titleId="speaking.mistakesNoneDue"><Back labelId="speaking.mockBack" /></Rest>
      : <Rest icon="lucide:mic" titleId="speaking.mistakesEmpty" note={<FormattedMessage id="speaking.mistakesEmptyNote" />}><Back labelId="speaking.mistakesGetBand" /></Rest>;
  }

  const card = cards[at];
  if (!card) {
    return (
      <Rest icon="lucide:circle-check" titleId="speaking.mistakesDone" note={<FormattedMessage id="speaking.mistakesScore" values={{ right, total: cards.length }} />}>
        {due.length > 0 && (
          <button onClick={() => { setCards(due.slice(0, PER_SESSION)); setAt(0); setRight(0); }} className="h-10 px-5 rounded-full text-sm font-bold bg-accent-cyan text-bg-primary hover:opacity-90 cursor-pointer">
            <FormattedMessage id="speaking.mistakesMore" values={{ count: Math.min(due.length, PER_SESSION) }} />
          </button>
        )}
        <Back labelId="speaking.mockBack" />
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
        onDismiss={() => { dismiss(card); setCards((c) => c.filter((x) => x !== card)); }}
        onNext={() => setAt((n) => n + 1)}
      />
    </>
  );
}

/** /speaking/ielts/mistakes */
export function IeltsMistakesPage() {
  return (
    <div className="max-w-page mx-auto px-4 py-8">
      <h1 className="flex items-center gap-1.5 mb-6 text-base min-w-0">
        <Link to={scriptPath('ielts')} className="font-medium text-text-muted hover:text-text-secondary transition-colors"><FormattedMessage id="speaking.tabIelts" /></Link>
        <span className="text-text-muted/50">/</span>
        <span className="font-bold text-text-primary"><FormattedMessage id="speaking.mistakesTitle" /></span>
        <IpaToggle className="ml-auto" />
      </h1>
      <div className="max-w-2xl mx-auto"><Session /></div>
    </div>
  );
}
