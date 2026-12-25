import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import TextareaAutosize from 'react-textarea-autosize';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { ToggleSwitch } from './ToggleSwitch';
import { PlayButton } from './pronunciation/parts';
import { KaraokeResult, KaraokeStage } from './KaraokePanel';
import { WordSounds } from './pronunciation/SentenceScore';
import { useVideoPractice, type VideoMode, readBest } from '../hooks/useVideoPractice';
import { useVideoSource, type VideoSource } from '../hooks/useVideoSource';
import { type CaptionLine, parseSubtitles, youtubeId } from '../lib/captions';
import { normalizeWords, type DictationGrade } from '../lib/listeningRules';
import type { SentenceWord } from '../lib/phonemeScore';
import { useWordIpa } from '../hooks/useWordIpa';
import { IpaText, IpaWord } from './IpaText';
import { speakText, stopSpeaking } from '../lib/tts';
import { type SampleLevel, type VideoSample, VIDEO_SAMPLES } from '../data/videoSamples';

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
// The practice itself — player, mic, karaoke — is hooks/useVideoPractice; the
// world's TV (worldgames/TvSingAlong) plays through the same one.

const SPEEDS = [0.5, 0.75, 1];

const MODE_PARAM: Record<string, VideoMode> = { karaoke: 'line', along: 'along' };

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

const btn = 'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-border bg-bg-tertiary text-text-secondary hover:text-text-primary disabled:opacity-50 transition-all cursor-pointer';
const primary = 'flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border-2 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed bg-accent-orange text-bg-primary border-accent-orange hover:bg-accent-orange/90';

/** `onTitle`: the open video's title for the page's breadcrumb, null on the list. */
export function VideoShadowTab({ onTitle }: { onTitle?: (title: string | null) => void }) {
  const intl = useIntl();
  const [searchParams, setSearchParams] = useSearchParams();
  const [input, setInput] = useState('');
  const { source, loading, problem, setProblem, pasting, setPasting, recent, load, close, takePasted } = useVideoSource();

  // The URL says which video is open (`?v=`), so Back returns to the list
  // and the breadcrumb's link closes it — opening one is a navigation.
  const openId = searchParams.get('v');
  // `?mode=` opens a song straight on its karaoke or sing-along tab.
  const startMode = MODE_PARAM[searchParams.get('mode') ?? ''] ?? 'practice';
  const open = (raw: string, mode?: Exclude<VideoMode, 'practice'>) => {
    const id = youtubeId(raw);
    if (!id) { setProblem(intl.formatMessage({ id: 'speaking.videoBadLink' })); return; }
    setInput(`https://youtu.be/${id}`);
    setSearchParams(mode ? { v: id, mode: mode === 'line' ? 'karaoke' : 'along' } : { v: id });
  };

  // Follow the URL: a new ?v= loads that video, none goes back to the list.
  const id = openId && youtubeId(openId);
  useEffect(() => { if (id) void load(id); else close(); }, [id, load, close]);

  useEffect(() => { onTitle?.(source ? source.title || '…' : null); }, [source, onTitle]);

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
      onUsePasted={takePasted}
      onClose={() => setSearchParams({})}
    />
  );
}

