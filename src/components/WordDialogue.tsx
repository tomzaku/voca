import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { callAiAction } from '../lib/aiProviders';
import { CONV_VOICE_A, CONV_VOICE_B, speakText, stopSpeaking } from '../lib/tts';
import { useScriptPlayer, type ScriptLine, type Speaker } from '../hooks/useScriptPlayer';
import { turnRows, useHandsFree, useShadowing, useTurnLog, YourTurnBar } from './scriptPractice';
import { SentenceScorePanel } from './pronunciation/SentenceScore';
import { TEXT, tone } from './pronunciation/styles';
import { Highlight, TypingIndicator } from './WordChatParts';
import type { VocabularyWord } from '../types';

const VOICE: Record<Speaker, string> = { a: CONV_VOICE_A, b: CONV_VOICE_B };

function parse(raw: string): ScriptLine[] {
  return raw.split('\n').flatMap((line) => {
    const m = line.trim().match(/^([AB]):\s*(.+)$/);
    if (!m) return [];
    const speaker: Speaker = m[1] === 'A' ? 'a' : 'b';
    return [{ speaker, text: m[2], voice: VOICE[speaker] }];
  });
}

/**
 * The word in a short conversation: read it, hear it, then say it. Speaking is
 * the Speak page's role-play cut down to fit a panel — the same player,
 * recorder, scoring and remembered preferences (hear each line first,
 * hands-free) — with the scores shown on the lines themselves instead of in a
 * summary of their own. The learner's lines are never hidden here, as they can
 * be there: this is for getting the word into the mouth, not for recall.
 */
export function WordDialogue({ wordData, active, onTry }: {
  wordData: VocabularyWord;
  /** On screen. Leaving it ends whatever is playing or recording. */
  active: boolean;
  /** On to the next step: writing with the word. */
  onTry: () => void;
}) {
  const intl = useIntl();
  const [lines, setLines] = useState<ScriptLine[] | null>(null);
  const [failed, setFailed] = useState(false);
  // Each ask bumps `n`; `fresh` asks the server for a new conversation in
  // place of the one everyone shares (see ai-word-dialogues).
  const [ask, setAsk] = useState<{ n: number; fresh: boolean } | null>({ n: 0, fresh: false });
  const word = wordData.word;

  useEffect(() => {
    if (!ask) return;
    const { fresh } = ask;
    setAsk(null); // eslint-disable-line react-hooks/set-state-in-effect
    callAiAction('word_dialogues', fresh ? { word, fresh } : { word })
      .then((raw) => {
        const parsed = parse(raw);
        if (parsed.length) setLines(parsed); else setFailed(true);
      })
      .catch(() => setFailed(true));
  }, [ask, word]);

  const renew = () => { setLines(null); setFailed(false); setAsk((a) => ({ n: (a?.n ?? 0) + 1, fresh: true })); };

  if (lines) return <Practice lines={lines} word={word} active={active} onTry={onTry} onNew={renew} />;
  return (
    <div className="flex-1 px-4 py-4">
      {failed ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-sm text-text-secondary">{intl.formatMessage({ id: 'quiz.wordTest.examplesFailed' })}</p>
          <button
            onClick={() => { setFailed(false); setAsk({ n: 0, fresh: false }); }}
            className="btn-3d px-4 py-2.5 bg-bg-tertiary text-text-primary text-sm"
          >
            <FormattedMessage id="flashcard.tryAgain" />
          </button>
        </div>
      ) : <TypingIndicator />}
    </div>
  );
}

