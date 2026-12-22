import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import TextareaAutosize from 'react-textarea-autosize';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { ToggleSwitch } from './ToggleSwitch';
import { PlayButton } from './pronunciation/parts';
import { KaraokeResult, KaraokeStage, type KaraokeStep } from './KaraokePanel';
import { WordSounds } from './pronunciation/SentenceScore';
import { useYouTubePlayer } from '../hooks/useYouTubePlayer';
import { useVoiceRecorder } from '../hooks/useVoiceRecorder';
import { useSentenceScore } from '../hooks/useSentenceScore';
import { ApiError } from '../lib/api';
import { type CaptionLine, lineAt, parseSubtitles, youtubeId } from '../lib/captions';
import { type CaptionTrack, getCaptions } from '../lib/captionsApi';
import { gradeDictation, normalizeWords, type DictationGrade } from '../lib/listeningRules';
import type { SentenceWord } from '../lib/phonemeScore';
import { speakText, stopSpeaking } from '../lib/tts';
import { type SampleLevel, type VideoSample, VIDEO_SAMPLES } from '../data/videoSamples';
import { playCorrect, playWrong } from '../lib/sfx';
import { KARAOKE_HIT, karaokeQueue, type KaraokeSummary, type KaraokeTake, scoreAlong, summarize, turnLimitMs } from '../lib/karaoke';
import { finishPlanTask } from '../hooks/useCourse';

// Video shadowing: paste a YouTube link — a song, a film scene, a talk — and
// practise it a caption line at a time. A line plays and the video pauses at
// its end; you say it back, and the try is graded the way the world's
// Shadowing stall grades one (word by word against the line, and sound by
// sound where the device can score pronunciation).
//
// Captions come from YouTube through the `captions` function. When it can't
// get them — no English track, or YouTube refusing the server — the learner
// pastes subtitles (.srt / .vtt) instead and they're parsed here.
//
// `?v=<id>` is the video, so a link to this page opens it again.
//
// Karaoke sings the whole song, with a score at the end (lib/karaoke), in
// one of two ways:
// - line by line, hands-free: a line plays, the video pauses, the mic opens
//   by itself and closes when you stop singing, and the next line plays.
//   With the music stopped the mic hears only you, even on speakers;
// - sing along: the song plays straight through and one recording runs the
//   whole time — with headphones on, or the mic hears the record's singer.
//   The transcript is lined up with the lyrics when the song ends.

interface Source {
  id: string;
  title: string;
  lines: CaptionLine[];
  track: CaptionTrack | null;
}

const RECENT_KEY = 'voca.videoShadow.recent';
const RECENT_MAX = 6;
const SPEEDS = [0.5, 0.75, 1];

type Mode = 'practice' | 'line' | 'along';
const MODE_PARAM: Record<string, Mode> = { karaoke: 'line', along: 'along' };
/** A long film line said slowly. */
const MAX_LINE_MS = 20_000;

/** A karaoke turn ends this long after the singing stops… */
const KARAOKE_SILENCE = { quietMs: 1400, noVoiceMs: 6000 };
/** …and the next line plays after a beat to see the score. */
const KARAOKE_BEAT_MS = 700;

