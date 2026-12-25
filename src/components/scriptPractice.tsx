import { useCallback, useEffect, useRef, useState } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { speakText, stopSpeaking } from '../lib/tts';
import { AnswerPanel, Playback, RecordButton, useAnswerRecorder, type AnswerRecording } from './AnswerRecorder';
import { SentenceScorePanel } from './pronunciation/SentenceScore';
import type { SilenceStop } from '../hooks/useVoiceRecorder';
import { gradeDictation } from '../lib/listeningRules';
import { TEXT, tone } from './pronunciation/styles';
import { ToggleSwitch } from './ToggleSwitch';
import type { SentenceScore } from '../lib/phonemeScore';

// Shared pieces for practising a two-person script — Daily Dialogue and IELTS
// Speaking. A script is read like a chat; it can be listened to with two
// voices, or role-played: the learner takes one side, those lines are hidden,
// and playback stops on each one so they say it first.

import type { Speaker, Mode, ScriptLine, ScriptPlayer } from '../hooks/useScriptPlayer';
export type Tone = 'green' | 'cyan' | 'orange';

// Spelled out in full — Tailwind only keeps classes it finds as whole strings.
const TONE: Record<Tone, { avatar: string; name: string; bubble: string; ring: string }> = {
  green: { avatar: 'bg-accent-green/15 text-accent-green', name: 'text-accent-green', bubble: 'bg-bg-card border-border', ring: 'ring-accent-green/60' },
  orange: { avatar: 'bg-accent-orange/15 text-accent-orange', name: 'text-accent-orange', bubble: 'bg-bg-card border-border', ring: 'ring-accent-orange/60' },
  cyan: { avatar: 'bg-accent-cyan/15 text-accent-cyan', name: 'text-accent-cyan', bubble: 'bg-accent-cyan/[0.07] border-accent-cyan/20', ring: 'ring-accent-cyan/60' },
};

/* ─── Mode switch + play button (sticky) ─────────────────────── */