function Practice({ lines, word, active, onTry, onNew }: {
  lines: ScriptLine[]; word: string; active: boolean; onTry: () => void;
  /** Swap the shared conversation for a newly written one. */
  onNew: () => void;
}) {
  const intl = useIntl();
  // The prompt gives A every line that uses the word, so that's the part to take.
  const [me, setMe] = useState<Speaker>('a');
  // A run is asked for here and started by the effect below: the player stops
  // itself when the part changes, so it can only start once that has settled.
  const [run, setRun] = useState<{ speaking: boolean; n: number }>({ speaking: false, n: 0 });
  const [openLine, setOpenLine] = useState<number | null>(null);
  const [shadow, setShadow] = useShadowing();
  const [handsFree] = useHandsFree();

  const log = useTurnLog();
  const { fresh, record, finish: endRun } = log;
  const finish = useCallback(() => { if (run.speaking) endRun(); }, [run.speaking, endRun]);
  const player = useScriptPlayer(lines, run.speaking ? me : null, finish, shadow);
  const { playFrom, stop, running, index } = player;
  const waiting = player.status === 'waiting';
  const speaking = running && run.speaking;

  const started = useRef(0);
  useEffect(() => {
    if (run.n === started.current) return;
    started.current = run.n;
    void playFrom(0);
  }, [run, playFrom]);
  useEffect(() => { if (!active) stop(); }, [active, stop]);

  const start = (speak: boolean) => {
    if (speak) { fresh(); setOpenLine(null); }
    setRun((r) => ({ speaking: speak, n: r.n + 1 }));
  };
  const swap = () => { fresh(); setOpenLine(null); setMe(me === 'a' ? 'b' : 'a'); };

  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (index < 0) return;
    // The turn bar opens under the list and shrinks it, hence `waiting` too.
    listRef.current?.querySelector(`[data-line="${index}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [index, waiting]);

  const { rows, avg } = useMemo(() => turnRows(lines, log.results, true), [lines, log.results]);
  const scoreOf = new Map(rows.map((r) => [r.i, r]));
  const done = log.finished && !running;

  return (
    <>
      <div ref={listRef} className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-4 flex flex-col gap-2.5">
        {lines.map((line, i) => {
          const mine = line.speaker === me;
          const current = running && index === i;
          const row = scoreOf.get(i);
          const open = openLine === i;
          return (
            <div key={i} data-line={i} className={`max-w-[88%] flex flex-col gap-1 ${mine ? 'self-end items-end' : 'self-start items-start'}`}>
              <div className={`flex items-center gap-2 ${mine ? 'flex-row-reverse' : ''}`}>
                <button
                  // Playing one line ends a run, so not in the middle of speaking.
                  onClick={() => { if (!speaking) void player.playLine(i); }}
                  title={intl.formatMessage({ id: 'speaking.listenLine' })}
                  className={`px-3.5 py-2 rounded-2xl text-left text-[15px] leading-relaxed text-text-primary transition-shadow ${
                    mine ? 'bg-accent-purple/15 rounded-tr-sm' : 'bg-bg-tertiary rounded-tl-sm'
                  } ${current ? 'ring-2 ring-accent-purple' : ''}`}
                >
                  <Highlight text={line.text} word={word} />
                </button>
                {row && row.value !== null && (
                  <button
                    onClick={() => setOpenLine(open ? null : i)}
                    disabled={!row.r.detail}
                    aria-expanded={open}
                    aria-label={intl.formatMessage({ id: 'quiz.wordTest.lineScore' }, { score: row.value })}
                    className={`min-w-9 h-9 px-1.5 rounded-xl bg-bg-tertiary text-sm font-extrabold tabular-nums shrink-0 ${TEXT[tone(row.value)]}`}
                  >
                    {row.value}
                  </button>
                )}
              </div>
              {open && row?.r.detail && (
                <SentenceScorePanel
                  state={{ status: 'done', result: row.r.detail }}
                  onHearWord={(w) => { stopSpeaking(); void speakText(w); }}
                  className="w-full rounded-2xl border border-border p-3"
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="px-4 pt-3 pb-5 border-t border-border">
        {speaking && waiting ? (
          <YourTurnBar
            compact
            key={index}
            title={intl.formatMessage({ id: 'conversation.yourTurn' })}
            hint={intl.formatMessage({ id: shadow ? 'speaking.shadowHint' : 'quiz.wordTest.sayLine' })}
            say={lines[index].text}
            scripted
            handsFree={handsFree}
            continueLabel={intl.formatMessage({ id: 'speaking.shadowContinue' })}
            onResult={(r) => record(index, r)}
            onContinue={player.resume}
          />
        ) : running ? (
          <div className="flex items-center gap-3">
            <span className="flex-1 flex items-center gap-2 text-sm font-bold text-text-secondary">
              <Icon icon={player.status === 'loading' ? 'lucide:loader-circle' : 'lucide:audio-lines'} className={`text-lg text-accent-purple ${player.status === 'loading' ? 'animate-spin' : ''}`} />
              <FormattedMessage id="speaking.videoLineOf" values={{ n: index + 1, total: lines.length }} />
            </span>
            <button onClick={stop} className="btn-3d px-5 py-3 flex items-center gap-2 bg-bg-tertiary text-text-primary text-sm">
              <Icon icon="lucide:square" /> <FormattedMessage id="speaking.stop" />
            </button>
          </div>
        ) : (
          <>
            {done && (
              <p className="mb-3 text-sm font-bold text-text-primary">
                {avg === null
                  ? <FormattedMessage id="quiz.wordTest.spoken" />
                  : <FormattedMessage id="quiz.wordTest.spokenScore" values={{ score: <span className={`text-lg font-extrabold ${TEXT[tone(avg)]}`}>{avg}</span> }} />}
              </p>
            )}
            <div className="flex gap-3">
              <button
                onClick={() => start(done)}
                className="btn-3d flex-1 min-w-0 flex items-center justify-center gap-2 px-2 py-3 bg-bg-tertiary text-text-primary text-sm"
              >
                <Icon icon={done ? 'lucide:rotate-ccw' : 'lucide:volume-2'} className="text-lg shrink-0" />
                <FormattedMessage id={done ? 'speaking.summaryAgain' : 'conversation.listen'} />
              </button>
              <button
                onClick={() => (done ? onTry() : start(true))}
                className="btn-3d flex-[1.4] min-w-0 flex items-center justify-center gap-2 px-2 py-3 bg-accent-purple text-bg-primary text-sm"
              >
                <Icon icon={done ? 'lucide:pencil-line' : 'lucide:mic'} className="text-lg shrink-0" />
                <FormattedMessage id={done ? 'quiz.wordTest.nowWrite' : 'quiz.wordTest.speak'} />
              </button>
            </div>
            <div className="mt-3 -mb-2 flex items-center justify-between gap-2">
              <button
                onClick={() => setShadow(!shadow)}
                role="switch"
                aria-checked={shadow}
                title={intl.formatMessage({ id: 'speaking.shadowTitle' })}
                className={`h-10 flex items-center gap-1.5 text-xs font-bold ${shadow ? 'text-accent-purple' : 'text-text-muted'}`}
              >
                <Icon icon={shadow ? 'lucide:square-check' : 'lucide:square'} className="text-base" />
                <FormattedMessage id="quiz.wordTest.hearFirst" />
              </button>
              <div className="flex items-center gap-4">
                <button
                  onClick={() => { stop(); onNew(); }}
                  title={intl.formatMessage({ id: 'quiz.wordTest.newConversationTitle' })}
                  className="h-10 flex items-center gap-1.5 text-xs font-bold text-text-secondary hover:text-text-primary"
                >
                  <Icon icon="lucide:refresh-cw" className="text-base" />
                  <FormattedMessage id="quiz.wordTest.newConversation" />
                </button>
                <button onClick={swap} className="h-10 flex items-center gap-1.5 text-xs font-bold text-text-secondary hover:text-text-primary">
                  <Icon icon="lucide:arrow-left-right" className="text-base" />
                  <FormattedMessage id="quiz.wordTest.swap" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
