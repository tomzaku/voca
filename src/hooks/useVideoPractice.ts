import { useCallback, useEffect, useRef, useState } from 'react';
import { useYouTubePlayer } from './useYouTubePlayer';
import { LINE_SILENCE, useVoiceRecorder } from './useVoiceRecorder';
import { useSentenceScore } from './useSentenceScore';
import { finishPlanTask } from './useCourse';
import type { VideoSource } from './useVideoSource';
import { type CaptionLine, lineAt } from '../lib/captions';
import { gradeDictation, type DictationGrade } from '../lib/listeningRules';
import { alongPos, KARAOKE_HIT, karaokeQueue, type KaraokeStep, type KaraokeSummary, type KaraokeTake, scoreAlong, summarize, turnLimitMs } from '../lib/karaoke';
import { playCorrect, playWrong } from '../lib/sfx';

// Practising with an open video, with no UI: the player, the mic, the line
// you're on, and a karaoke run from its first line to its score. The Speak
// page's video tab and the world's TV draw it each in their own way.
//
// Practising a line at a time is hands-free too: when the video pauses at the
// line's end the mic opens, and it closes once you've finished. The line
// stays, with its score, until you move on.
//
// Karaoke sings the whole song, with a score at the end (lib/karaoke), in
// one of two ways:
// - line by line, hands-free: a line plays, the video pauses, the mic opens
//   by itself and closes when you stop singing, and the next line plays.
//   With the music stopped the mic hears only you, even on speakers;
// - sing along: the song plays straight through and one recording runs the
//   whole time — with headphones on, or the mic hears the record's singer.
//   The transcript is lined up with the lyrics when the song ends.

export type VideoMode = 'practice' | 'line' | 'along';

/** A long film line said slowly. */
const MAX_LINE_MS = 20_000;

/** A karaoke turn ends this long after the singing stops… */
const KARAOKE_SILENCE = { quietMs: 1400, noVoiceMs: 6000 };
/** …and the next line plays after a beat to see the score. */
const KARAOKE_BEAT_MS = 700;

const BEST_KEY = 'voca.karaoke.best';
/** The best whole-song score on this video, on this device. */
export function readBest(id: string): number | null {
  try {
    const v = JSON.parse(localStorage.getItem(BEST_KEY) ?? '{}')?.[id];
    return typeof v === 'number' ? v : null;
  } catch {
    return null;
  }
}
function saveBest(id: string, score: number) {
  try {
    const all = JSON.parse(localStorage.getItem(BEST_KEY) ?? '{}') ?? {};
    localStorage.setItem(BEST_KEY, JSON.stringify({ ...all, [id]: score }));
  } catch { /* private mode */ }
}

/** A karaoke run: the lines to sing, where it's got to, and every take. */
interface Run {
  mode: 'line' | 'along';
  queue: number[];
  pos: number;
  step: Exclude<KaraokeStep, 'check'>;
  takes: KaraokeTake[];
  /** Turns in a row with nothing heard — two pauses the run. */
  misses: number;
  last: { grade: DictationGrade } | null;
  result: { summary: KaraokeSummary; best: number | null; newBest: boolean } | null;
  /** Sing-along: the video time the recording stopped, so only lines reached are scored. */
  stoppedAt: number | null;
}

const ALONG_NEVER_QUIET = { quietMs: Infinity, noVoiceMs: Infinity };
/** Sing-along starts this long before the first line, for the intro's last bars. */
const ALONG_LEAD_S = 3;
/** …and runs on this long after the last, for its final word. */
const ALONG_TAIL_S = 1.5;

/** `watch`: the video just plays, never pausing after a line, and Space
 *  plays and pauses it — for sitting back with it rather than drilling it. */