/** One practice option in the bar's menu: what it's called, what it does, a switch. */
function OptionRow({ label, hint, checked, onChange }: {
  label: string; hint?: string; checked: boolean; onChange: (on: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-bg-tertiary transition-colors cursor-pointer"
    >
      <span className="flex-1 min-w-0">
        <span className="block text-sm font-bold text-text-primary">{label}</span>
        {hint && <span className="block text-[11px] text-text-muted leading-snug">{hint}</span>}
      </span>
      <ToggleSwitch checked={checked} />
    </button>
  );
}

/**
 * Everything you do to a script, docked at the foot of it: your turn (when it
 * is one) above the cast and Play. Sticky rather than fixed, so it keeps the
 * script's own column — beside a list, or the takes drawer — and comes to rest
 * under the last thing on the page instead of covering it.
 */
export function PracticeDock({ children }: { children: React.ReactNode }) {
  return (
    <div className="sticky bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-[5] mt-4 space-y-2">
      {children}
    </div>
  );
}

/**
 * The cast and the Play button — the same question the world's role-play
 * asks: who plays whom. Voca's part on the left, yours on the right (tap it to
 * take the other), and "Listen only" as its own switch, since listening isn't
 * a part. The part you'd take is remembered while you only listen, so the
 * switch gives it back.
 *
 * Shadow, Show lines and Hands-free are preferences set once and remembered
 * across scripts, so they sit behind one button; in the menu each has room for
 * the sentence saying what it does. How far through a run you are is the line
 * along the bar's top edge.
 *
 * It lays itself out by its own width, not the window's: beside a list or the
 * takes it can be narrow on a wide screen.
 */
export function PlayerBar({ names, roles, mode, onMode, player, total, shadow, onShadow, showLines, onShowLines, handsFree, onHandsFree, onStart, onMock, practiced, onPracticed }: {
  /** What each side is called — "Barista", "Customer". */
  names: Record<Speaker, string>;
  /** The sides a learner can take: both in a dialogue, only the candidate in an exam. */
  roles: Speaker[];
  mode: Mode;
  onMode: (m: Mode) => void;
  player: ScriptPlayer;
  total: number;
  /** Shadowing — offered only while role-playing. */
  shadow?: boolean;
  onShadow?: (on: boolean) => void;
  /** Read your lines off the script without shadowing — offered while Shadow is off (it shows them anyway). */
  showLines?: boolean;
  onShowLines?: (on: boolean) => void;
  /** No Continue to press — each turn moves on once it's been heard. */
  handsFree?: boolean;
  onHandsFree?: (on: boolean) => void;
  /** A run from the top is starting. */
  onStart?: () => void;
  /**
   * An exam script can also be sat as a mock test. There's only one part to
   * take in one, so in place of the cast the bar asks how to practise —
   * listen, role-play or mock test — and Start does whichever is picked.
   */
  onMock?: () => void;
  /** Ticked off by hand: rarely needed, since finishing a run does it, so it's in the menu. */
  practiced?: boolean;
  onPracticed?: (on: boolean) => void;
}) {
  const intl = useIntl();
  const starting = player.status === 'loading' && player.index === 0;
  const stepping = player.running && player.index >= 0;

  const listening = mode === 'listen';
  // The part you'd take — kept while you're only listening.
  const [side, setSide] = useState<Speaker>(mode === 'listen' ? roles[0] : mode);
  const other: Speaker = side === 'a' ? 'b' : 'a';
  const canSwap = roles.includes(other);
  const take = (s: Speaker) => { setSide(s); onMode(s); };

  const [mockPicked, setMockPicked] = useState(false);
  const way = listening ? 'listen' : mockPicked && !player.running ? 'mock' : 'play';
  const ways = [
    { id: 'listen', icon: 'lucide:headphones', labelId: 'speaking.wayListen' },
    { id: 'play', icon: 'lucide:messages-square', labelId: 'speaking.wayRolePlay' },
    { id: 'mock', icon: 'lucide:award', labelId: 'speaking.mockTitle' },
  ] as const;
  const pickWay = (w: 'listen' | 'play' | 'mock') => {
    if (w === way) return;
    setMockPicked(w === 'mock');
    if (w === 'mock') player.stop();
    const m = w === 'listen' ? 'listen' : side;
    if (m !== mode) onMode(m);
  };

  // These only shape a role-play — there's nothing to set for the others.
  const rolePlayOptions = way === 'play' && !!(onShadow || onShowLines || onHandsFree);
  const hasOptions = rolePlayOptions || !!onPracticed;
  const [menu, setMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!menu) return;
    const away = (e: PointerEvent) => { if (!menuRef.current?.contains(e.target as Node)) setMenu(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false); };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', esc);
    };
  }, [menu]);

  const partLabel = 'block text-[10px] font-bold uppercase tracking-wider truncate';
  const partName = 'block text-sm font-extrabold truncate';
  const yourPart = (
    <>
      <span className="flex-1 min-w-0">
        <span className={`${partLabel} ${listening ? 'text-text-muted' : 'text-accent-cyan'}`}><FormattedMessage id="speaking.castYou" /></span>
        <span className={`${partName} text-text-primary`}>{names[side]}</span>
      </span>
      {!listening && canSwap && (
        <span className="shrink-0 flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-bold text-accent-cyan bg-bg-card group-hover:bg-accent-cyan/15">
          <Icon icon="lucide:arrow-left-right" width={12} /> <FormattedMessage id="speaking.castSwitch" />
        </span>
      )}
    </>
  );
  const yourPartClass = `group flex-1 min-w-0 flex items-center gap-2 px-3 py-1.5 rounded-xl border-2 text-left transition-colors ${
    listening ? 'border-dashed border-border opacity-60 hover:opacity-100' : 'border-accent-cyan/60 bg-accent-cyan/10'
  }`;

  return (
    <div className="@container">
    <div className="relative p-2 rounded-2xl border border-border bg-bg-card/95 backdrop-blur shadow-lg flex flex-wrap items-center gap-2">
      {stepping && (
        <div
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={player.index + 1}
          title={`${player.index + 1}/${total}`}
          className="absolute left-4 right-4 top-0 h-0.5 rounded-full bg-bg-tertiary overflow-hidden"
        >
          <div className="h-full rounded-full bg-accent-cyan transition-[width] duration-300" style={{ width: `${((player.index + 1) / total) * 100}%` }} />
        </div>
      )}

      {onMock ? (
        <div role="group" aria-label={intl.formatMessage({ id: 'speaking.wayToPractise' })} className="basis-full @2xl:basis-0 @2xl:flex-1 min-w-0 flex gap-1 p-1 rounded-xl bg-bg-tertiary">
          {ways.map((w) => (
            <button
              key={w.id}
              type="button"
              aria-pressed={way === w.id}
              onClick={() => pickWay(w.id)}
              className={`flex-1 min-w-0 flex items-center justify-center gap-1.5 px-2 py-2 rounded-lg text-[13px] font-bold transition-colors cursor-pointer ${
                way === w.id ? 'bg-bg-card text-accent-cyan shadow-sm' : 'text-text-muted hover:text-text-primary'
              }`}
            >
              <Icon icon={w.icon} width={15} className="shrink-0" /> <span className="truncate"><FormattedMessage id={w.labelId} /></span>
            </button>
          ))}
        </div>
      ) : (
        // The cast: who Voca plays and who you play.
        <div className="basis-full @2xl:basis-0 @2xl:flex-1 min-w-0 flex items-stretch gap-2">
          <div className="flex-1 min-w-0 px-3 py-1.5 rounded-xl bg-bg-tertiary">
            <span className={`${partLabel} text-text-muted`}><FormattedMessage id="speaking.castApp" /></span>
            <span className={`${partName} text-text-secondary`}>{listening ? `${names.a} · ${names.b}` : names[other]}</span>
          </div>
          {/* Your part is the one that changes, so the way to change it is on
              your card. While only listening, tapping it takes the part. */}
          {listening || canSwap ? (
            <button
              type="button"
              onClick={() => take(listening ? side : other)}
              title={listening ? undefined : intl.formatMessage({ id: 'speaking.castSwitch' })}
              className={`${yourPartClass} cursor-pointer`}
            >
              {yourPart}
            </button>
          ) : (
            <div className={yourPartClass}>{yourPart}</div>
          )}
        </div>
      )}

      <div className="basis-full @2xl:basis-auto flex items-center gap-2">
        {!onMock && (
          <button
            type="button"
            role="switch"
            aria-checked={listening}
            onClick={() => onMode(listening ? side : 'listen')}
            className="flex items-center gap-2 pl-1 pr-2 text-xs font-bold text-text-secondary whitespace-nowrap cursor-pointer"
          >
            <ToggleSwitch checked={listening} />
            <FormattedMessage id="speaking.listenOnly" />
          </button>
        )}
        <span className="flex-1" />
        {hasOptions && (
          // Not positioned, so the menu lines up with the bar: beside the button it ran off a phone's left edge.
          <div ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenu((v) => !v)}
              aria-haspopup="true"
              aria-expanded={menu}
              aria-label={intl.formatMessage({ id: 'speaking.options' })}
              title={intl.formatMessage({ id: 'speaking.options' })}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                menu ? 'bg-bg-tertiary text-text-primary' : 'text-text-muted hover:text-text-primary hover:bg-bg-tertiary'
              }`}
            >
              <Icon icon="lucide:sliders-horizontal" width={16} />
            </button>
            {menu && (
              <div className="absolute right-0 bottom-full mb-2 w-72 max-w-[calc(100vw-2rem)] p-1.5 rounded-xl border border-border bg-bg-card shadow-xl animate-fade-in">
                {rolePlayOptions && onShadow && (
                  <OptionRow
                    label={intl.formatMessage({ id: 'speaking.shadow' })}
                    hint={intl.formatMessage({ id: 'speaking.shadowTitle' })}
                    checked={!!shadow}
                    onChange={onShadow}
                  />
                )}
                {rolePlayOptions && !shadow && onShowLines && (
                  <OptionRow
                    label={intl.formatMessage({ id: 'speaking.showLines' })}
                    hint={intl.formatMessage({ id: 'speaking.showLinesTitle' })}
                    checked={!!showLines}
                    onChange={onShowLines}
                  />
                )}
                {rolePlayOptions && onHandsFree && (
                  <OptionRow
                    label={intl.formatMessage({ id: 'speaking.handsFree' })}
                    hint={intl.formatMessage({ id: 'speaking.handsFreeTitle' })}
                    checked={!!handsFree}
                    onChange={onHandsFree}
                  />
                )}
                {onPracticed && (
                  <OptionRow
                    label={intl.formatMessage({ id: 'speaking.practiced' })}
                    checked={!!practiced}
                    onChange={onPracticed}
                  />
                )}
              </div>
            )}
          </div>
        )}
        <button
          onClick={() => { if (player.running) player.stop(); else if (way === 'mock') onMock?.(); else { onStart?.(); void player.playFrom(0); } }}
          className={`flex items-center gap-1.5 h-10 px-4 rounded-full text-sm font-bold whitespace-nowrap transition-colors cursor-pointer ${
            player.running ? 'bg-bg-tertiary text-text-primary hover:bg-bg-hover' : 'bg-accent-cyan text-bg-primary hover:opacity-90'
          }`}
        >
          <Icon
            icon={starting ? 'lucide:loader-circle' : player.running ? 'lucide:square' : 'lucide:play'}
            width={15}
            className={starting ? 'animate-spin' : ''}
          />
          {intl.formatMessage({ id: player.running ? 'speaking.stop' : listening ? 'speaking.playAll' : way === 'mock' ? 'speaking.startMock' : 'speaking.startRolePlay' })}
        </button>
      </div>
    </div>
    </div>
  );
}

/* ─── The transcript ─────────────────────────────────────────── */
export function Transcript({ lines, names, tones, mode, player, revealed, onReveal, renderText, showAll = false }: {
  lines: ScriptLine[];
  names: Record<Speaker, string>;
  tones: Record<Speaker, Tone>;
  mode: Mode;
  player: ScriptPlayer;
  revealed: Set<number>;
  onReveal: (i: number) => void;
  /** Custom body for a line (e.g. a cue card); `null` keeps the plain text. */
  renderText?: (line: ScriptLine, i: number) => React.ReactNode | null;
  /** Shadowing — the learner's lines are shown, not hidden. */
  showAll?: boolean;
}) {
  const intl = useIntl();
  // Keep the line being spoken (or waited on) in view.
  useEffect(() => {
    if (player.index < 0) return;
    document.getElementById(`script-line-${player.index}`)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [player.index]);

  return (
    <div className="mt-4 space-y-3 rounded-xl border border-border bg-bg-tertiary/30 px-3 py-4 sm:px-5">
      {lines.map((line, i) => {
        const tone = TONE[tones[line.speaker]];
        const name = names[line.speaker];
        const mine = mode === line.speaker;
        const hidden = mine && !showAll && !revealed.has(i);
        const waiting = player.status === 'waiting' && player.index === i;
        const active = player.index === i && (player.status === 'playing' || player.status === 'loading');
        const right = line.speaker === 'b';
        const custom = renderText?.(line, i) ?? null;

        return (
          <div key={i} id={`script-line-${i}`} className={`flex items-end gap-2 scroll-mt-40 ${right ? 'flex-row-reverse' : ''}`}>
            <span className={`w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${tone.avatar}`} aria-hidden>
              {mine ? <Icon icon="lucide:user-round" width={15} /> : name.charAt(0).toUpperCase()}
            </span>
            <div className={`max-w-[85%] sm:max-w-[78%] flex flex-col ${right ? 'items-end' : 'items-start'}`}>
              <span className={`text-[10px] font-semibold mb-1 px-1 ${tone.name}`}>
                {mine ? intl.formatMessage({ id: 'speaking.nameYou' }, { name }) : name}
              </span>
              {hidden ? (
                <button
                  onClick={() => onReveal(i)}
                  className={`group rounded-2xl border border-dashed px-3.5 py-2.5 text-left transition-all cursor-pointer ${
                    right ? 'rounded-br-md' : 'rounded-bl-md'
                  } ${waiting ? 'border-accent-yellow/60 bg-accent-yellow/10 ring-2 ring-accent-yellow/40' : 'border-border bg-bg-tertiary/60 hover:border-text-muted'}`}
                >
                  {/* Only the first stretch is blurred — a long answer would be a wall of blur. */}
                  <span className="text-sm text-text-secondary blur-[5px] select-none line-clamp-3" aria-hidden>{line.text}</span>
                  <span className={`flex items-center gap-1.5 mt-1.5 text-[11px] font-semibold ${waiting ? 'text-accent-yellow' : 'text-text-muted group-hover:text-text-secondary'}`}>
                    <Icon icon={waiting ? 'lucide:mic' : 'lucide:eye'} width={12} />
                    {intl.formatMessage({ id: waiting ? 'speaking.yourTurnReveal' : 'speaking.tapToReveal' })}
                  </span>
                </button>
              ) : (
                <button
                  onClick={() => player.playLine(i)}
                  title={intl.formatMessage({ id: 'speaking.listenLine' })}
                  className={`rounded-2xl border px-3.5 py-2.5 text-left text-sm leading-relaxed text-text-primary whitespace-pre-line transition-all cursor-pointer hover:brightness-[1.03] ${tone.bubble} ${
                    right ? 'rounded-br-md' : 'rounded-bl-md'
                  } ${active ? `ring-2 ${tone.ring} shadow-sm` : waiting ? 'ring-2 ring-accent-yellow/50' : ''}`}
                >
                  {custom ?? line.text}
                  {active && (
                    <Icon icon="lucide:audio-lines" width={13} className={`inline-block ml-1.5 -mb-0.5 animate-pulse ${tone.name}`} />
                  )}
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ─── "Your turn" bar while role-play waits ──────────────────── */

/** A dialogue line: a breath between phrases mustn't end it. */
export const LINE_SILENCE: SilenceStop = { quietMs: 1800, noVoiceMs: 8000 };
/** A free answer has thinking pauses a scripted line doesn't — wait longer before taking quiet as done. */
export const ANSWER_SILENCE: SilenceStop = { quietMs: 3500, noVoiceMs: 12000 };

/**
 * Hands each finished try to `onResult`, and the turn on to `onContinue`:
 * by itself with `auto`, or from `leave` (the Continue button). With `keep`,
 * leaving mid-recording waits for the words first — the turn's recorder goes
 * when the script moves on, so an answer cut off there would be lost. A second
 * press doesn't wait for the sound score.
 */
export function useTakeHandoff(rec: AnswerRecording, { onResult, onContinue, auto = false, keep = false }: {
  onResult?: (r: TurnResult) => void;
  onContinue?: () => void;
  auto?: boolean;
  keep?: boolean;
}) {
  const [leaving, setLeaving] = useState(false);
  // Settled: transcribed, and scored where the device scores.
  const settled = rec.phase === 'idle' && rec.heard !== null && rec.pronunciation.status !== 'working';
  const pending = rec.phase === 'recording' || rec.phase === 'thinking' || (rec.heard !== null && !settled);
  const report = () => {
    const p = rec.pronunciation;
    onResult?.({
      heard: rec.heard ?? '',
      score: p.status === 'done' ? p.result.score : null,
      detail: p.status === 'done' ? p.result : null,
      audio: rec.audio,
      seconds: rec.seconds,
    });
  };
  const live = useRef({ report, onContinue, leaving });
  useEffect(() => { live.current = { report, onContinue, leaving }; });

  useEffect(() => {
    if (!settled) return;
    live.current.report();
    if (live.current.leaving) { live.current.onContinue?.(); return; }
    if (!auto) return;
    // Long enough to glance at the score before the next line starts.
    const t = setTimeout(() => live.current.onContinue?.(), 1500);
    return () => clearTimeout(t);
  }, [settled, auto]);
  // Leaving with nothing to wait for after all: the recording came back empty.
  useEffect(() => { if (leaving && !pending && !settled) live.current.onContinue?.(); }, [leaving, pending, settled]);

  const leave = () => {
    if (keep && pending) {
      if (!leaving) {
        setLeaving(true);
        if (rec.phase === 'recording') rec.stop();
        return;
      }
      // Still being written down: that's the part worth waiting for.
      if (rec.heard === null) return;
      report();
    } else if (rec.phase === 'recording') rec.stop();
    onContinue?.();
  };
  return { settled, leaving, leave };
}

const AUTO_KEY = 'voca.autoRecordTurn';
const readFlag = (key: string, fallback: boolean) => {
  try { const v = localStorage.getItem(key); return v === null ? fallback : v === '1'; } catch { return fallback; }
};
const writeFlag = (key: string, on: boolean) => { try { localStorage.setItem(key, on ? '1' : '0'); } catch { /* private mode */ } };

/** A practice preference remembered across scripts — a learner who shadows keeps shadowing. */
function useStoredFlag(key: string, fallback: boolean) {
  const [on, setOn] = useState(() => readFlag(key, fallback));
  const set = (v: boolean) => { setOn(v); writeFlag(key, v); };
  return [on, set] as const;
}
// On unless turned off: hear the line, say it, move on, read the scores after.
export const useShadowing = () => useStoredFlag('voca.shadowScript', true);
export const useShowLines = () => useStoredFlag('voca.showScriptLines', false);
export const useHandsFree = () => useStoredFlag('voca.handsFreeScript', true);

/**
 * With `say`, the bar records the turn: the mic opens by itself as the turn
 * starts (unless Auto-record is off), stops once you've gone quiet, and shows
 * what was heard and — where the device can score — how each word sounded,
 * against the line itself when you said it, or your own words when you didn't
 * (see useAnswerRecorder). Mount it keyed by the turn, so each one starts fresh.
 */
export function YourTurnBar({ title, hint, onContinue, children, say, onAnswered, silence = LINE_SILENCE, continueLabel, handsFree = false, onResult, scripted = false, resultInDrawer = false, compact = false, keepTake = false, hold = false }: {
  title: string;
  hint: React.ReactNode;
  onContinue: () => void;
  /** Extra content beside the hint — a speaking timer. */
  children?: React.ReactNode;
  /** The line the learner should say; records and checks the turn. */
  say?: string;
  /** Something was heard — e.g. reveal the line to compare. */
  onAnswered?: () => void;
  silence?: SilenceStop;
  /** The line is already on screen (shadowing) — nothing left to reveal. */
  continueLabel?: string;
  /** Records whatever Auto-record says, and moves on by itself once the turn is heard and scored. */
  handsFree?: boolean;
  /** Each finished try — the newest one is the turn's result. */
  onResult?: (r: TurnResult) => void;
  /** `say` is the very line to repeat (a dialogue, shadowing), not a model answer. */
  scripted?: boolean;
  /** The takes drawer is up (desktop): a finished take shows there, not here too. */
  resultInDrawer?: boolean;
  /** Inside a small panel: no card of its own, just what was heard and two
   *  big buttons. Where the scores go is the caller's (`onResult`). */
  compact?: boolean;
  /** Continue finishes the take first instead of dropping it — for answers that get marked. */
  keepTake?: boolean;
  /** Not time to speak yet (a cue card's minute to prepare): the mic waits to open by itself. */
  hold?: boolean;
}) {
  const intl = useIntl();
  const rec = useAnswerRecorder(onAnswered, say, { stopOnSilence: silence, scripted });
  const [auto, setAuto] = useState(() => readFlag(AUTO_KEY, true));
  const recordable = say !== undefined && rec.phase !== 'unsupported';

  const { settled, leaving, leave } = useTakeHandoff(rec, { onResult, onContinue, auto: handsFree, keep: keepTake });

  const started = useRef(false);
  useEffect(() => {
    if (hold || !recordable || !(auto || handsFree) || started.current) return;
    started.current = true;
    // Already recorded by hand during the wait: that's the take.
    if (rec.phase !== 'idle' || rec.heard !== null) return;
    rec.start();
    // Once per turn: a later toggle of Auto doesn't re-record this one.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hold]);

  const toggleAuto = () => {
    const on = !auto;
    setAuto(on);
    writeFlag(AUTO_KEY, on);
    if (on && !hold && rec.phase === 'idle' && rec.heard === null) { started.current = true; rec.start(); }
    else if (!on && rec.phase === 'recording') rec.stop();
  };

  const scored = rec.pronunciation.status !== 'off' && rec.pronunciation.status !== 'idle' && rec.phase !== 'recording';
  const showResult = rec.phase === 'denied' || rec.phase === 'recording' || rec.phase === 'thinking' || rec.heard !== null;

  if (compact) {
    const recording = rec.phase === 'recording';
    const busy = rec.phase === 'requesting' || rec.phase === 'thinking' || rec.pronunciation.status === 'working';
    const said = recording ? rec.live : rec.heard;
    const note = rec.phase === 'denied' ? intl.formatMessage({ id: 'conversation.recordDenied' })
      : rec.phase === 'thinking' ? intl.formatMessage({ id: 'conversation.recordTranscribing' })
      : said ? `“${said}”`
      : rec.heard !== null && !recording ? intl.formatMessage({ id: 'conversation.recordNothingHeard' })
      : hint;
    return (
      <div className="animate-fade-in">
        <p className="flex items-center gap-2 text-sm font-bold text-text-primary">
          {recording && <span className="w-2 h-2 rounded-full bg-accent-red animate-pulse" />}
          {title}
        </p>
        <p className="mt-0.5 mb-3 text-sm text-text-secondary leading-snug line-clamp-3" aria-live="polite">{note}</p>
        <div className="flex gap-3">
          {recordable && (
            <button
              onClick={recording ? rec.stop : rec.start}
              disabled={busy}
              className={`btn-3d flex-1 min-w-0 flex items-center justify-center gap-2 px-2 py-3 text-sm ${recording ? 'bg-accent-red text-bg-primary' : 'bg-bg-tertiary text-text-primary'}`}
            >
              <Icon icon={busy ? 'lucide:loader-circle' : recording ? 'lucide:square' : 'lucide:mic'} className={`text-lg shrink-0 ${busy ? 'animate-spin' : ''}`} />
              <FormattedMessage id={recording ? 'conversation.recordStop' : rec.heard !== null ? 'conversation.recordAgain' : 'speaking.videoSay'} />
            </button>
          )}
          <button
            onClick={leave}
            className="btn-3d flex-1 min-w-0 flex items-center justify-center gap-2 px-2 py-3 bg-accent-purple text-bg-primary text-sm"
          >
            {continueLabel ?? <FormattedMessage id="speaking.revealContinue" />} <Icon icon="lucide:arrow-right" className="text-lg shrink-0" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="sticky bottom-[max(1rem,env(safe-area-inset-bottom))] z-[5] mt-3 rounded-xl border border-accent-yellow/30 bg-bg-card/95 backdrop-blur shadow-lg animate-fade-in overflow-hidden">
      {recordable && showResult && (
        // The live transcript still shows here while you speak; the scored take moves to the drawer.
        <div className={`max-h-[45vh] overflow-y-auto border-b border-border [&>*:first-child]:border-t-0 ${resultInDrawer && settled ? 'xl:hidden' : ''}`}>
          <AnswerPanel rec={rec} />
          {scored && (
            <SentenceScorePanel
              state={rec.pronunciation}
              onHearWord={(w) => { stopSpeaking(); void speakText(w); }}
              className="px-3 sm:px-4 py-3 border-t border-border"
            />
          )}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3.5 py-2.5">
        <span className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
          rec.phase === 'recording' ? 'bg-accent-red/15 text-accent-red animate-pulse' : 'bg-accent-yellow/15 text-accent-yellow'
        }`}>
          <Icon icon="lucide:mic" width={16} />
        </span>
        <span className="flex-1 min-w-[10rem] text-xs text-text-secondary">
          <span className="block font-bold text-text-primary">{title}</span>
          {hint}
        </span>
        {children}
        {recordable && (
          <>
            <button
              onClick={toggleAuto}
              aria-pressed={auto}
              title={intl.formatMessage({ id: 'speaking.autoRecordTitle' })}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer shrink-0 ${
                auto ? 'bg-accent-red/10 text-accent-red' : 'bg-bg-tertiary text-text-muted hover:text-text-secondary'
              }`}
            >
              <Icon icon={auto ? 'lucide:toggle-right' : 'lucide:toggle-left'} width={15} />
              <FormattedMessage id="speaking.autoRecord" />
            </button>
            <RecordButton rec={rec} />
          </>
        )}
        <button
          onClick={leave}
          aria-busy={leaving}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-accent-yellow text-bg-primary hover:opacity-90 cursor-pointer shrink-0 ${leaving ? 'opacity-70' : ''}`}
        >
          {continueLabel ?? <FormattedMessage id="speaking.revealContinue" />} <Icon icon={leaving ? 'lucide:loader-circle' : 'lucide:arrow-right'} className={leaving ? 'animate-spin' : ''} width={13} />
        </button>
      </div>
    </div>
  );
}

