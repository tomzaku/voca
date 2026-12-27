import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { useIntl } from 'react-intl';
import { dialogues, type Dialogue } from '../../data/englishDialogues';
import { isPracticed, useSpeakingProgress, type QuestionProgress } from '../../hooks/useSpeakingProgress';
import { useScriptPlayer, type Mode, type ScriptLine, type Speaker } from '../../hooks/useScriptPlayer';
import { CONV_VOICE_A, CONV_VOICE_B } from '../../lib/tts';
import { useAnswerRecorder } from '../AnswerRecorder';
import { useHandsFree, useShadowing } from '../scriptPractice';
import { LINE_SILENCE } from '../../hooks/useVoiceRecorder';
import { TEXT, tone } from '../pronunciation/styles';
import { openInVoca } from './widgetBridge';
import { glass, noScrollbar } from './widgetStyles';
import { usePlanTick } from './usePlanTick';

const VOICE: Record<Speaker, string> = { a: CONV_VOICE_A, b: CONV_VOICE_B };

/** A dialogue not practised yet, at random — any dialogue once they all are. */
function pick(practiced: Record<string, QuestionProgress>, not?: string): Dialogue {
  const todo = dialogues.filter((d) => !isPracticed(practiced[d.id]) && d.id !== not);
  const pool = todo.length ? todo : dialogues.filter((d) => d.id !== not);
  return pool[Math.floor(Math.random() * pool.length)] ?? dialogues[0];
}

/**
 * Daily Dialogue in the card: one scripted exchange, listened to or
 * role-played, on the same player and progress as the Speak page. A finished
 * role-play marks the dialogue practised, as the page does; finishing any run —
 * listen or role-play — is today's dialogue session.
 */
export function WidgetDialogue() {
  const onDone = usePlanTick('dialogue');
  const progress = useSpeakingProgress((s) => s.questions);
  const [d, setD] = useState(() => pick(progress));
  // Keyed by dialogue: a new one stops the player and drops the run.
  return <DialogueCard key={d.id} d={d} onDone={onDone} onNext={() => setD(pick(progress, d.id))} />;
}