export function useVideoPractice(source: VideoSource, { startMode = 'practice', watch = false }: { startMode?: VideoMode; watch?: boolean } = {}) {
  const { lines } = source;
  const [at, setAt] = useState(0);
  const [pauseEach, setPauseEach] = useState(!watch);
  const [rate, setRate] = useState(1);
  /** The tab picked: practise line by line, or one of the karaoke runs. */
  const [mode, setMode] = useState<VideoMode>(startMode);
  const [grade, setGrade] = useState<DictationGrade | null>(null);
  const [heard, setHeard] = useState('');
  /** The marked word opened for its sounds, by index into `marks`. */
  const [picked, setPicked] = useState<number | null>(null);
  /** Best accuracy per line tried, for the dots in the list. */
  const [best, setBest] = useState<Record<number, number>>({});
  const line = lines[Math.min(at, lines.length - 1)] as CaptionLine | undefined;

  // The player's listeners and the recorder's callbacks outlive renders; they
  // read the current values through these.
  const live = useRef({ at, line, pauseEach, lines, recording: false });

  // The run lives in a ref as well: the player's and recorder's callbacks
  // move it on, and must see where it is now, not where it was last render.
  const runRef = useRef<Run | null>(null);
  const [run, setRunState] = useState<Run | null>(null);
  const setRun = useCallback((r: Run | null) => { runRef.current = r; setRunState(r); }, []);
  const singing = !!run && !run.result;
  /** Bumped by anything that ends or restarts a run, so a pending beat knows it's stale. */
  const runToken = useRef(0);

  /** The practice try being recorded, and the line it's of. Playing on drops
   *  it: half a line, or the video's own voice, isn't a try to mark. */
  const tryRef = useRef<{ line: CaptionLine; at: number } | null>(null);

  const pron = useSentenceScore();
  const recorder = useVoiceRecorder({
    maxMs: MAX_LINE_MS,
    keepAudio: true,
    // A song has instrumental breaks: a try or a line-by-line turn ends on
    // quiet. Singing along never does, but still watches the mic for its meter.
    stopOnSilence: !singing ? LINE_SILENCE : run?.mode === 'line' ? KARAOKE_SILENCE : ALONG_NEVER_QUIET,
    onAudio: (blob) => {
      // Sung, not said: the sound-by-sound score is for speech.
      if (runRef.current) return;
      const l = tryRef.current?.line;
      if (l) void pron.score(blob, l.text);
    },
    onTranscript: (text) => {
      if (runRef.current) { onTake(text); return; }
      const mine = tryRef.current;
      tryRef.current = null;
      if (!mine) return;
      const { line: l, at: i } = mine;
      if (!text.trim()) { setHeard(''); setGrade(null); return; }
      const g = gradeDictation(l.text, text);
      (g.passed ? playCorrect : playWrong)();
      setHeard(text);
      setGrade(g);
      setPicked(null);
      setBest((b) => ({ ...b, [i]: Math.max(b[i] ?? 0, g.accuracy) }));
    },
  });
  const recording = recorder.phase === 'recording';
  const busy = recorder.phase === 'requesting' || recorder.phase === 'thinking';
  const noMic = recorder.phase === 'denied' || recorder.phase === 'unsupported';
  useEffect(() => { live.current = { at, line, pauseEach, lines, recording: recording || busy }; });

  const clearTry = useCallback(() => { setGrade(null); setHeard(''); setPicked(null); pron.reset(); }, [pron]);
  const { start: startRecorder, stop: stopRecorder } = recorder;
  const dropTry = useCallback(() => {
    if (!tryRef.current) return;
    tryRef.current = null;
    stopRecorder();
  }, [stopRecorder]);
  /** Record a try at the current line; quiet ends it. */
  const startTry = useCallback(async () => {
    const { line: l, at: i } = live.current;
    if (!l) return;
    clearTry();
    const mine = { line: l, at: i };
    tryRef.current = mine;
    await startRecorder();
    // Moved on while the microphone was still opening.
    if (tryRef.current !== mine && !runRef.current) stopRecorder();
  }, [clearTry, startRecorder, stopRecorder]);
  const moveTo = useCallback((i: number) => {
    if (i === live.current.at) return;
    setAt(i);
    clearTry();
  }, [clearTry]);

  const { hostRef: screenRef, ...player } = useYouTubePlayer(source.id, {
    onSegmentEnd: () => onLineEnd(),
    onTick: (t) => {
      // A try in progress keeps its line — except singing along, where the
      // lyrics follow the song.
      if (live.current.recording && runRef.current?.mode !== 'along') return;
      const i = lineAt(live.current.lines, t);
      if (i >= 0) moveTo(i);
    },
    // Played from the player's own controls (or Play here): line by line,
    // it stops at the end of the line it's in.
    onPlay: (t) => {
      const { pauseEach: each, lines: ls } = live.current;
      // Karaoke sets its own stops — a sing-along must never pause per line.
      if (runRef.current) return;
      dropTry();
      if (!each || player.hasStop() || !ls.length) return;
      const i = Math.max(0, lineAt(ls, t));
      const end = t < ls[i].end - 0.15 ? ls[i].end : ls[i + 1]?.end;
      player.stopAt(end ?? null);
    },
  });

  // Again once ready: a rate set before then has no player to land on.
  const { setRate: setPlayerRate, status: playerStatus } = player;
  useEffect(() => { if (playerStatus === 'ready') setPlayerRate(rate); }, [rate, playerStatus, setPlayerRate]);

  const playLine = useCallback((i: number, stop = live.current.pauseEach) => {
    const l = live.current.lines[i];
    if (!l) return;
    dropTry();
    moveTo(i);
    player.playSegment(l.start, stop ? l.end : null);
  }, [dropTry, moveTo, player]);

  // ── Karaoke ──────────────────────────────────────────────────────────
  const finishRun = useCallback(() => {
    runToken.current++;
    const r = runRef.current;
    if (!r) return;
    if (recorder.phase === 'recording') recorder.stop();
    player.pause();
    if (!r.takes.length) { setRun(null); return; }
    const summary = summarize(r.takes);
    const best = readBest(source.id);
    // A best is a whole-song run's — not singing the hard lines again, nor
    // a sing-along stopped halfway.
    const whole = summary.sung === karaokeQueue(live.current.lines).length;
    const newBest = whole && (best === null || summary.score > best);
    if (newBest) saveBest(source.id, summary.score);
    setRun({ ...r, result: { summary, best, newBest } });
    finishPlanTask('shadowing');
  }, [player, recorder, setRun, source.id]);

  /** Play the line at `pos` in the run; when it ends, the turn to sing starts. */
  const playTurn = useCallback((pos: number) => {
    const r = runRef.current;
    if (!r) return;
    if (pos >= r.queue.length) { finishRun(); return; }
    const l = live.current.lines[r.queue[pos]];
    setRun({ ...r, pos, step: 'listen' });
    moveTo(r.queue[pos]);
    player.playSegment(l.start, l.end);
  }, [finishRun, moveTo, player, setRun]);

  const startRun = useCallback((queue: number[]) => {
    if (!queue.length) return;
    runToken.current++;
    if (recorder.phase === 'recording') recorder.stop();
    clearTry();
    setRun({ mode: 'line', queue, pos: 0, step: 'listen', takes: [], misses: 0, last: null, result: null, stoppedAt: null });
    playTurn(0);
  }, [clearTry, playTurn, recorder, setRun]);

  /** Sing along: the mic opens, then the song plays through from just before its first line. */
  const startAlong = useCallback(async () => {
    const ls = live.current.lines;
    const queue = karaokeQueue(ls);
    if (!queue.length) return;
    const token = ++runToken.current;
    if (recorder.phase === 'recording') recorder.stop();
    clearTry();
    setRun({ mode: 'along', queue, pos: 0, step: 'listen', takes: [], misses: 0, last: null, result: null, stoppedAt: null });
    const from = Math.max(0, ls[queue[0]].start - ALONG_LEAD_S);
    const to = ls[queue[queue.length - 1]].end + ALONG_TAIL_S;
    // The mic first: the permission prompt would otherwise eat the opening line.
    await recorder.start({ maxMs: Math.round(((to - from) / rate + 15) * 1000) });
    const r = runRef.current;
    if (token !== runToken.current || !r || r.result) return;
    setRun({ ...r, step: 'sing' });
    player.playSegment(from, to);
  }, [clearTry, player, rate, recorder, setRun]);

  /** Sing-along over — the song ended, or Finish: stop and wait for the transcript. */
  const endAlong = useCallback(() => {
    const r = runRef.current;
    if (!r || r.mode !== 'along' || r.result || r.stoppedAt !== null) return;
    setRun({ ...r, stoppedAt: player.time() });
    player.pause();
    if (recorder.phase === 'recording') recorder.stop();
    else finishRun();
  }, [finishRun, player, recorder, setRun]);

  /** Finish, whichever mode: a sing-along is scored on what was sung so far. */
  const stopRun = useCallback(() => {
    if (runRef.current?.mode === 'along') endAlong(); else finishRun();
  }, [endAlong, finishRun]);

  const nextTurn = useCallback((delay = 0) => {
    const token = runToken.current;
    const go = () => {
      const r = runRef.current;
      if (r && !r.result && token === runToken.current) playTurn(r.pos + 1);
    };
    if (delay) setTimeout(go, delay); else go();
  }, [playTurn]);

  // The line has played: the learner's turn.
  const onLineEnd = () => {
    const r = runRef.current;
    if (!r && !watch && mode === 'practice' && !busy && !recording && !noMic) { void startTry(); return; }
    if (r?.mode === 'along') { endAlong(); return; }
    if (!r || r.result || r.step !== 'listen') return;
    setRun({ ...r, step: 'sing' });
    void recorder.start({ maxMs: turnLimitMs(live.current.lines[r.queue[r.pos]], rate) });
  };

  // A turn's transcript: score it, and on to the next line.
  function onTake(text: string) {
    const r = runRef.current;
    if (r?.mode === 'along') { onAlongTake(text); return; }
    if (!r || r.result || r.step !== 'sing') return;
    const index = r.queue[r.pos];
    const grade = gradeDictation(live.current.lines[index].text, text);
    const accuracy = text.trim() ? grade.accuracy : 0;
    (accuracy >= KARAOKE_HIT ? playCorrect : playWrong)();
    setBest((b) => ({ ...b, [index]: Math.max(b[index] ?? 0, accuracy) }));
    const misses = text.trim() ? 0 : r.misses + 1;
    const next: Run = { ...r, takes: [...r.takes, { index, accuracy }], misses, last: { grade: { ...grade, accuracy } } };
    // Two silent turns in a row: the mic's off, or nobody's there.
    if (misses >= 2) { setRun({ ...next, step: 'paused' }); return; }
    setRun({ ...next, step: 'listen' });
    nextTurn(KARAOKE_BEAT_MS);
  }

  // The whole sing-along's transcript: every line reached, scored at once.
  function onAlongTake(text: string) {
    const r = runRef.current;
    if (!r || r.result) return;
    const ls = live.current.lines;
    const until = r.stoppedAt ?? player.time();
    // A line counts once the song got halfway into it.
    const reached = r.queue.filter((i) => ls[i].start + (ls[i].end - ls[i].start) / 2 <= until);
    const scores = scoreAlong(reached.map((i) => ls[i].text), text);
    const takes = reached.map((index, k) => ({ index, accuracy: scores[k] }));
    setBest((b) => {
      const out = { ...b };
      for (const t of takes) out[t.index] = Math.max(out[t.index] ?? 0, t.accuracy);
      return out;
    });
    setRun({ ...r, takes });
    finishRun();
  }

  const skipTurn = useCallback(() => {
    const r = runRef.current;
    if (!r || r.result || r.mode === 'along') return;
    // Mid-song, cut the turn short: what was sung so far is scored.
    if (r.step === 'sing') { recorder.stop(); return; }
    runToken.current++;
    player.pause();
    nextTurn();
  }, [nextTurn, player, recorder]);

  const resumeRun = useCallback(() => {
    const r = runRef.current;
    if (!r) return;
    runRef.current = { ...r, misses: 0 };
    nextTurn();
  }, [nextTurn]);

  // A mic refused mid-run can't sing the rest.
  useEffect(() => {
    if (noMic && runRef.current && !runRef.current.result) finishRun();
  }, [noMic, finishRun]);

  const toggleRecord = useCallback(() => {
    if (recording) { recorder.stop(); return; }
    if (busy || noMic) return;
    player.pause();
    void startTry();
  }, [recording, busy, noMic, player, recorder, startTry]);

  const togglePlay = () => (player.playing ? player.pause() : player.resume(null));

  // Keys, unless typing somewhere. Caught on the way down, so an Esc that
  // finishes a song doesn't also leave the room it's sung in (GameWorld).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (runRef.current) {
        if (runRef.current.result) return;
        if (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); skipTurn(); }
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); stopRun(); }
        return;
      }
      // Watching needs no captions; everything else here is about lines.
      if (watch && e.key === ' ') { e.preventDefault(); togglePlay(); return; }
      if (!lines.length) return;
      if (e.key === ' ') { e.preventDefault(); toggleRecord(); }
      else if (e.key === 'r' || e.key === 'R') { e.preventDefault(); playLine(at, !watch); }
      else if (e.key === 'ArrowRight' || (e.key === 'Enter' && !watch)) { e.preventDefault(); playLine(Math.min(at + 1, lines.length - 1)); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); playLine(Math.max(at - 1, 0)); }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  });

  /** Sing the whole song, either way. */
  const sing = (m: Run['mode']) => (m === 'along' ? void startAlong() : startRun(karaokeQueue(lines)));
  /** What a stage draws of the run: the line it's on and whose turn it is. */
  const stage: { pos: number; step: KaraokeStep; score: number | null } | null = run && {
    pos: run.mode === 'along' ? alongPos(run.queue, at) : run.pos,
    step: (run.step === 'sing' || run.stoppedAt !== null) && recorder.phase === 'thinking' ? 'check' : run.step,
    score: run.takes.length ? summarize(run.takes).score : null,
  };
  /** Another tab: a try still being recorded belongs to the one left. */
  const pickMode = (m: VideoMode) => { dropTry(); setMode(m); };
  /** Put the score card away. */
  const clearRun = () => setRun(null);

  return {
    lines, line, at, mode, setMode: pickMode, rate, setRate, pauseEach, setPauseEach,
    grade, heard, picked, setPicked, best,
    screenRef, player, togglePlay, playLine,
    recorder, recording, busy, noMic, toggleRecord, pron,
    run, stage, singing, sing, startRun, skipTurn, stopRun, resumeRun, clearRun,
  };
}