/* ─── Summary once a role-play ends ──────────────────────────── */
export interface TurnResult {
  heard: string;
  /** Sound-by-sound score, where the device scores. */
  score: number | null;
  /** Word by word and sound by sound, for showing what went wrong. */
  detail: SentenceScore | null;
  /** The try itself, to hear again — held in memory only, for this run. */
  audio: Blob | null;
  /** How long they spoke. */
  seconds: number | null;
}

/**
 * The learner's turns in one run, as they come in. `latest` is the turn
 * recorded last (a retry re-records an earlier one), so a live view can open it.
 */
export function useTurnLog() {
  const [results, setResults] = useState<Map<number, TurnResult>>(() => new Map());
  const [latest, setLatest] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  const [hidden, setHidden] = useState(false);
  const fresh = useCallback(() => { setResults(new Map()); setLatest(null); setFinished(false); setHidden(false); }, []);
  const record = useCallback((i: number, r: TurnResult) => { setResults((prev) => new Map(prev).set(i, r)); setLatest(i); }, []);
  const finish = useCallback(() => setFinished(true), []);
  const hide = useCallback(() => setHidden(true), []);
  return { results, latest, finished, hidden, fresh, record, finish, hide };
}
export type TurnLog = ReturnType<typeof useTurnLog>;

