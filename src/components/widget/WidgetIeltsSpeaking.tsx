import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { ieltsConversations, type IeltsConversation } from '../../data/englishIelts';
import { isPracticed, useSpeakingProgress, type QuestionProgress } from '../../hooks/useSpeakingProgress';
import { IELTS_TURN_SECONDS, parseCueCard } from '../../lib/speakingRules';
import { speakText, stopSpeaking } from '../../lib/tts';
import { useAnswerRecorder } from '../AnswerRecorder';
import { TEXT, tone } from '../pronunciation/styles';
import { openInVoca } from './widgetBridge';
import { glass } from './widgetStyles';
import { usePlanTick } from './usePlanTick';

type Part = IeltsConversation['part'];

// The page's voices: examiner British female, candidate (the model answer) American male.
const VOICE = { examiner: 'bf_emma', candidate: 'am_michael' } as const;
const PART_NAME: Record<Part, string> = {
  'Part 1': 'speaking.ieltsPart1Name',
  'Part 2': 'speaking.ieltsPart2Name',
  'Part 3': 'speaking.ieltsPart3Name',
};
/** A free answer has thinking pauses a scripted line doesn't — as on the page. */
const ANSWER_SILENCE = { quietMs: 3500, noVoiceMs: 12000 };

interface Turn {
  /** What the examiner says before this answer — a lead-in, then the question. */
  ask: string[];
  /** The model answer. */
  sample: string;
}

/** The conversation as questions to answer: each candidate line with the examiner lines before it. */
function turnsOf(c: IeltsConversation): Turn[] {
  const turns: Turn[] = [];
  let ask: string[] = [];
  for (const ex of c.exchanges) {
    if (ex.role === 'examiner') ask.push(ex.text);
    else { turns.push({ ask, sample: ex.text }); ask = []; }
  }
  return turns;
}