function VideoPractice({ source, startMode, loading, problem, pasting, onPaste, onUsePasted, onClose }: {
  source: VideoSource;
  startMode: VideoMode;
  loading: boolean;
  problem: string | null;
  pasting: boolean;
  onPaste: () => void;
  onUsePasted: (lines: CaptionLine[]) => void;
  onClose: () => void;
}) {
  const intl = useIntl();
  const [listFilter, setListFilter] = useState<'all' | 'todo'>('all');
  const {
    lines, line, at, mode, setMode, rate, setRate, pauseEach, setPauseEach,
    grade, heard, picked, setPicked, best,
    screenRef, player, togglePlay, playLine,
    recorder, recording, busy, noMic, toggleRecord, pron,
    run, stage, singing, sing, startRun, skipTurn, stopRun, resumeRun, clearRun,
  } = useVideoPractice(source, { startMode });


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
  const shownMode: VideoMode = run ? run.mode : mode;
  const todo = lines.reduce((n, _, i) => n + ((best[i] ?? 0) < 90 ? 1 : 0), 0);
  const lineBest = best[at];
  const marks = useMemo(
    () => (line && grade ? markWords(line.text, grade, pron.state.status === 'done' ? pron.state.result.words : null) : null),
    [line, grade, pron.state],
  );
  // Marked words are laid out one by one; theirs lines up only where each is a word as written.
  const lineIpa = useWordIpa(line?.text ?? '')?.flat();
  const markIpa = marks && lineIpa?.length === marks.length ? lineIpa : null;
  const pickedMark = marks && picked !== null ? marks[picked] : null;

  const pickMode = (m: VideoMode) => {
    if (singing) return;
    clearRun();
    setMode(m);
  };

  const MODES: { id: VideoMode; labelId: string; icon: string }[] = [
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
            <div className="absolute inset-0 [&_iframe]:absolute [&_iframe]:inset-0 [&_iframe]:w-full [&_iframe]:h-full" ref={screenRef}>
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
              onStart={() => sing(mode)}
            />
          )}
          {run && stage && !run.result && (
            <KaraokeStage
              mode={run.mode}
              lines={lines}
              queue={run.queue}
              pos={stage.pos}
              step={stage.step}
              level={recorder.level}
              heard={recorder.live}
              modelProgress={recorder.modelProgress}
              last={run.last}
              score={stage.score}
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
              onAgain={() => sing(run.mode)}
              onBack={() => { clearRun(); setMode('practice'); }}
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
                          {markIpa ? <IpaWord word={m.text} ipa={markIpa[i].ipa} /> : m.text}
                        </button>
                      ))}
                    </p>
                  ) : (
                    <p className="text-lg sm:text-xl leading-snug text-text-primary font-bold"><IpaText text={line.text} /></p>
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
  // ("..."). If the two don't line up, fall back to the grade's words.
  const raw = text.split(/\s+/).filter((t) => normalizeWords(t).length > 0);
  const display = raw.length === grade.words.length && raw.every((t) => normalizeWords(t).length === 1) ? raw : grade.words.map((w) => w.word);
  let k = 0;
  return grade.words.map((g, i) => {
    // The sound scorer splits the same caption; match by word, in order.
    let sounds: SentenceWord | undefined;
    if (scored) {
      for (let j = k; j < scored.length; j++) {
        if (normalizeWords(scored[j].text)[0] === normalizeWords(g.word)[0]) { sounds = scored[j]; k = j + 1; break; }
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
function KaraokeStart({ mode, ready, onStart }: { mode: Exclude<VideoMode, 'practice'>; ready: boolean; onStart: () => void }) {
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

/** A shelf's cards before "Show all": two rows on a wide screen. */
const SHELF_SHORT = 8;

/**
 * One shelf of samples — kids' songs, songs or talks — easiest first. A song's
 * card also starts karaoke or a sing-along straight away, and shows its best.
 */
function SampleShelf({ kind, onPick, sing = false }: {
  kind: VideoSample['kind'];
  onPick: (id: string, mode?: Exclude<VideoMode, 'practice'>) => void;
  sing?: boolean;
}) {
  const [all, setAll] = useState(false);
  const samples = VIDEO_SAMPLES.filter((v) => v.kind === kind);
  const singBtn = 'flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-bold border border-border text-text-secondary hover:text-text-primary hover:border-accent-orange/50 transition-colors cursor-pointer';
  return (
    <section className="mt-6">
      <h3 className="flex items-center gap-1.5 text-xs font-semibold text-text-muted mb-2">
        <Icon icon={SHELF[kind].icon} />
        <FormattedMessage id={SHELF[kind].label} />
      </h3>
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4">
        {(all ? samples : samples.slice(0, SHELF_SHORT)).map((v) => {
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
      {samples.length > SHELF_SHORT && (
        <button onClick={() => setAll((a) => !a)} aria-expanded={all} className={`${btn} mt-3`}>
          <Icon icon={all ? 'lucide:chevron-up' : 'lucide:chevron-down'} />
          <FormattedMessage id={all ? 'speaking.videoShowFewer' : 'speaking.videoShowAll'} values={{ count: samples.length }} />
        </button>
      )}
    </section>
  );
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
