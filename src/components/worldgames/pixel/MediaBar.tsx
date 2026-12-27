import { useEffect, useState, type PointerEvent } from 'react';
import { useIntl } from 'react-intl';
import { clock } from '../../../lib/podcastAudio';
import { PixelIcon } from './PixelIcon';
import './media.css';

// The world's media player: one bar for everything a keeper plays you — a
// recorded episode, a script read line by line, a single sentence. A round
// play button, a little equaliser that dances while sound comes out, and a
// track that shows how far along it is, as well as each source can tell:
//
//   time      a recording: real seconds, and you can scrub it.
//   lines     a script read sentence by sentence: one segment per line, the
//             one being read glowing; tap a segment to hear from there.
//   estimate  one stretch of speech whose engine reports no time (lib/tts
//             only says start and end): the bar fills over a guess from the
//             word count, holds short of the end, and snaps full when the
//             voice actually finishes.

export type MediaProgress =
  | { kind: 'time'; now: number; total: number; onSeek?: (seconds: number) => void }
  | { kind: 'lines'; at: number; total: number; onLine?: (i: number) => void }
  /** `done`: the voice finished on its own (not stopped) — the bar fills. */
  | { kind: 'estimate'; text: string; done?: boolean };

/** Roughly how long `text` takes to say: ~150 words a minute, plus a beat. */
function speechSeconds(text: string): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1.5, words / 2.5 + 0.5);
}

export function MediaBar({ playing, loading = false, onToggle, progress, hotkey = true, label: named }: {
  /** Sound is coming out (or about to: `loading` too). */
  playing: boolean;
  /** Waiting on the voice — the button spins, the estimate hasn't started. */
  loading?: boolean;
  onToggle: () => void;
  progress: MediaProgress;
  /** Show the ␣ hint on the button (the screen binds Space to it). */
  hotkey?: boolean;
  /** What the button plays, where "Play" alone doesn't say. */
  label?: string;
}) {
  const intl = useIntl();
  const label = named ?? intl.formatMessage({ id: playing || loading ? 'listening.stop' : 'listening.play' });
  return (
    <div className="flex items-center gap-3 rounded-full bg-black/30 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.1)] pl-1.5 pr-4 py-1.5">
      <button
        onClick={onToggle}
        title={hotkey ? `${label} (Space)` : label}
        aria-label={label}
        className="relative shrink-0 w-11 h-11 rounded-full grid place-items-center bg-[var(--px-gold)] text-[#2a1d06] shadow-[0_3px_0_rgba(0,0,0,0.35)] hover:brightness-110 active:translate-y-px cursor-pointer"
      >
        {loading ? <span className="px-media-spin" /> : playing ? <span className="block w-3 h-3 bg-current" /> : <PixelIcon name="play" size={2} />}
      </button>
      <Equaliser on={playing && !loading} />
      <Track playing={playing && !loading} pressed={playing} progress={progress} />
    </div>
  );
}

function Equaliser({ on }: { on: boolean }) {
  return (
    <span aria-hidden className={`px-media-eq shrink-0 ${on ? 'is-on' : ''}`}>
      <i /><i /><i /><i />
    </span>
  );
}

function Track({ playing, pressed, progress }: { playing: boolean; pressed: boolean; progress: MediaProgress }) {
  if (progress.kind === 'lines') return <Lines {...progress} />;
  if (progress.kind === 'estimate') return <Estimate text={progress.text} done={!!progress.done} playing={playing} pressed={pressed} />;
  return <Timeline {...progress} />;
}

const LABEL = 'shrink-0 whitespace-nowrap text-[12px] font-bold tabular-nums text-[var(--px-muted)]';