const BEST_KEY = 'voca.karaoke.best';
function readBest(id: string): number | null {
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

type Recent = { id: string; title: string };
function readRecent(): Recent[] {
  try {
    const v = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((r) => typeof r?.id === 'string').slice(0, RECENT_MAX) : [];
  } catch {
    return [];
  }
}
function remember(r: Recent) {
  try {
    const list = [r, ...readRecent().filter((x) => x.id !== r.id)].slice(0, RECENT_MAX);
    localStorage.setItem(RECENT_KEY, JSON.stringify(list));
  } catch { /* private mode */ }
}

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const btn = 'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-border bg-bg-tertiary text-text-secondary hover:text-text-primary disabled:opacity-50 transition-all cursor-pointer';
const primary = 'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border-2 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed bg-accent-orange text-bg-primary border-accent-orange hover:bg-accent-orange/90';

/** `onTitle`: the open video's title for the page's breadcrumb, null on the list. */
export function VideoShadowTab({ onTitle }: { onTitle?: (title: string | null) => void }) {
  const intl = useIntl();
  const [searchParams, setSearchParams] = useSearchParams();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  /** Why there are no lines yet — shown above the paste box. */
  const [problem, setProblem] = useState<string | null>(null);
  const [source, setSource] = useState<Source | null>(null);
  const [pasting, setPasting] = useState(false);
  const [recent, setRecent] = useState(readRecent);
  const abortRef = useRef<AbortController | null>(null);

  // The URL says which video is open (`?v=`), so Back returns to the list
  // and the breadcrumb's link closes it — opening one is a navigation.
  const openId = searchParams.get('v');
  // `?mode=` opens a song straight on its karaoke or sing-along tab.
  const startMode = MODE_PARAM[searchParams.get('mode') ?? ''] ?? 'practice';
  const open = (raw: string, mode?: Exclude<Mode, 'practice'>) => {
    const id = youtubeId(raw);
    if (!id) { setProblem(intl.formatMessage({ id: 'speaking.videoBadLink' })); return; }
    setInput(`https://youtu.be/${id}`);
    setSearchParams(mode ? { v: id, mode: mode === 'line' ? 'karaoke' : 'along' } : { v: id });
  };

  const fetchFor = useCallback(async (id: string) => {
    abortRef.current?.abort();
    const ac = new AbortController();
    abortRef.current = ac;
    // A sample's or a recent video's title is known before YouTube answers —
    // and stays when it doesn't.
    const sample = VIDEO_SAMPLES.find((v) => v.id === id);
    const known = (sample ? `${sample.by} – ${sample.title}` : '') || readRecent().find((r) => r.id === id)?.title || '';
    setLoading(true);
    setProblem(null);
    setPasting(false);
    setSource({ id, title: known, lines: [], track: null });
    try {
      const res = await getCaptions(id, 'en', ac.signal);
      if (ac.signal.aborted) return;
      const title = res.video.title || known;
      setSource({ id, title, lines: res.lines, track: res.track });
      if (title) { remember({ id, title }); setRecent(readRecent()); }
      if (!res.lines.length) {
        setProblem(intl.formatMessage({ id: 'speaking.videoNoCaptions' }));
        setPasting(true);
      }
    } catch (err) {
      if (ac.signal.aborted) return;
      setProblem(err instanceof ApiError && err.status !== 500
        ? err.message
        : intl.formatMessage({ id: 'speaking.videoFetchFailed' }));
      setPasting(true);
    } finally {
      if (!ac.signal.aborted) setLoading(false);
    }
  }, [intl]);

  // Follow the URL: a new ?v= loads that video, none goes back to the list.
  const id = openId && youtubeId(openId);
  useEffect(() => {
    if (id) { void fetchFor(id); return () => abortRef.current?.abort(); }
    abortRef.current?.abort();
    // Resetting to the list is what a URL without ?v= means.
    setSource(null);
    setLoading(false);
    setPasting(false);
  }, [id, fetchFor]);

  useEffect(() => { onTitle?.(source ? source.title || '…' : null); }, [source, onTitle]);

  const usePasted = (lines: CaptionLine[]) => {
    if (!source) return;
    setSource({ ...source, lines, track: null });
    setProblem(null);
    setPasting(false);
  };

  if (!source) {
    return (
      <div>
        <p className="text-xs text-text-muted mb-3"><FormattedMessage id="speaking.videoHint" /></p>
        <form
          onSubmit={(e) => { e.preventDefault(); open(input); }}
          className="rounded-xl border-2 border-border bg-bg-card p-4 mb-4 flex flex-wrap gap-2"
        >
          <input
            value={input}
            onChange={(e) => { setInput(e.target.value); setProblem(null); }}
            placeholder={intl.formatMessage({ id: 'speaking.videoPlaceholder' })}
            inputMode="url"
            className="flex-1 min-w-0 bg-transparent border-2 border-border rounded-xl px-4 py-2.5 text-base text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-orange/60"
          />
          <button type="submit" disabled={!input.trim()} className={primary}>
            <Icon icon="lucide:clapperboard" />
            <FormattedMessage id="speaking.videoLoad" />
          </button>
          {problem && <p className="basis-full text-xs text-accent-red">{problem}</p>}
        </form>
        {recent.length > 0 && (
          <>
            <p className="text-xs font-semibold text-text-muted mb-2"><FormattedMessage id="speaking.videoRecent" /></p>
            <div className="grid gap-3 grid-cols-2 sm:grid-cols-3">
              {recent.map((r) => (
                <button
                  key={r.id}
                  onClick={() => open(r.id)}
                  className="text-left rounded-xl border border-border bg-bg-card overflow-hidden hover:border-accent-orange/50 transition-colors cursor-pointer"
                >
                  <img src={`https://i.ytimg.com/vi/${r.id}/mqdefault.jpg`} alt="" className="w-full aspect-video object-cover bg-bg-tertiary" loading="lazy" />
                  <span className="block px-2.5 py-2 text-xs font-medium text-text-secondary line-clamp-2">{r.title}</span>
                </button>
              ))}
            </div>
          </>
        )}
        <SampleShelf kind="kids" onPick={open} sing />
        <SampleShelf kind="song" onPick={open} sing />
        <SampleShelf kind="talk" onPick={open} />
      </div>
    );
  }

  return (
    <VideoPractice
      key={source.id}
      source={source}
      startMode={startMode}
      loading={loading}
      problem={problem}
      pasting={pasting}
      onPaste={() => setPasting((p) => !p)}
      onUsePasted={usePasted}
      onClose={() => setSearchParams({})}
    />
  );
}

function VideoPractice({ source, startMode, loading, problem, pasting, onPaste, onUsePasted, onClose }: {
  source: Source;
  startMode: Mode;
  loading: boolean;
  problem: string | null;
  pasting: boolean;
  onPaste: () => void;
  onUsePasted: (lines: CaptionLine[]) => void;
  onClose: () => void;
}) {
  const intl = useIntl();
  const { lines } = source;
  const [at, setAt] = useState(0);
  const [pauseEach, setPauseEach] = useState(true);
  const [rate, setRate] = useState(1);
  /** The tab picked: practise line by line, or one of the karaoke runs. */
  const [mode, setMode] = useState<Mode>(startMode);
  const [listFilter, setListFilter] = useState<'all' | 'todo'>('all');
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

  const pron = useSentenceScore();
  const recorder = useVoiceRecorder({
    maxMs: MAX_LINE_MS,
    keepAudio: true,
    // A song has instrumental breaks: only a line-by-line turn ends on quiet.
    // Singing along never does, but still watches the mic for its meter.
    stopOnSilence: !singing ? undefined : run?.mode === 'line' ? KARAOKE_SILENCE : ALONG_NEVER_QUIET,
    onAudio: (blob) => {
      // Sung, not said: the sound-by-sound score is for speech.
      if (runRef.current) return;
      const l = live.current.line;
      if (l) void pron.score(blob, l.text);
    },
    onTranscript: (text) => {
      if (runRef.current) { onTake(text); return; }
      const { line: l, at: i } = live.current;
      if (!l || !text.trim()) { setHeard(''); setGrade(null); return; }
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
  const moveTo = useCallback((i: number) => {
    if (i === live.current.at) return;
    setAt(i);
    clearTry();
  }, [clearTry]);

  const player = useYouTubePlayer(source.id, {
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
    if (live.current.recording) recorder.stop();
    moveTo(i);
    player.playSegment(l.start, stop ? l.end : null);
  }, [moveTo, player, recorder]);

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

  // The line has played: the singer's turn.
  const onLineEnd = () => {
    const r = runRef.current;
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
    clearTry();
    void recorder.start();
  }, [recording, busy, noMic, player, recorder, clearTry]);

  const togglePlay = () => (player.playing ? player.pause() : player.resume(null));

  // Keys, unless typing somewhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (e.metaKey || e.ctrlKey || e.altKey || !lines.length) return;
      if (runRef.current) {
        if (runRef.current.result) return;
        if (e.key === ' ' || e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); skipTurn(); }
        else if (e.key === 'Escape') { e.preventDefault(); stopRun(); }
        return;
      }
      if (e.key === ' ') { e.preventDefault(); toggleRecord(); }
      else if (e.key === 'r' || e.key === 'R') { e.preventDefault(); playLine(at, true); }
      else if (e.key === 'ArrowRight' || e.key === 'Enter') { e.preventDefault(); playLine(Math.min(at + 1, lines.length - 1)); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); playLine(Math.max(at - 1, 0)); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [at, lines.length, playLine, toggleRecord, skipTurn, stopRun]);

  // Keep the current line in view in the list — scrolling the list only, not the page.
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const list = listRef.current;
    const row = list?.querySelector<HTMLElement>(`[data-line="${at}"]`);
    if (!list || !row) return;
    const top = row.offsetTop - list.offsetTop;
    if (top < list.scrollTop || top + row.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTo({ top: top - list.clientHeight / 3, behavior: 'smooth' });
    }
  }, [at]);

  const tried = Object.keys(best).length;
  const passed = Object.values(best).filter((a) => a >= 90).length;
  const recordLabel = intl.formatMessage({ id: recording ? 'speaking.videoStop' : grade ? 'speaking.videoTryAgain' : 'speaking.videoSay' });
  // The tab follows a run that's going; between runs, the one picked.
  const shownMode: Mode = run ? run.mode : mode;
  const todo = lines.reduce((n, _, i) => n + ((best[i] ?? 0) < 90 ? 1 : 0), 0);
  const lineBest = best[at];
  const marks = useMemo(
    () => (line && grade ? markWords(line.text, grade, pron.state.status === 'done' ? pron.state.result.words : null) : null),
    [line, grade, pron.state],
  );
  const pickedMark = marks && picked !== null ? marks[picked] : null;

  const pickMode = (m: Mode) => {
    if (singing) return;
    setRun(null);
    setMode(m);
  };

  const MODES: { id: Mode; labelId: string; icon: string }[] = [
    { id: 'practice', labelId: 'speaking.videoModePractice', icon: 'lucide:mic' },
    { id: 'line', labelId: 'speaking.videoModeKaraoke', icon: 'lucide:list-music' },
    { id: 'along', labelId: 'speaking.karaokeAlongMode', icon: 'lucide:headphones' },
  ];

  return (
    <div>
      {/* The video's own header: what it is, how far you've got, and the two
          ways out — other captions, other videos. */}
      <header className="flex flex-wrap items-center gap-3 mb-4">
        <div className="flex-1 basis-72 min-w-0 flex items-start gap-3">
          <button
            onClick={onClose}
            aria-label={intl.formatMessage({ id: 'speaking.videoChange' })}
            title={intl.formatMessage({ id: 'speaking.videoChange' })}
            className="shrink-0 mt-0.5 w-9 h-9 rounded-full flex items-center justify-center border-2 border-border bg-bg-card text-text-secondary hover:text-text-primary hover:border-accent-orange/50 transition-colors cursor-pointer"
          >
            <Icon icon="lucide:arrow-left" />
          </button>
          <div className="min-w-0">
            <h1 className="text-2xl font-display font-black text-text-primary leading-tight line-clamp-2">{source.title || '…'}</h1>
            {/* Pasting is the fix for captions that are missing or wrong, so it
                sits beside what the captions are, not among the page's actions. */}
            <p className="mt-0.5 text-xs text-text-secondary">
              {lines.length > 0 && (
                <>
                  <FormattedMessage id="speaking.videoLineCount" values={{ count: lines.length }} />
                  {' · '}
                  <FormattedMessage id={!source.track ? 'speaking.videoCaptionsPasted' : source.track.auto ? 'speaking.videoCaptionsAuto' : 'speaking.videoCaptionsOwn'} />
                  {' · '}
                </>
              )}
              <button onClick={onPaste} className="font-bold text-accent-cyan hover:underline cursor-pointer">
                <FormattedMessage id="speaking.videoUseOwn" />
              </button>
            </p>
          </div>
        </div>
        {lines.length > 0 && (
          <div
            className="w-52 rounded-xl border-2 border-border bg-bg-card px-3.5 py-2.5"
            title={intl.formatMessage({ id: 'speaking.videoTally' }, { passed, tried })}
          >
            <div className="flex justify-between text-xs font-extrabold tabular-nums">
              <span className="text-text-primary"><FormattedMessage id="speaking.videoTried" values={{ tried, total: lines.length }} /></span>
              <span className="text-accent-green"><FormattedMessage id="speaking.videoPassed" values={{ passed }} /></span>
            </div>
            <div className="flex h-2 mt-1.5 rounded-full overflow-hidden bg-bg-tertiary">
              <span className="bg-accent-green" style={{ width: `${(passed / lines.length) * 100}%` }} />
              <span className="bg-accent-orange" style={{ width: `${((tried - passed) / lines.length) * 100}%` }} />
            </div>
          </div>
        )}
      </header>

      {lines.length > 0 && (
        <div role="tablist" aria-label={intl.formatMessage({ id: 'speaking.videoModes' })} className="inline-flex flex-wrap gap-1 p-1 mb-4 rounded-xl bg-border/60">
          {MODES.map((m) => {
            const on = shownMode === m.id;
            const off = m.id !== 'practice' && (noMic || player.status !== 'ready');
            return (
              <button
                key={m.id}
                role="tab"
                aria-selected={on}
                onClick={() => pickMode(m.id)}
                disabled={off || (singing && !on)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-default ${
                  on ? 'bg-bg-card text-text-primary font-extrabold shadow-sm' : 'text-text-secondary font-bold hover:text-text-primary'
                }`}
              >
                <Icon icon={m.icon} className={on ? 'text-accent-orange' : ''} />
                <FormattedMessage id={m.labelId} />
              </button>
            );
          })}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
        <div className="min-w-0">
          {/* The line being practised sits on the picture as a subtitle, so
              the eyes stay in one place. Above YouTube's own control bar, and
              never in the way of a click. */}
          <div className={`relative overflow-hidden bg-black aspect-video ${line && !run && mode === 'practice' ? 'rounded-t-2xl' : 'rounded-2xl'}`}>
            <div className="absolute inset-0 [&_iframe]:absolute [&_iframe]:inset-0 [&_iframe]:w-full [&_iframe]:h-full" ref={player.hostRef}>
              {player.status === 'error' && (
                <p className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-white/80">
                  <FormattedMessage id="speaking.videoPlayerError" />
                </p>
              )}
            </div>
            {line && !run && player.status !== 'error' && (
              <div className="pointer-events-none absolute inset-x-0 bottom-12 flex justify-center px-6">
                <span className="max-w-[90%] px-3 py-1.5 rounded-lg bg-black/70 text-white text-base sm:text-lg font-bold text-center leading-snug">
                  {line.text}
                </span>
              </div>
            )}
          </div>

          {pasting && <PasteCaptions videoId={source.id} problem={problem} onUse={onUsePasted} />}
          {loading && (
            <p className="mt-4 flex items-center gap-2 text-sm text-text-muted">
              <span className="w-4 h-4 rounded-full border-2 border-accent-orange/30 border-t-accent-orange animate-spin" />
              <FormattedMessage id="speaking.videoLoading" />
            </p>
          )}

          {!run && mode !== 'practice' && lines.length > 0 && (
            <KaraokeStart
              mode={mode}
              ready={player.status === 'ready'}
              onStart={() => (mode === 'along' ? void startAlong() : startRun(karaokeQueue(lines)))}
            />
          )}
          {run && !run.result && (
            <KaraokeStage
              mode={run.mode}
              lines={lines}
              queue={run.queue}
              pos={run.mode === 'along' ? alongPos(run.queue, at) : run.pos}
              step={(run.step === 'sing' || run.stoppedAt !== null) && recorder.phase === 'thinking' ? 'check' : run.step}
              level={recorder.level}
              heard={recorder.live}
              modelProgress={recorder.modelProgress}
              last={run.last}
              score={run.takes.length ? summarize(run.takes).score : null}
              onSkip={skipTurn}
              onStop={stopRun}
              onResume={resumeRun}
            />
          )}
          {run?.result && (
            <KaraokeResult
              summary={run.result.summary}
              lines={lines}
              best={run.result.best}
              newBest={run.result.newBest}
              onRetryHardest={() => startRun(run.result!.summary.hardest.map((t) => t.index).sort((a, b) => a - b))}
              onAgain={() => (run.mode === 'along' ? void startAlong() : startRun(karaokeQueue(lines)))}
              onBack={() => { setRun(null); setMode('practice'); }}
            />
          )}

          {/* Everything for the line in one dock under the video: the line
              (each word marked once it's been tried), the score, and the
              controls to hear it, move on and say it. */}
          {line && !run && mode === 'practice' && (
            <section className="rounded-b-2xl border-[3px] border-t-0 border-border bg-bg-card p-4 sm:p-5">
              <div className="flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-text-muted mb-1.5">
                    <FormattedMessage id="speaking.videoLineOf" values={{ n: at + 1, total: lines.length }} /> · {clock(line.start)}
                  </p>
                  {marks ? (
                    <p className="flex flex-wrap gap-1.5 text-lg sm:text-xl font-bold leading-snug">
                      {marks.map((m, i) => (
                        <button
                          key={i}
                          onClick={() => {
                            // With its sounds scored a word opens to show them; without, it's just said.
                            if (m.sounds) setPicked(picked === i ? null : i);
                            else { stopSpeaking(); void speakText(m.text); }
                          }}
                          aria-expanded={m.sounds ? picked === i : undefined}
                          title={intl.formatMessage({ id: `speaking.videoWord.${m.mark}` })}
                          className={`px-1.5 rounded-md cursor-pointer ${MARK[m.mark]} ${picked === i ? 'ring-2 ring-accent-cyan' : ''}`}
                        >
                          {m.text}
                        </button>
                      ))}
                    </p>
                  ) : (
                    <p className="text-lg sm:text-xl leading-snug text-text-primary font-bold">{line.text}</p>
                  )}
                  {heard && (
                    <p className="mt-2 text-xs text-text-secondary">
                      <span className="font-bold text-text-primary mr-1"><FormattedMessage id="speaking.videoHeard" /></span>“{heard}”
                      {marks && (
                        <span className="ml-1">
                          <FormattedMessage id={pron.state.status === 'done' ? 'speaking.videoTapWordSounds' : 'speaking.videoHearWord'} />
                        </span>
                      )}
                    </p>
                  )}
                  {pron.state.status === 'working' && grade && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-[11px] text-text-muted">
                      <span className="w-3 h-3 rounded-full border-2 border-accent-cyan/30 border-t-accent-cyan animate-spin" />
                      <FormattedMessage id="pron.checking" />
                    </p>
                  )}
                </div>
                <ScoreRing score={grade?.accuracy ?? null} best={lineBest} />
              </div>

              {pickedMark?.sounds && (
                <WordSounds
                  key={picked}
                  word={pickedMark.sounds}
                  onHearWord={(w) => { stopSpeaking(); void speakText(w); }}
                  className="mt-3"
                />
              )}

              {noMic && <p className="mt-3 text-xs text-text-muted"><FormattedMessage id="speaking.videoNoMic" /></p>}
              {recording && recorder.live && <p className="mt-3 text-sm text-text-secondary italic">“{recorder.live}”</p>}
              {recorder.phase === 'thinking' && (
                <p className="mt-3 text-xs text-text-muted">
                  {recorder.modelProgress > 0 && recorder.modelProgress < 100
                    ? intl.formatMessage({ id: 'games.speakPreparingModel' }, { pct: Math.round(recorder.modelProgress) })
                    : intl.formatMessage({ id: 'games.speakChecking' })}
                </p>
              )}

              <div className="mt-4 pt-4 border-t-2 border-border/60 flex flex-wrap items-center gap-2">
                <IconButton icon="lucide:skip-back" label={intl.formatMessage({ id: 'speaking.videoPrev' })} onClick={() => playLine(Math.max(at - 1, 0))} disabled={at === 0} />
                <IconButton icon="lucide:rotate-ccw" label={intl.formatMessage({ id: 'speaking.videoReplay' })} onClick={() => playLine(at, true)} />
                <IconButton icon={player.playing ? 'lucide:pause' : 'lucide:play'} label={intl.formatMessage({ id: player.playing ? 'speaking.pause' : 'speaking.play' })} onClick={togglePlay} />
                <IconButton icon="lucide:skip-forward" label={intl.formatMessage({ id: 'speaking.videoNext' })} onClick={() => playLine(Math.min(at + 1, lines.length - 1))} disabled={at >= lines.length - 1} />
                {recorder.audioUrl && !recording && !busy && <PlayButton url={recorder.audioUrl} />}

                <div role="radiogroup" aria-label={intl.formatMessage({ id: 'speaking.speed' })} className="flex gap-0.5 p-0.5 rounded-lg bg-bg-tertiary sm:ml-2">
                  {SPEEDS.map((v) => (
                    <button
                      key={v}
                      role="radio"
                      aria-checked={rate === v}
                      onClick={() => setRate(v)}
                      className={`px-2 py-1 rounded-md text-xs font-bold tabular-nums cursor-pointer ${rate === v ? 'bg-bg-card text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary'}`}
                    >
                      {v}×
                    </button>
                  ))}
                </div>
                <label className="flex items-center gap-2 text-xs font-bold text-text-secondary cursor-pointer select-none sm:ml-2">
                  <input type="checkbox" className="sr-only" checked={pauseEach} onChange={(e) => setPauseEach(e.target.checked)} />
                  <ToggleSwitch checked={pauseEach} color="bg-accent-orange" />
                  <FormattedMessage id="speaking.videoPauseEach" />
                </label>

                {!noMic && (
                  <button
                    onClick={toggleRecord}
                    disabled={busy}
                    aria-label={recordLabel}
                    className={`btn-3d ml-auto flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-extrabold transition-all cursor-pointer disabled:opacity-60 ${recording
                      ? 'bg-accent-red text-white'
                      : 'bg-accent-orange text-white hover:bg-accent-orange/90'}`}
                  >
                    {busy
                      ? <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                      : <Icon icon={recording ? 'lucide:square' : 'lucide:mic'} />}
                    {recordLabel}
                    <span className="px-1.5 rounded bg-white/20 text-[10px] font-bold max-sm:hidden">␣</span>
                  </button>
                )}
              </div>
              <p className="mt-3 text-[11px] text-text-muted max-sm:hidden"><FormattedMessage id="speaking.videoKeys" /></p>
            </section>
          )}
        </div>

        {lines.length > 0 && (
          <section className="rounded-2xl border-[3px] border-border bg-bg-card overflow-hidden flex flex-col lg:max-h-[calc(100vh-10rem)]">
            <div className="flex items-center justify-between gap-2 px-4 py-3 border-b-2 border-border/60">
              <h2 className="text-sm font-display font-extrabold text-text-primary"><FormattedMessage id="speaking.videoLines" /></h2>
              <div role="radiogroup" aria-label={intl.formatMessage({ id: 'speaking.videoLines' })} className="flex gap-0.5 p-0.5 rounded-full bg-bg-tertiary">
                {(['all', 'todo'] as const).map((f) => (
                  <button
                    key={f}
                    role="radio"
                    aria-checked={listFilter === f}
                    onClick={() => setListFilter(f)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer ${listFilter === f ? 'bg-bg-card text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary'}`}
                  >
                    {f === 'all'
                      ? <FormattedMessage id="speaking.videoFilterAll" />
                      : <FormattedMessage id="speaking.videoFilterTodo" values={{ count: todo }} />}
                  </button>
                ))}
              </div>
            </div>
            <div ref={listRef} className="relative p-1.5 max-h-[32rem] lg:max-h-none lg:flex-1 overflow-y-auto">
              {lines.map((l, i) => {
                const score = best[i];
                // "To practise" hides what's passed — but never the line you're on.
                if (listFilter === 'todo' && (score ?? 0) >= 90 && i !== at) return null;
                const current = i === at;
                return (
                  <button
                    key={i}
                    data-line={i}
                    onClick={() => playLine(i)}
                    disabled={singing}
                    className={`w-full text-left flex items-start gap-2.5 px-2.5 py-2 rounded-lg transition-colors cursor-pointer disabled:cursor-default ${current
                      ? 'bg-accent-orange/10 ring-2 ring-inset ring-accent-orange'
                      : 'hover:bg-bg-tertiary/60'}`}
                  >
                    <span className="shrink-0 w-9 text-[11px] tabular-nums text-text-muted pt-0.5">{clock(l.start)}</span>
                    <span className={`flex-1 leading-snug ${current ? 'text-[15px] font-bold text-text-primary' : `text-sm ${score === undefined ? 'text-text-secondary' : 'text-text-primary'}`}`}>{l.text}</span>
                    <span
                      className={`shrink-0 min-w-8 px-1.5 py-0.5 rounded-full text-center text-[11px] font-extrabold tabular-nums ${
                        score === undefined ? 'text-text-muted/60'
                        : score >= 90 ? 'bg-accent-green/15 text-accent-green'
                        : score >= 60 ? 'bg-accent-orange/15 text-accent-orange'
                        : 'bg-accent-red/15 text-accent-red'
                      }`}
                    >
                      {score === undefined ? '—' : score}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

type Mark = 'ok' | 'off' | 'missed';

const MARK: Record<Mark, string> = {
  ok: 'bg-accent-green/10 text-accent-green',
  off: 'bg-accent-orange/10 text-accent-orange',
  missed: 'bg-accent-red/10 text-accent-red underline decoration-wavy underline-offset-4',
};

/**
 * The line's words as written, each marked from the two checks of a try: the
 * transcript (was the word heard at all?) and, where the device scores sounds,
 * how it was said. One mark per word, so the line reads as a single diff
 * instead of two scored copies of it. `sounds` is the word's sound-by-sound
 * score, for the detail a tap opens.
 */
function markWords(text: string, grade: DictationGrade, scored: SentenceWord[] | null) {
  // Caption tokens keep their case and punctuation; the grade's words are
  // normalised. Pair them in order, skipping tokens that normalise to nothing
  // ("—"). If a token splits in two ("3:30"), fall back to the grade's words.
  const raw = text.split(/\s+/).filter((t) => normalizeWords(t).length > 0);
  const display = raw.length === grade.words.length && raw.every((t) => normalizeWords(t).length === 1) ? raw : grade.words.map((w) => w.word);
  let k = 0;
  return grade.words.map((g, i) => {
    // The sound scorer splits the same caption; match by word, in order.
    let sounds: SentenceWord | undefined;
    if (scored) {
      for (let j = k; j < scored.length; j++) {
        if (normalizeWords(scored[j].text)[0] === g.word) { sounds = scored[j]; k = j + 1; break; }
      }
    }
    const mark: Mark = !g.ok || sounds?.missing ? 'missed' : sounds && sounds.status !== 'good' ? 'off' : 'ok';
    return { text: display[i], mark, sounds: sounds?.phones.length ? sounds : undefined };
  });
}

/**
 * The line's score as a ring, always in the dock: the try just made, with
 * the line's best under it — or, before a try, the best so far on its own.
 */
function ScoreRing({ score, best }: { score: number | null; best: number | undefined }) {
  const intl = useIntl();
  const shown = score ?? best ?? null;
  const tone = shown === null ? 'var(--color-text-muted)'
    : shown >= 90 ? 'var(--color-accent-green)' : shown >= 60 ? 'var(--color-accent-orange)' : 'var(--color-accent-red)';
  const fill = shown ?? 0;
  return (
    <div
      role="img"
      aria-label={shown === null
        ? intl.formatMessage({ id: 'speaking.videoNotTried' })
        : intl.formatMessage({ id: 'speaking.videoScore' }, { score: shown })}
      className="shrink-0 w-[76px] h-[76px] rounded-full flex items-center justify-center"
      style={{ background: `conic-gradient(${tone} 0 ${fill}%, var(--color-border) ${fill}% 100%)` }}
    >
      <div className="w-[60px] h-[60px] rounded-full bg-bg-card flex flex-col items-center justify-center">
        <span className="text-xl font-display font-black leading-none tabular-nums" style={{ color: tone }}>{shown ?? '—'}</span>
        <span className="text-[10px] font-bold text-text-muted tabular-nums">
          {score !== null && best !== undefined
            ? <FormattedMessage id="speaking.videoBestScore" values={{ score: best }} />
            : <FormattedMessage id={shown === null ? 'speaking.videoNoTry' : 'speaking.videoBestLabel'} />}
        </span>
      </div>
    </div>
  );
}

/** A karaoke tab before it starts: what the mode does, and the way in. */
function KaraokeStart({ mode, ready, onStart }: { mode: Exclude<Mode, 'practice'>; ready: boolean; onStart: () => void }) {
  const along = mode === 'along';
  return (
    <section className="mt-4 rounded-2xl border-[3px] border-border bg-bg-card p-5 flex flex-wrap items-center gap-4">
      <Icon icon={along ? 'lucide:headphones' : 'lucide:list-music'} className={`text-3xl shrink-0 ${along ? 'text-accent-cyan' : 'text-accent-orange'}`} />
      <div className="flex-1 min-w-48">
        <p className="text-base font-display font-extrabold text-text-primary">
          <FormattedMessage id={along ? 'speaking.karaokeAlongMode' : 'speaking.videoModeKaraoke'} />
        </p>
        <p className="text-sm text-text-secondary mt-0.5">
          <FormattedMessage id={along ? 'speaking.karaokeAlongModeHint' : 'speaking.karaokeLineModeHint'} />
        </p>
      </div>
      <button onClick={onStart} disabled={!ready} className={primary}>
        <Icon icon="lucide:play" />
        <FormattedMessage id={along ? 'speaking.karaokeStartAlong' : 'speaking.karaokeStartLine'} />
      </button>
    </section>
  );
}

const LEVEL_TONE: Record<SampleLevel, string> = {
  easy: 'bg-accent-green/15 text-accent-green',
  medium: 'bg-accent-orange/15 text-accent-orange',
  hard: 'bg-accent-red/15 text-accent-red',
};

const SHELF: Record<VideoSample['kind'], { icon: string; label: string }> = {
  kids: { icon: 'lucide:baby', label: 'speaking.videoKids' },
  song: { icon: 'lucide:music', label: 'speaking.videoSongs' },
  talk: { icon: 'lucide:mic-vocal', label: 'speaking.videoTalks' },
};

/**
 * One row of samples — kids' songs, songs or talks — easiest first. A song's
 * card also starts karaoke or a sing-along straight away, and shows its best.
 */
function SampleShelf({ kind, onPick, sing = false }: {
  kind: VideoSample['kind'];
  onPick: (id: string, mode?: Exclude<Mode, 'practice'>) => void;
  sing?: boolean;
}) {
  const samples = VIDEO_SAMPLES.filter((v) => v.kind === kind);
  const singBtn = 'flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-bold border border-border text-text-secondary hover:text-text-primary hover:border-accent-orange/50 transition-colors cursor-pointer';
  return (
    <section className="mt-6">
      <h3 className="flex items-center gap-1.5 text-xs font-semibold text-text-muted mb-2">
        <Icon icon={SHELF[kind].icon} />
        <FormattedMessage id={SHELF[kind].label} />
      </h3>
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
        {samples.map((v) => {
          const best = sing ? readBest(v.id) : null;
          return (
            <div key={v.id} className="flex flex-col rounded-xl border border-border bg-bg-card overflow-hidden hover:border-accent-orange/50 transition-colors">
              <button onClick={() => onPick(v.id)} className="text-left cursor-pointer">
                <span className="relative block">
                  <img src={`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`} alt="" className="w-full aspect-video object-cover bg-bg-tertiary" loading="lazy" />
                  <span className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold backdrop-blur-sm ${LEVEL_TONE[v.level]}`}>
                    <FormattedMessage id={`speaking.videoLevel.${v.level}`} />
                  </span>
                  {best !== null && (
                    <span className="absolute top-1.5 right-1.5 flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/60 text-white text-[10px] font-bold tabular-nums">
                      <Icon icon="lucide:trophy" className="text-accent-yellow" />{best}%
                    </span>
                  )}
                </span>
                <span className="block px-2.5 pt-2 text-xs font-semibold text-text-primary line-clamp-2">{v.title}</span>
                <span className="block px-2.5 pb-2 text-[11px] text-text-muted truncate">{v.by}</span>
              </button>
              {sing && (
                <div className="mt-auto flex gap-1.5 px-2.5 pb-2.5">
                  <button onClick={() => onPick(v.id, 'line')} className={singBtn}>
                    <Icon icon="lucide:list-music" className="text-accent-orange" /><FormattedMessage id="speaking.videoModeKaraoke" />
                  </button>
                  <button onClick={() => onPick(v.id, 'along')} className={singBtn}>
                    <Icon icon="lucide:headphones" className="text-accent-cyan" /><FormattedMessage id="speaking.karaokeAlongMode" />
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

/** Where the song has got to in a sing-along: the last sung line at or before `at`. */
function alongPos(queue: number[], at: number): number {
  let pos = 0;
  for (let k = 0; k < queue.length && queue[k] <= at; k++) pos = k;
  return pos;
}

function IconButton({ icon, label, onClick, disabled }: { icon: string; label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className="w-10 h-10 rounded-full flex items-center justify-center border-2 border-border bg-bg-tertiary text-text-secondary hover:text-text-primary disabled:opacity-40 transition-all cursor-pointer"
    >
      <Icon icon={icon} className="text-base" />
    </button>
  );
}

/**
 * Captions the learner brings: a transcript copied from YouTube's own panel,
 * or an .srt / .vtt file. For when the server can't get them itself.
 */
function PasteCaptions({ videoId, problem, onUse }: { videoId: string; problem: string | null; onUse: (lines: CaptionLine[]) => void }) {
  const intl = useIntl();
  const [text, setText] = useState('');
  const [bad, setBad] = useState(false);
  const parsed = useMemo(() => (text.trim() ? parseSubtitles(text) : []), [text]);

  const use = () => {
    if (!parsed.length) { setBad(true); return; }
    onUse(parsed);
  };
  const openFile = async (file: File | undefined) => {
    if (!file) return;
    // Subtitle files are small; anything past this isn't one.
    setText((await file.slice(0, 2_000_000).text()));
    setBad(false);
  };

  return (
    <div className="mt-4 rounded-xl border-2 border-border bg-bg-card p-4">
      {problem && <p className="text-sm text-accent-orange mb-2">{problem}</p>}
      <p className="text-xs text-text-muted mb-2"><FormattedMessage id="speaking.videoPasteHint" /></p>
      <TextareaAutosize
        value={text}
        onChange={(e) => { setText(e.target.value); setBad(false); }}
        placeholder={intl.formatMessage({ id: 'speaking.videoPastePlaceholder' })}
        minRows={4}
        maxRows={12}
        className="w-full bg-transparent border-2 border-border rounded-xl px-3 py-2.5 text-sm font-mono text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent-orange/60 resize-none"
      />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button onClick={use} disabled={!text.trim()} className={primary}>
          <Icon icon="lucide:check" /><FormattedMessage id="speaking.videoUseCaptions" values={{ count: parsed.length }} />
        </button>
        <a href={`https://www.youtube.com/watch?v=${videoId}`} target="_blank" rel="noreferrer" className={btn}>
          <Icon icon="lucide:external-link" /><FormattedMessage id="speaking.videoOpenYouTube" />
        </a>
        <label className={btn}>
          <Icon icon="lucide:file-up" /><FormattedMessage id="speaking.videoOpenFile" />
          <input type="file" accept=".srt,.vtt,text/vtt,application/x-subrip" className="sr-only" onChange={(e) => void openFile(e.target.files?.[0])} />
        </label>
        {bad && <span className="text-xs text-accent-red"><FormattedMessage id="speaking.videoPasteBad" /></span>}
      </div>
    </div>
  );
}