function DialogueCard({ d, onDone, onNext }: { d: Dialogue; onDone: () => void; onNext: () => void }) {
  const intl = useIntl();
  const t = (id: string, values?: Record<string, string | number>) => intl.formatMessage({ id }, values);
  const done = useSpeakingProgress((s) => isPracticed(s.questions[d.id]));
  const markPracticed = useSpeakingProgress((s) => s.markPracticed);
  const [mode, setMode] = useState<Mode>('listen');
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  // The page's own preferences: a learner who shadows there shadows here.
  const [shadow, setShadow] = useShadowing();
  const [handsFree] = useHandsFree();

  // Memoised: the player stops whenever its lines change identity.
  const lines = useMemo<ScriptLine[]>(() => d.lines.map((l) => ({ ...l, voice: VOICE[l.speaker] })), [d]);
  const finish = useCallback(() => {
    if (mode !== 'listen') markPracticed(d.id);
    onDone();
  }, [mode, d.id, markPracticed, onDone]);
  const player = useScriptPlayer(lines, mode === 'listen' ? null : mode, finish, shadow);
  const waiting = player.status === 'waiting';

  const reveal = (i: number) => setRevealed((prev) => new Set(prev).add(i));
  const continueTurn = () => { reveal(player.index); player.resume(); };
  const pickMode = (m: Mode) => { setMode(m); setRevealed(new Set()); };
  const start = () => { setRevealed(new Set()); void player.playFrom(0); };

  // The line being read stays in view in a card this short.
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    listRef.current?.querySelector(`[data-line="${player.index}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }, [player.index]);

  const name = (s: Speaker) => (s === 'b' && d.speakers.b === 'You' ? t('conversation.beYourself') : t('conversation.beRole', { role: d.speakers[s].toLowerCase() }));
  const modes: { id: Mode; label: string }[] = [
    { id: 'listen', label: t('conversation.listen') },
    { id: 'a', label: name('a') },
    { id: 'b', label: name('b') },
  ];

  return (
    <div className="h-full flex flex-col gap-2">
      <div className="flex items-start gap-1.5">
        <div className="flex-1 min-w-0">
          <button
            type="button"
            onClick={() => openInVoca('/speaking/dialogue')}
            title={t('widget.openWord')}
            className="block w-full text-left text-sm font-semibold leading-snug truncate hover:underline underline-offset-[3px] cursor-pointer"
          >
            {d.title}
          </button>
          <p className="flex items-center gap-1 text-[11px] text-white/65 truncate">
            {d.topic} · {t('conversation.lineCount', { count: d.lines.length })}
            {done && <><span>·</span><Icon icon="lucide:circle-check" width={11} className="text-accent-green" />{t('conversation.statusPracticed')}</>}
          </p>
        </div>
        <button type="button" onClick={onNext} className={`shrink-0 ${glass.tool}`} aria-label={t('conversation.nextDialogue')} title={t('conversation.nextDialogue')}>
          <Icon icon="lucide:shuffle" width={15} />
        </button>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={player.running ? player.stop : start}
          aria-label={t(player.running ? 'speaking.stop' : 'speaking.play')}
          title={t(player.running ? 'speaking.stop' : 'speaking.play')}
          className={`shrink-0 w-7 h-7 flex items-center justify-center ${glass.pill}`}
        >
          <Icon icon={player.status === 'loading' ? 'lucide:loader-circle' : player.running ? 'lucide:square' : 'lucide:play'} width={13} className={player.status === 'loading' ? 'animate-spin' : ''} />
        </button>
        {player.running && !waiting && (
          <button
            type="button"
            onClick={player.paused ? player.unpause : player.pause}
            aria-label={t(player.paused ? 'speaking.play' : 'speaking.pause')}
            title={t(player.paused ? 'speaking.play' : 'speaking.pause')}
            className={`shrink-0 ${glass.tool}`}
          >
            <Icon icon={player.paused ? 'lucide:play' : 'lucide:pause'} width={14} />
          </button>
        )}
        <div className="flex-1 min-w-0 flex gap-1 overflow-x-auto" style={noScrollbar}>
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={mode === m.id}
              onClick={() => pickMode(m.id)}
              className={`shrink-0 px-2 py-0.5 rounded-full text-[11px] cursor-pointer ${
                mode === m.id ? 'bg-white/20 text-white' : 'bg-white/[0.06] text-white/65 hover:text-white'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        {mode !== 'listen' && (
          <button
            type="button"
            onClick={() => setShadow(!shadow)}
            aria-pressed={shadow}
            aria-label={t('speaking.shadow')}
            title={t('speaking.shadowTitle')}
            className={`shrink-0 ${glass.tool} ${shadow ? 'bg-white/20 !text-white' : ''}`}
          >
            <Icon icon="lucide:repeat-2" width={14} />
          </button>
        )}
      </div>

      <div ref={listRef} className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-1">
        {lines.map((l, i) => {
          const mine = mode === l.speaker;
          const hidden = mine && !shadow && !revealed.has(i);
          const current = player.index === i && player.running;
          return (
            <button
              key={i}
              type="button"
              data-line={i}
              onClick={() => (waiting && player.index === i ? continueTurn() : hidden ? reveal(i) : void player.playLine(i))}
              title={hidden ? t('speaking.tapToReveal') : t('speaking.listenLine')}
              className={`max-w-[88%] px-2.5 py-1 rounded-[10px] text-left text-[13px] leading-snug cursor-pointer transition-colors ${
                l.speaker === 'b' ? 'self-end' : 'self-start'
              } ${current ? 'bg-white/25' : mine ? 'bg-white/[0.12] hover:bg-white/20' : 'bg-white/[0.06] hover:bg-white/[0.12]'}`}
            >
              <span className="block text-[10px] text-white/55">{d.speakers[l.speaker]}</span>
              {hidden ? <span className="text-white/45">{t('speaking.tapToReveal')}</span> : l.text}
            </button>
          );
        })}
      </div>

      {waiting && (
        <YourTurn
          key={player.index}
          line={lines[player.index].text}
          role={mode === 'listen' ? '' : d.speakers[mode].toLowerCase()}
          shadow={shadow}
          handsFree={handsFree}
          onHeard={() => reveal(player.index)}
          onContinue={continueTurn}
        />
      )}
    </div>
  );
}

/**
 * The learner's line: recorded as it starts (where the page would, with
 * Hands-free on), checked against the line itself, and — hands-free — moved
 * past by itself once heard and scored. Keyed by the turn, so each starts fresh.
 */
function YourTurn({ line, role, shadow, handsFree, onHeard, onContinue }: {
  line: string;
  role: string;
  shadow: boolean;
  handsFree: boolean;
  onHeard: () => void;
  onContinue: () => void;
}) {
  const intl = useIntl();
  const t = (id: string, values?: Record<string, string>) => intl.formatMessage({ id }, values);
  const rec = useAnswerRecorder(onHeard, line, { stopOnSilence: LINE_SILENCE, scripted: true });
  const recording = rec.phase === 'recording';
  const busy = rec.phase === 'requesting' || rec.phase === 'thinking';
  const said = recording ? rec.live : rec.heard;
  const p = rec.pronunciation;

  const started = useRef(false);
  useEffect(() => {
    if (!handsFree || rec.phase === 'unsupported' || started.current) return;
    started.current = true;
    rec.start();
    // Once per turn.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Long enough to glance at the score before the next line starts.
  const settled = rec.phase === 'idle' && !!rec.heard && p.status !== 'working';
  const continueRef = useRef(onContinue);
  useEffect(() => { continueRef.current = onContinue; });
  useEffect(() => {
    if (!settled || !handsFree) return;
    const id = setTimeout(() => continueRef.current(), 1500);
    return () => clearTimeout(id);
  }, [settled, handsFree]);

  return (
    <div className={`px-2.5 py-1.5 space-y-1 ${glass.field}`}>
      <p className="flex items-center gap-1.5 text-[11px] text-white/65">
        {recording && <span className="w-1.5 h-1.5 rounded-full bg-accent-red animate-pulse" />}
        <span className="font-semibold text-white">{t('conversation.yourTurn')}</span>
        <span className="flex-1" />
        {p.status === 'done' && !recording && (
          <span className={`font-semibold tabular-nums ${TEXT[tone(p.result.score)]}`}>{p.result.score}</span>
        )}
      </p>
      {said === null && rec.phase !== 'thinking' && (
        <p className="text-[11px] leading-snug text-white/65">{shadow ? t('speaking.shadowHint') : t('conversation.sayLineHint', { role })}</p>
      )}
      {said !== null && (
        <p className="text-[12px] leading-snug text-white/80">
          {said || (!recording ? t('conversation.recordNothingHeard') : '…')}
        </p>
      )}
      {rec.phase === 'thinking' && <p className="text-[11px] text-white/65">{t('conversation.recordTranscribing')}</p>}
      {rec.phase === 'denied' && <p className="text-[11px] text-white/65">{t('widget.dialogue.micDenied')}</p>}
      <div className="flex items-center gap-1.5">
        {rec.phase !== 'unsupported' && (
          <button
            type="button"
            onClick={recording ? rec.stop : rec.start}
            disabled={busy}
            className={`flex items-center gap-1.5 px-2.5 py-1 disabled:opacity-60 ${glass.pill} ${recording ? '!bg-accent-red/60 animate-pulse' : ''}`}
          >
            <Icon icon={busy ? 'lucide:loader-circle' : recording ? 'lucide:square' : 'lucide:mic'} width={13} className={busy ? 'animate-spin' : ''} />
            {t(recording ? 'conversation.recordStop' : rec.heard !== null ? 'conversation.recordAgain' : 'speaking.videoSay')}
          </button>
        )}
        <span className="flex-1" />
        <button
          type="button"
          onClick={() => { if (recording) rec.stop(); onContinue(); }}
          className={`flex items-center gap-1 px-2.5 py-1 ${glass.pill}`}
        >
          {t('speaking.shadowContinue')} <Icon icon="lucide:arrow-right" width={13} />
        </button>
      </div>
    </div>
  );
}