/**
 * Role-play with a desktop drawer on the right: each turn's score and
 * mistakes stay there as the script goes on (the turn bar's own result goes
 * when the next line starts), and it becomes the summary once the run ends.
 * Narrower screens get the summary inline, under the transcript, at the end.
 */
export function TurnLogLayout({ log, active, lines, matchScript, onReplay, extra, children }: {
  log: TurnLog;
  /** Role-playing (not just listening) and a run is going. */
  active: boolean;
  lines: ScriptLine[];
  matchScript: boolean;
  onReplay: () => void;
  /** Shown above the takes once the run ends — an IELTS band, say. */
  extra?: React.ReactNode;
  children: React.ReactNode;
}) {
  const showDrawer = !log.hidden && (active || log.results.size > 0);
  return (
    <div className="xl:flex xl:items-start xl:gap-5">
      <div className="flex-1 min-w-0">{children}</div>
      {showDrawer && (
        <aside className="hidden xl:block w-1/2 shrink-0 sticky top-[calc(4.75rem+env(safe-area-inset-top))] max-h-[calc(100vh-6rem)] overflow-y-auto">
          <TurnSummary
            variant="drawer"
            lines={lines}
            results={log.results}
            latest={log.latest}
            finished={log.finished}
            matchScript={matchScript}
            onReplay={onReplay}
            onClose={log.hide}
            extra={extra}
          />
        </aside>
      )}
    </div>
  );
}