/** A recording: real time, scrubbed by pressing anywhere along it. */
function Timeline({ now, total, onSeek }: { now: number; total: number; onSeek?: (s: number) => void }) {
  const pct = total > 0 ? Math.min(100, (now / total) * 100) : 0;
  const seek = (e: PointerEvent<HTMLDivElement>) => {
    if (!onSeek) return;
    const box = e.currentTarget.getBoundingClientRect();
    onSeek(Math.min(1, Math.max(0, (e.clientX - box.left) / box.width)) * total);
  };
  return (
    <div className="flex-1 min-w-0 flex items-center gap-2.5">
      <span className={`${LABEL} w-9 text-right`}>{clock(now)}</span>
      <div
        onPointerDown={seek}
        className={`relative flex-1 h-2.5 rounded-full bg-black/45 shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)] ${onSeek ? 'cursor-pointer' : ''}`}
      >
        <div className="absolute inset-y-0 left-0 rounded-full bg-[linear-gradient(90deg,var(--px-sky),var(--px-jade))]" style={{ width: `${pct}%` }} />
        <div className="absolute top-1/2 w-3.5 h-3.5 -mt-[7px] -ml-[7px] rounded-full bg-[var(--px-gold)] shadow-[0_0_0_2px_var(--px-ink)]" style={{ left: `${pct}%` }} />
      </div>
      <span className={`${LABEL} w-9`}>{clock(total)}</span>
    </div>
  );
}

/** A script read a line at a time: a segment per line. Past ones are full,
 *  the one being read glows. Very long scripts merge into a smooth bar so
 *  segments don't shrink to slivers. */
function Lines({ at, total, onLine }: { at: number; total: number; onLine?: (i: number) => void }) {
  const segmented = total <= 40;
  return (
    <div className="flex-1 min-w-0 flex items-center gap-2.5">
      {segmented ? (
        <div className="flex-1 flex gap-[3px] h-2.5">
          {Array.from({ length: total }, (_, i) => (
            <button
              key={i}
              disabled={!onLine}
              onClick={() => onLine?.(i)}
              aria-label={`${i + 1} / ${total}`}
              className={`flex-1 rounded-full ${onLine ? 'cursor-pointer hover:brightness-150' : 'cursor-default'} ${
                i === at ? 'bg-[var(--px-gold)] shadow-[0_0_8px_var(--px-gold)]' : i < at ? 'bg-[var(--px-sky)]' : 'bg-black/45'
              }`}
            />
          ))}
        </div>
      ) : (
        <div className="relative flex-1 h-2.5 rounded-full bg-black/45">
          <div className="absolute inset-y-0 left-0 rounded-full bg-[linear-gradient(90deg,var(--px-sky),var(--px-jade))]" style={{ width: `${total ? ((Math.max(0, at) + 1) / total) * 100 : 0}%` }} />
        </div>
      )}
      <span className={LABEL}>{at >= 0 ? at + 1 : 0} / {total}</span>
    </div>
  );
}

/** One stretch of speech with no clock of its own: fill over the guessed
 *  length, wait at 95% if the voice runs long, fill up when it finishes,
 *  and stay put where it was if it was stopped part-way. */
function Estimate({ text, playing, pressed, done }: { text: string; playing: boolean; pressed: boolean; done: boolean }) {
  const total = speechSeconds(text);
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!playing) return;
    const t0 = performance.now();
    let raf = 0;
    const tick = () => { setElapsed((performance.now() - t0) / 1000); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);
  // A new sentence, or Play pressed again, starts from nothing — speakText
  // always says the whole text — even while the voice is still loading.
  // (Adjusted while rendering, not in an effect, so no stale frame shows.)
  const [seen, setSeen] = useState({ text, pressed });
  if (seen.text !== text || seen.pressed !== pressed) {
    if (seen.text !== text || pressed) setElapsed(0);
    setSeen({ text, pressed });
  }
  const full = done && !pressed;
  const pct = full ? 100 : Math.min(95, (elapsed / total) * 100);
  // Once it has finished the real length is known, so show that.
  const shown = full ? elapsed : Math.min(elapsed, total);
  return (
    <div className="flex-1 min-w-0 flex items-center gap-2.5">
      <div className="relative flex-1 h-2.5 rounded-full bg-black/45 shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]">
        <div className="absolute inset-y-0 left-0 rounded-full bg-[linear-gradient(90deg,var(--px-sky),var(--px-jade))] transition-[width] duration-150" style={{ width: `${pct}%` }} />
      </div>
      <span className={`${LABEL} whitespace-nowrap text-right`}>{clock(shown)} / {clock(full ? elapsed : total)}</span>
    </div>
  );
}
