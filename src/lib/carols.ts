// The carols by the great Christmas trees: three old tunes, all long in the
// public domain — Jingle Bells (1857), Silent Night (1818) and We Wish You a
// Merry Christmas (traditional) — played on a music box made in the browser
// (Web Audio), no recording. One after another with a breath between, so none
// wears out. Silent when game sounds are off (lib/sfx), and with a mute of
// its own that's remembered on this device.

import { isSfxEnabled } from './sfx';

const MUTE_KEY = 'voca-world-carols';

export interface Carol {
  /** Seconds a beat lasts. */
  beat: number;
  beatsPerBar: number;
  /** Beats before the first full bar. */
  pickup: number;
  /** [MIDI note, beats], one after the next. */
  tune: [number, number][];
  /** The chord's root under each full bar (MIDI). */
  bass: number[];
}

const C = 48, D = 50, E = 52, F = 53, G = 43, A = 45;

export const CAROLS: Record<'jingleBells' | 'silentNight' | 'weWishYou', Carol> = {
  jingleBells: {
    beat: 0.34, beatsPerBar: 4, pickup: 0,
    tune: [
      [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, 0.5], [76, 4],
      [77, 1], [77, 1], [77, 1.5], [77, 0.5], [77, 1], [76, 1], [76, 1], [76, 0.5], [76, 0.5], [76, 1], [74, 1], [74, 1], [76, 1], [74, 2], [79, 2],
      [76, 1], [76, 1], [76, 2], [76, 1], [76, 1], [76, 2], [76, 1], [79, 1], [72, 1.5], [74, 0.5], [76, 4],
      [77, 1], [77, 1], [77, 1.5], [77, 0.5], [77, 1], [76, 1], [76, 1], [76, 0.5], [76, 0.5], [79, 1], [79, 1], [77, 1], [74, 1], [72, 4],
    ],
    bass: [C, C, C, C, F, C, D, G, C, C, C, C, F, C, G, C],
  },
  silentNight: {
    beat: 0.56, beatsPerBar: 3, pickup: 0,
    tune: [
      [79, 1.5], [81, 0.5], [79, 1], [76, 3], [79, 1.5], [81, 0.5], [79, 1], [76, 3],
      [86, 2], [86, 1], [83, 3], [84, 2], [84, 1], [79, 3],
      [81, 2], [81, 1], [84, 1.5], [83, 0.5], [81, 1], [79, 1.5], [81, 0.5], [79, 1], [76, 3],
      [81, 2], [81, 1], [84, 1.5], [83, 0.5], [81, 1], [79, 1.5], [81, 0.5], [79, 1], [76, 3],
      [86, 2], [86, 1], [89, 1.5], [86, 0.5], [83, 1], [84, 3], [88, 3],
      [84, 1], [79, 1], [76, 1], [79, 1.5], [77, 0.5], [74, 1], [72, 3],
    ],
    bass: [C, C, C, C, G, G, C, C, F, F, C, C, F, F, C, C, G, G, C, C, C, G, C],
  },
  weWishYou: {
    beat: 0.38, beatsPerBar: 3, pickup: 1,
    tune: [
      [79, 1],
      [84, 1], [84, 0.5], [86, 0.5], [84, 0.5], [83, 0.5], [81, 1], [81, 1], [81, 1],
      [86, 1], [86, 0.5], [88, 0.5], [86, 0.5], [84, 0.5], [83, 1], [79, 1], [79, 1],
      [88, 1], [88, 0.5], [89, 0.5], [88, 0.5], [86, 0.5], [84, 1], [81, 1], [79, 0.5], [79, 0.5],
      [81, 1], [86, 1], [83, 1], [84, 3],
    ],
    bass: [C, F, D, G, E, A, F, C],
  },
};
const ORDER = [CAROLS.jingleBells, CAROLS.silentNight, CAROLS.weWishYou];

export function carolsMuted(): boolean {
  try { return localStorage.getItem(MUTE_KEY) === 'off'; } catch { return false; }
}
export function setCarolsMuted(muted: boolean): void {
  try { localStorage.setItem(MUTE_KEY, muted ? 'off' : 'on'); } catch { /* ignore */ }
}

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let timer: number | null = null;
let turn = 0;

/** A music-box tine: a clean strike and its bright overtones, ringing away. */
function chime(c: AudioContext, out: AudioNode, midi: number, t0: number, ring: number, gain: number) {
  const f = 440 * 2 ** ((midi - 69) / 12);
  for (const [mult, level, life] of [[1, 1, 1], [2, 0.28, 0.6], [4.02, 0.1, 0.25]]) {
    const o = c.createOscillator(), g = c.createGain();
    o.frequency.value = f * mult;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain * level, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + ring * life);
    o.connect(g).connect(out);
    o.start(t0);
    o.stop(t0 + ring * life + 0.05);
  }
}

const wake = () => { void ctx?.resume().catch(() => {}); };

/** Start the carols (no-op if they're playing, muted, or sounds are off). */
export function startCarols(volume = 0.16) {
  if (master || carolsMuted() || !isSfxEnabled() || typeof window === 'undefined') return;
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return;
  const c = ctx ??= new AC();
  const out = master = c.createGain();
  out.gain.setValueAtTime(0.0001, c.currentTime);
  out.gain.setTargetAtTime(volume, c.currentTime, 0.6);
  out.connect(c.destination);
  // A browser holds sound back until you've touched the page; the first tap or key lets it out.
  wake();
  window.addEventListener('pointerdown', wake);
  window.addEventListener('keydown', wake);

  // Notes are handed over half a second ahead, a few at a time, so stopping
  // is prompt and nothing piles up while the sound is held back.
  const AHEAD = 0.5;
  let song = ORDER[turn % ORDER.length], i = 0, bar = 0, at = 0, bassAt = 0;
  const begin = (when: number) => { song = ORDER[turn % ORDER.length]; i = 0; bar = 0; at = when; bassAt = when + song.pickup * song.beat; };
  begin(c.currentTime + 0.3);
  const tick = () => {
    timer = window.setTimeout(tick, 150);
    if (c.state !== 'running') return;
    // Timers sleep in a background tab: pick the tune up from now, not in a rush.
    const late = c.currentTime - Math.min(at, bar < song.bass.length ? bassAt : at);
    if (late > 0.05) { at += late + 0.05; bassAt += late + 0.05; }
    const until = c.currentTime + AHEAD;
    while (bar < song.bass.length && bassAt < until) {
      const root = song.bass[bar++];
      chime(c, out, root + 12, bassAt, 1.6, 0.28);
      for (let b = 1; b < song.beatsPerBar; b++) chime(c, out, root + (b % 2 ? 19 : 24), bassAt + b * song.beat, 0.8, 0.1);
      bassAt += song.beatsPerBar * song.beat;
    }
    while (i < song.tune.length && at < until) {
      const [midi, beats] = song.tune[i++];
      chime(c, out, midi, at, Math.max(1.1, beats * song.beat * 1.4), 0.5);
      at += beats * song.beat;
    }
    if (i === song.tune.length && at < until) { turn++; begin(Math.max(at, bassAt) + 2.5); }
  };
  tick();
}

/** Fade the carols out and stop; the next start opens with the next one. */
export function stopCarols() {
  if (timer !== null) window.clearTimeout(timer);
  timer = null;
  const m = master;
  master = null;
  if (!m || !ctx) return;
  turn++;
  window.removeEventListener('pointerdown', wake);
  window.removeEventListener('keydown', wake);
  m.gain.cancelScheduledValues(ctx.currentTime);
  m.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
  window.setTimeout(() => m.disconnect(), 1500);
}