/** The end-of-run summary under the transcript, for screens without the drawer. */
export function InlineTurnSummary({ log, lines, matchScript, onReplay, extra, always = false }: {
  log: TurnLog;
  lines: ScriptLine[];
  matchScript: boolean;
  onReplay: () => void;
  extra?: React.ReactNode;
  /** No drawer on this page at any width — the summary is always the inline one. */
  always?: boolean;
}) {
  if (!log.finished || log.hidden || !log.results.size) return null;
  return (
    <div className={always ? '' : 'xl:hidden'}>
      <TurnSummary variant="inline" lines={lines} results={log.results} latest={log.latest} finished matchScript={matchScript} onReplay={onReplay} onClose={log.hide} extra={extra} />
    </div>
  );
}

/**
 * Each recorded turn in script order, with the score to show for it. Without
 * an on-device score, `matchScript` falls back to how many of the line's
 * words were heard — right for a line to repeat, meaningless for a free
 * answer. Shared with the world's role-play, so both grade a take the same way.
 */
export function turnRows(lines: ScriptLine[], results: Map<number, TurnResult>, matchScript: boolean) {
  const rows = [...results.entries()].sort((a, b) => a[0] - b[0]).map(([i, r]) => {
    const grade = matchScript && !r.detail ? gradeDictation(lines[i].text, r.heard) : null;
    const value = r.score ?? (grade && r.heard ? grade.accuracy : null);
    return { i, r, value, grade };
  });
  const scored = rows.filter((x) => x.value !== null).map((x) => x.value as number);
  const avg = scored.length ? Math.round(scored.reduce((a, b) => a + b, 0) / scored.length) : null;
  return { rows, avg };
}