/** A conversation not practised yet, at random — any once they all are. */
function pick(practiced: Record<string, QuestionProgress>, not?: string): IeltsConversation {
  const todo = ieltsConversations.filter((c) => !isPracticed(practiced[c.id]) && c.id !== not);
  const pool = todo.length ? todo : ieltsConversations.filter((c) => c.id !== not);
  return pool[Math.floor(Math.random() * pool.length)] ?? ieltsConversations[0];
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const hear = (text: string, voice: string) => { stopSpeaking(); void speakText(text, { voice }); };

/**
 * IELTS Speaking in the card: one of the page's mock conversations, a question
 * (or Part 2 cue card) at a time, answered out loud. The first answer is
 * today's session; answering every question is the page's full candidate run,
 * so that's when the conversation is marked practised.
 */
export function WidgetIeltsSpeaking() {
  const onDone = usePlanTick('ielts-speaking');
  const progress = useSpeakingProgress((s) => s.questions);
  const [conv, setConv] = useState(() => pick(progress));
  // Keyed by conversation: a new one starts from its first question.
  return <Conversation key={conv.id} conv={conv} onDone={onDone} onNext={() => setConv(pick(progress, conv.id))} />;
}

function Conversation({ conv, onDone, onNext }: { conv: IeltsConversation; onDone: () => void; onNext: () => void }) {
  const intl = useIntl();
  const t = (id: string, values?: Record<string, string | number>) => intl.formatMessage({ id }, values);
  const done = useSpeakingProgress((s) => isPracticed(s.questions[conv.id]));
  const markPracticed = useSpeakingProgress((s) => s.markPracticed);
  const turns = useMemo(() => turnsOf(conv), [conv]);
  const [at, setAt] = useState(0);
  const [answered, setAnswered] = useState<Set<number>>(new Set());

  // Functional: the recorder may call back with an older render's closure.
  const answer = (i: number) => {
    setAnswered((prev) => (prev.has(i) ? prev : new Set(prev).add(i)));
    onDone();
  };
  const all = turns.length > 0 && answered.size === turns.length;
  useEffect(() => { if (all) markPracticed(conv.id); }, [all, conv.id, markPracticed]);
  const turn = turns[at];
  if (!turn) return <p className={glass.muted}>{t('speaking.noMatches')}</p>;

  const arrow = (by: number, icon: string, labelId: string) => (
    <button
      type="button"
      onClick={() => setAt(at + by)}
      disabled={at + by < 0 || at + by >= turns.length}
      aria-label={t(labelId)}
      title={t(labelId)}
      className={`shrink-0 ${glass.tool} disabled:opacity-30 disabled:pointer-events-none`}
    >
      <Icon icon={icon} width={15} />
    </button>
  );

  return (
    <div className="h-full flex flex-col gap-2">
      <div className="flex items-start gap-1.5">
        <div className="flex-1 min-w-0">
          <button
            type="button"
            onClick={() => openInVoca('/speaking?tab=ielts')}
            title={t('widget.openWord')}
            className="block w-full text-left text-sm font-semibold leading-snug truncate hover:underline underline-offset-[3px] cursor-pointer"
          >
            {conv.title.replace(/^Part \d\s*[—-]\s*/, '')}
          </button>
          <p className="flex items-center gap-1 text-[11px] text-white/65 truncate">
            {conv.part} · {t(PART_NAME[conv.part])} · {t('widget.ieltsSpeaking.questionOf', { n: at + 1, total: turns.length })}
            {done && <><span>·</span><Icon icon="lucide:circle-check" width={11} className="text-accent-green" />{t('conversation.statusPracticed')}</>}
          </p>
        </div>
        <button type="button" onClick={onNext} className={`shrink-0 ${glass.tool}`} aria-label={t('speaking.nextConversation')} title={t('speaking.nextConversation')}>
          <Icon icon="lucide:shuffle" width={15} />
        </button>
      </div>

      {/* Keyed by question: a new one drops the recording and stops the mic. */}
      <Question
        key={at}
        turn={turn}
        part={conv.part}
        answered={answered.has(at)}
        onAnswered={() => answer(at)}
        nav={<>{arrow(-1, 'lucide:chevron-left', 'widget.ieltsSpeaking.previous')}{arrow(1, 'lucide:chevron-right', 'widget.ieltsSpeaking.next')}</>}
      />
    </div>
  );
}

function Question({ turn, part, answered, onAnswered, nav }: {
  turn: Turn;
  part: Part;
  answered: boolean;
  onAnswered: () => void;
  nav: ReactNode;
}) {
  const intl = useIntl();
  const t = (id: string, values?: Record<string, string | number>) => intl.formatMessage({ id }, values);
  const [showSample, setShowSample] = useState(false);
  const rec = useAnswerRecorder(onAnswered, showSample ? turn.sample : undefined, { stopOnSilence: ANSWER_SILENCE });
  const recording = rec.phase === 'recording';
  const busy = rec.phase === 'requesting' || rec.phase === 'thinking';
  const said = recording ? rec.live : rec.heard;
  const p = rec.pronunciation;
  const question = turn.ask.join(' ');
  const lead = turn.ask.slice(0, -1);
  const last = turn.ask[turn.ask.length - 1] ?? '';
  const card = part === 'Part 2' ? parseCueCard(last) : null;
  const target = IELTS_TURN_SECONDS[part];

  return (
    <>
      <div className="flex items-start gap-1.5">
        <div className="flex-1 min-w-0">
          {lead.map((l) => <p key={l} className="text-[12px] text-white/60 leading-snug">{l}</p>)}
          {card ? (
            <div className={`mt-0.5 px-2.5 py-1.5 ${glass.field}`}>
              <p className={glass.heading}>{t('speaking.ieltsCueCard')}</p>
              <p className="text-[13px] font-semibold leading-snug">{card.task}</p>
              <ul className="mt-0.5">
                {card.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-1.5 text-[12px] text-white/80 leading-snug">
                    <span className="mt-[6px] w-1 h-1 rounded-full bg-white/60 shrink-0" />{pt}
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <p className="text-sm font-semibold leading-snug">{last}</p>
          )}
        </div>
        <button type="button" onClick={() => hear(question, VOICE.examiner)} className={`shrink-0 ${glass.tool}`} aria-label={t('word.readAloud')} title={t('word.readAloud')}>
          <Icon icon="lucide:volume-2" width={15} />
        </button>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-2">
        <p className="flex items-center gap-1 text-[11px] text-white/55">
          <Icon icon="lucide:timer" width={11} /> {t('speaking.ieltsAimFor', { time: clock(target) })}
        </p>

        {(said !== null || rec.phase === 'thinking') && (
          <div className={`px-2.5 py-1.5 ${glass.field}`}>
            <p className="flex items-center gap-1.5 text-[11px] text-white/65">
              {recording && <span className="w-1.5 h-1.5 rounded-full bg-accent-red animate-pulse" />}
              {t(rec.phase === 'thinking' ? 'conversation.recordTranscribing' : 'conversation.recordYouSaid')}
              <span className="flex-1" />
              {p.status === 'done' && !recording && (
                <span className={`font-semibold tabular-nums ${TEXT[tone(p.result.score)]}`}>{p.result.score}</span>
              )}
            </p>
            <p className="text-[13px] leading-relaxed">
              {said || (said === '' && !recording ? t('conversation.recordNothingHeard') : '…')}
            </p>
          </div>
        )}
        {rec.phase === 'denied' && <p className={glass.muted}>{t('widget.task.micDenied')}</p>}

        {showSample ? (
          <div className={`px-2.5 py-1.5 ${glass.field}`}>
            <p className="flex items-center gap-1 text-[11px] text-white/65">
              {t('conversation.sampleAnswer')}
              <span className="flex-1" />
              <button type="button" onClick={() => hear(turn.sample, VOICE.candidate)} className={glass.tool} aria-label={t('word.readAloud')}>
                <Icon icon="lucide:volume-2" width={13} />
              </button>
            </p>
            <p className="text-[13px] leading-relaxed whitespace-pre-line">{turn.sample}</p>
          </div>
        ) : (
          <button type="button" onClick={() => setShowSample(true)} className={`self-start ${glass.link}`}>
            {t('conversation.showSample')}
          </button>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        {rec.phase !== 'unsupported' && (
          <button
            type="button"
            onClick={recording ? rec.stop : rec.start}
            disabled={busy}
            className={`flex items-center gap-1.5 px-3 py-1.5 disabled:opacity-60 ${glass.pill} ${recording ? '!bg-accent-red/60 animate-pulse' : ''}`}
          >
            <Icon icon={busy ? 'lucide:loader-circle' : recording ? 'lucide:square' : 'lucide:mic'} width={14} className={busy ? 'animate-spin' : ''} />
            {t(recording ? 'conversation.recordStop' : rec.heard !== null ? 'conversation.recordAgain' : 'conversation.recordStart')}
          </button>
        )}
        {answered ? (
          <Icon icon="lucide:circle-check" width={16} className="text-accent-green" aria-label={t('conversation.statusPracticed')} />
        ) : (
          <button type="button" onClick={onAnswered} className={`px-3 py-1.5 ${glass.pill}`}>
            {t('conversation.iAnsweredIt')}
          </button>
        )}
        <span className="flex-1" />
        {nav}
      </div>
    </>
  );
}