/** One playable URL per take, made and released by the same effect — so a
 *  dev-mode remount can't leave a summary holding revoked ones. */
export function useTakeUrls(results: Map<number, TurnResult>) {
  const [urls, setUrls] = useState<Map<number, string>>(() => new Map());
  useEffect(() => {
    const made = new Map([...results].flatMap(([i, r]) => (r.audio ? [[i, URL.createObjectURL(r.audio)] as const] : [])));
    setUrls(made); // eslint-disable-line react-hooks/set-state-in-effect
    return () => made.forEach((u) => URL.revokeObjectURL(u));
  }, [results]);
  return urls;
}

/** How each of the learner's turns went, live during the run and after it. */
function TurnSummary({ variant, lines, results, latest, finished, matchScript, onReplay, onClose, extra }: {
  variant: 'drawer' | 'inline';
  lines: ScriptLine[];
  results: Map<number, TurnResult>;
  latest: number | null;
  /** The run is over — before that, the drawer fills in as you go. */
  finished: boolean;
  matchScript: boolean;
  onReplay: () => void;
  onClose: () => void;
  extra?: React.ReactNode;
}) {
  const intl = useIntl();
  const { rows, avg } = turnRows(lines, results, matchScript);
  // While the run goes, the newest turn is open; a finished summary opens on
  // the weakest line — the one worth another go.
  const [open, setOpen] = useState<number | null>(() => {
    if (!finished) return latest;
    const weakest = rows.filter((x) => x.value !== null).sort((a, b) => (a.value as number) - (b.value as number))[0];
    return weakest && (weakest.value as number) < 85 ? weakest.i : null;
  });
  const [seen, setSeen] = useState(latest);
  if (latest !== seen) { setSeen(latest); setOpen(latest); }
  const urls = useTakeUrls(results);
  // Inline, it appears as the run ends, wherever the transcript left the page.
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (variant === 'inline') ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [variant]);
  const drawer = variant === 'drawer';

  return (
    <section ref={ref} className={`scroll-mt-20 rounded-xl border border-accent-cyan/25 bg-bg-card p-4 animate-fade-in ${drawer ? '' : 'mt-4'}`}>
      <div className="flex items-center gap-3">
        <span className="w-9 h-9 rounded-full bg-accent-cyan/10 text-accent-cyan flex items-center justify-center shrink-0">
          <Icon icon="lucide:clipboard-check" width={17} />
        </span>
        <div className="flex-1 min-w-0">
          <p className="flex items-center gap-1.5 text-sm font-bold text-text-primary">
            {!finished && <span className="w-2 h-2 rounded-full bg-accent-red animate-pulse" />}
            <FormattedMessage id={finished ? 'speaking.summaryTitle' : 'speaking.summaryLiveTitle'} />
          </p>
          <p className="text-xs text-text-muted">
            <FormattedMessage id="speaking.summaryCount" values={{ count: rows.length }} />
            {rows.length > 0 && <>{' · '}<FormattedMessage id="speaking.summaryTapHint" /></>}
          </p>
        </div>
        {avg !== null && (
          <span className="text-right shrink-0">
            <span className={`block text-2xl leading-none font-extrabold tabular-nums ${TEXT[tone(avg)]}`}>{avg}</span>
            <span className="block mt-1 text-[10px] font-semibold text-text-muted"><FormattedMessage id="speaking.summaryAverage" /></span>
          </span>
        )}
        <button
          onClick={onClose}
          className="w-8 h-8 rounded-full flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-bg-hover/60 cursor-pointer"
          aria-label={intl.formatMessage({ id: 'speaking.summaryClose' })}
        >
          <Icon icon="lucide:x" width={15} />
        </button>
      </div>

      {!rows.length && (
        <p className="mt-3 text-xs text-text-muted leading-relaxed"><FormattedMessage id="speaking.summaryEmpty" /></p>
      )}
      {finished && rows.length > 0 && extra}
      <ul className="mt-3 divide-y divide-border">
        {rows.map(({ i, r, value, grade }) => {
          const expanded = open === i;
          const url = urls.get(i);
          return (
            <li key={i} className="py-3">
              <button
                onClick={() => setOpen(expanded ? null : i)}
                aria-expanded={expanded}
                className="w-full flex items-start gap-3 text-left cursor-pointer group"
              >
                <span className={`w-8 text-lg leading-snug font-bold tabular-nums shrink-0 ${value === null ? 'text-text-muted' : TEXT[tone(value)]}`}>
                  {value ?? '—'}
                </span>
                {/* A line to repeat leads with the line; a free answer with what they
                    said, since the model is only something to compare with. */}
                <span className="flex-1 min-w-0">
                  {matchScript && (
                    <span className={`text-sm text-text-primary leading-snug ${expanded ? 'block' : 'line-clamp-2'}`}>{lines[i].text}</span>
                  )}
                  <span className={`${matchScript ? 'mt-1 text-xs text-text-muted italic' : 'text-sm text-text-primary'} leading-snug ${expanded ? 'block' : matchScript ? 'line-clamp-1' : 'line-clamp-3'}`}>
                    {r.heard ? `“${r.heard}”` : intl.formatMessage({ id: 'conversation.recordNothingHeard' })}
                  </span>
                </span>
                <Icon icon={expanded ? 'lucide:chevron-up' : 'lucide:chevron-down'} width={16} className="shrink-0 mt-0.5 text-text-muted group-hover:text-text-primary" />
              </button>
              <div className="mt-2 ml-11 flex flex-wrap items-center gap-1.5">
                {url && <Playback url={url} />}
                <button
                  onClick={() => speakText(lines[i].text, { voice: lines[i].voice }).catch(() => {})}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold text-text-secondary bg-bg-tertiary hover:text-text-primary hover:bg-bg-hover transition-colors cursor-pointer"
                >
                  <Icon icon="lucide:volume-2" width={12} />
                  <FormattedMessage id={matchScript ? 'speaking.listenLine' : 'speaking.summaryHearModel'} />
                </button>
              </div>

              {expanded && (
                <div className="mt-2.5 ml-11 rounded-xl bg-bg-tertiary/50 p-3 animate-fade-in">
                  {!matchScript && (
                    <div className="mb-3 pb-3 border-b border-border">
                      <p className="text-xs font-bold text-text-secondary mb-1"><FormattedMessage id="speaking.summaryModel" /></p>
                      <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-line">{lines[i].text}</p>
                    </div>
                  )}
                  {r.detail ? (
                    <SentenceScorePanel
                      state={{ status: 'done', result: r.detail }}
                      onHearWord={(w) => { stopSpeaking(); void speakText(w); }}
                    />
                  ) : grade ? (
                    <>
                      <p className="text-[15px] leading-loose">
                        {grade.words.map((w, k) => (
                          <span key={k} className={w.ok ? 'text-text-primary' : 'text-accent-red bg-accent-red/10 rounded px-0.5 line-through decoration-2'}>
                            {w.word}{' '}
                          </span>
                        ))}
                      </p>
                      <p className="mt-1 text-xs text-text-muted"><FormattedMessage id="speaking.summaryMissedHint" /></p>
                    </>
                  ) : (
                    <p className="text-xs text-text-muted"><FormattedMessage id="speaking.summaryNoDetail" /></p>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>

      {finished && rows.length > 0 && <button
        onClick={onReplay}
        className="mt-3 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-accent-cyan text-bg-primary hover:opacity-90 cursor-pointer"
      >
        <Icon icon="lucide:rotate-ccw" width={13} /> <FormattedMessage id="speaking.summaryAgain" />
      </button>}
    </section>
  );
}

/* ─── Sidebar progress card ──────────────────────────────────── */
export function ProgressCard({ done, total, children }: {
  done: number;
  total: number;
  children?: React.ReactNode;
}) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div className="rounded-xl border border-border bg-bg-card p-4">
      <div className="flex items-end justify-between gap-3 mb-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted"><FormattedMessage id="speaking.yourProgress" /></p>
          <p className="text-2xl font-extrabold text-text-primary leading-tight">
            {done}<span className="text-sm font-semibold text-text-muted"> / {total}</span>
          </p>
        </div>
        <span className="text-sm font-bold text-accent-green">{pct}%</span>
      </div>
      <div className="h-1.5 rounded-full bg-bg-tertiary overflow-hidden">
        <div className="h-full rounded-full bg-accent-green transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
      {children}
    </div>
  );
}

/** Practiced toggle for a script's header. */
export function PracticedButton({ done, onToggle }: { done: boolean; onToggle: () => void }) {
  const intl = useIntl();
  return (
    <button
      onClick={onToggle}
      aria-pressed={done}
      title={intl.formatMessage({ id: done ? 'speaking.practicedUndo' : 'speaking.markAsPracticed' })}
      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
        done ? 'text-accent-green bg-accent-green/10 hover:bg-accent-green/15' : 'bg-accent-green text-bg-primary hover:opacity-90'
      }`}
    >
      <Icon icon={done ? 'lucide:circle-check' : 'lucide:check'} width={14} />
      {intl.formatMessage({ id: done ? 'speaking.practiced' : 'speaking.markPracticed' })}
    </button>
  );
}

/** Tappable phrase chips that read themselves aloud. */
export function PhraseChips({ phrases, voice }: { phrases: string[]; voice: string }) {
  const intl = useIntl();
  return (
    <div className="flex flex-wrap gap-1.5">
      {phrases.map((phrase) => (
        <button
          key={phrase}
          onClick={() => speakText(phrase, { voice }).catch(() => {})}
          title={intl.formatMessage({ id: 'speaking.listen' })}
          className="text-xs px-2.5 py-1 rounded-full bg-accent-yellow/10 text-text-secondary border border-accent-yellow/15 hover:text-text-primary hover:border-accent-yellow/40 transition-colors cursor-pointer"
        >
          {phrase}
        </button>
      ))}
    </div>
  );
}
