import { useMemo, useState, type ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { VIDEO_SAMPLES, type VideoSample } from '../../data/videoSamples';
import { readBest, useVideoPractice } from '../../hooks/useVideoPractice';
import { useVideoSource, type VideoSource } from '../../hooks/useVideoSource';
import { type CaptionLine, parseSubtitles, youtubeId } from '../../lib/captions';
import { KARAOKE_HIT, lastHeard, litWords } from '../../lib/karaoke';
import { playSelect } from '../../lib/sfx';
import { HudClose, PixelBar, PixelButton, PixelChip, PixelIcon } from './pixel';
import { useChromeClose } from './pixel/ActivityChrome';
import './pixel/media.css';
import './tv.css';

// The TV in the speaking room: put on a YouTube video — one of the channels,
// or any link — and watch it with its words on the console underneath, then
// sing it for a score. The player, the captions, the mic and the scoring are
// the Speak page's (hooks/useVideoSource, hooks/useVideoPractice), so a song
// scores the same here and there and keeps one best; only the set is ours.
//
// Two ways to sing, as there: along with the song (headphones, or the mic
// hears the record), or a line at a time with the song waiting for you.

const SPEEDS = [0.5, 0.75, 1];

export function TvSingAlong() {
  const video = useVideoSource();
  if (!video.source) return <Channels video={video} />;
  return <Show key={video.source.id} source={video.source} video={video} />;
}

type Video = ReturnType<typeof useVideoSource>;

/** The set itself: aerial, cabinet, screen, and the strip under the screen;
 *  `children` is the console it stands on. */
function TvSet({ screen, title, playing = false, live = false, onClose, closeLabel, children }: {
  screen: ReactNode;
  title: ReactNode;
  playing?: boolean;
  /** The mic is on you: the cabinet glows. */
  live?: boolean;
  /** What its × does; by default it leaves the activity. */
  onClose?: () => void;
  closeLabel?: string;
  children: ReactNode;
}) {
  const leave = useChromeClose();
  const close = onClose ?? leave;
  return (
    <div className="px absolute inset-x-0 top-[3.5rem] bottom-0 overflow-y-auto pointer-events-auto px-2 py-2 flex flex-col">
      <div className="tv-set m-auto px-in-up">
        <div aria-hidden className="tv-aerial"><i /><i /></div>
        <div className="tv-cabinet" data-live={live}>
          {screen}
          <div className="flex items-center gap-3 mt-2.5 px-1 min-h-9">
            <span aria-hidden className="tv-led" data-on={playing} />
            <span className="flex-1 min-w-0 truncate px-title !text-[14px]">{title}</span>
            <span aria-hidden className={`px-media-eq shrink-0 ${playing ? 'is-on' : ''}`}><i /><i /><i /><i /></span>
            <span aria-hidden className="tv-grille max-sm:hidden" />
            {close && <HudClose inline onClick={close} label={closeLabel} />}
          </div>
        </div>
        <div aria-hidden className="tv-feet"><i /><i /></div>
        <div className="mt-2 px-notch px-frame p-3.5">{children}</div>
      </div>
    </div>
  );
}

type Channel = VideoSample['kind'] | 'recent';
const CHANNELS: { id: Channel; labelId: string }[] = [
  { id: 'song', labelId: 'world.tvSongs' },
  { id: 'kids', labelId: 'world.tvKids' },
  { id: 'talk', labelId: 'world.tvTalks' },
  { id: 'recent', labelId: 'world.tvRecent' },
];
const LEVEL_TONE = { easy: 'var(--px-good)', medium: 'var(--px-gold)', hard: 'var(--px-bad)' };

/** Nothing on yet: the screen is a channel guide, the console takes a link. */
function Channels({ video }: { video: Video }) {
  const intl = useIntl();
  const [channel, setChannel] = useState<Channel>('song');
  const [link, setLink] = useState('');
  const [bad, setBad] = useState(false);
  const shows: { id: string; title: string; by?: string; level?: VideoSample['level'] }[] =
    channel === 'recent' ? video.recent : VIDEO_SAMPLES.filter((v) => v.kind === channel);
  const putOn = (id: string) => { playSelect(); void video.load(id); };
  const submit = () => {
    const id = youtubeId(link);
    if (id) putOn(id); else setBad(true);
  };
  return (
    <TvSet
      title={<FormattedMessage id="world.tvPick" />}
      screen={(
        <div className="tv-screen tv-guide">
          <div className="h-[max(210px,min(400px,calc(100dvh-21rem)))] overflow-y-auto p-3">
            <div className="flex flex-wrap gap-1.5 mb-3">
              {CHANNELS.filter((c) => c.id !== 'recent' || video.recent.length > 0).map((c) => (
                <PixelChip key={c.id} on={channel === c.id} onClick={() => setChannel(c.id)}><FormattedMessage id={c.labelId} /></PixelChip>
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {shows.map((s) => {
                const best = readBest(s.id);
                return (
                  <button key={s.id} onClick={() => putOn(s.id)} className="px-pick px-notch overflow-hidden text-left flex flex-col">
                    <span className="relative block w-full">
                      <img src={`https://i.ytimg.com/vi/${s.id}/mqdefault.jpg`} alt="" loading="lazy" className="w-full aspect-video object-cover bg-black/40" />
                      {best !== null && (
                        <span className="absolute top-1.5 right-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-black/70 text-[11px] font-bold text-[var(--px-gold)]">
                          <PixelIcon name="star" size={1} />{best}%
                        </span>
                      )}
                    </span>
                    <span className="block px-2.5 pt-1.5 text-[14px] font-bold leading-snug line-clamp-2">{s.title}</span>
                    <span className="flex items-center gap-1.5 px-2.5 pb-2 text-[12px] text-[var(--px-muted)]">
                      {s.level && (
                        <span
                          className="w-2 h-2 shrink-0"
                          style={{ background: LEVEL_TONE[s.level] }}
                          role="img"
                          aria-label={intl.formatMessage({ id: `speaking.videoLevel.${s.level}` })}
                          title={intl.formatMessage({ id: `speaking.videoLevel.${s.level}` })}
                        />
                      )}
                      <span className="truncate">{s.by}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    >
      <form className="flex gap-2 items-center" onSubmit={(e) => { e.preventDefault(); submit(); }}>
        <label className="px-inset px-notch flex-1 min-w-0 flex items-center gap-2 px-3">
          <PixelIcon name="link" size={2} className="shrink-0 text-[var(--px-gold)]" />
          <input
            value={link}
            onChange={(e) => { setLink(e.target.value); setBad(false); }}
            placeholder={intl.formatMessage({ id: 'world.tvLink' })}
            aria-label={intl.formatMessage({ id: 'world.tvLink' })}
            inputMode="url"
            autoComplete="off"
            className="flex-1 min-w-0 bg-transparent py-2.5 text-[16px] text-[var(--px-text)] placeholder:text-[var(--px-muted)] focus:outline-none"
          />
        </label>
        <PixelButton type="submit" disabled={!link.trim()}><FormattedMessage id="world.tvPutOn" /></PixelButton>
      </form>
      {bad && <p role="alert" className="mt-2 text-[13px] text-[var(--px-bad)]"><FormattedMessage id="speaking.videoBadLink" /></p>}
    </TvSet>
  );
}

/** A video on: its picture on the screen, its words and the mic on the console. */
function Show({ source, video }: { source: VideoSource; video: Video }) {
  const intl = useIntl();
  const { screenRef, ...tv } = useVideoPractice(source, { watch: true });
  const { lines, at, line, run, stage, player } = tv;
  const next = lines[at + 1];
  const canSing = player.status === 'ready' && !tv.noMic;

  const watching = (
    <>
      <div className="min-h-[4.75rem] flex flex-col items-center justify-center text-center gap-1">
        {line ? (
          <>
            <p className="text-[19px] sm:text-[21px] font-bold leading-snug">{line.text}</p>
            {next && <p className="text-[14px] text-[var(--px-muted)] line-clamp-1">{next.text}</p>}
          </>
        ) : (
          <p className="text-[14px] text-[var(--px-muted)]">
            <FormattedMessage id={video.loading ? 'speaking.videoLoading' : 'world.tvWatchOnly'} />
          </p>
        )}
      </div>
      {lines.length > 0 && (
        <>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <PixelButton onClick={() => tv.sing('along')} disabled={!canSing}>
              <PixelIcon name="mic" size={2} /> <FormattedMessage id="world.tvSing" />
            </PixelButton>
            <PixelButton tone="jade" onClick={() => tv.sing('line')} disabled={!canSing}>
              <PixelIcon name="note" size={2} /> <FormattedMessage id="world.tvTurns" />
            </PixelButton>
            <span role="group" aria-label={intl.formatMessage({ id: 'speaking.speed' })} className="flex gap-1">
              {SPEEDS.map((v) => <PixelChip key={v} on={tv.rate === v} onClick={() => tv.setRate(v)}>{v}×</PixelChip>)}
            </span>
          </div>
          <p className="mt-2.5 text-center text-[13px] leading-snug text-[var(--px-muted)]">
            <FormattedMessage id={tv.noMic ? 'speaking.videoNoMic' : 'world.tvSingHint'} />
          </p>
        </>
      )}
      {!video.loading && (
        <p className="mt-2 text-center">
          <button onClick={() => video.setPasting((p) => !p)} aria-expanded={video.pasting} className="text-[13px] font-bold text-[var(--px-sky)] hover:underline cursor-pointer">
            <FormattedMessage id="speaking.videoUseOwn" />
          </button>
        </p>
      )}
      {video.pasting && <PasteWords problem={video.problem} onUse={video.takePasted} />}
    </>
  );

  return (
    <TvSet
      title={source.title || '…'}
      playing={player.playing}
      live={stage?.step === 'sing' && !run?.result}
      onClose={video.close}
      closeLabel={intl.formatMessage({ id: 'world.tvChannels' })}
      screen={(
        <div className="tv-screen tv-on aspect-video">
          <div ref={screenRef} className="absolute inset-0" />
          {player.status === 'error' && (
            <p className="absolute inset-0 grid place-items-center p-6 text-center text-[15px] text-[var(--px-muted)]">
              <FormattedMessage id="speaking.videoPlayerError" />
            </p>
          )}
        </div>
      )}
    >
      {run?.result ? <Score tv={tv} /> : run ? <Singing tv={tv} /> : watching}
    </TvSet>
  );
}

type Tv = Omit<ReturnType<typeof useVideoPractice>, 'screenRef'>;

const tone = (pct: number) => (pct >= KARAOKE_HIT ? 'text-[var(--px-good)]' : pct >= 50 ? 'text-[var(--px-gold)]' : 'text-[var(--px-bad)]');

/** A song being sung: the line, its words lighting as they're heard. */
function Singing({ tv }: { tv: Tv }) {
  const intl = useIntl();
  const { run, stage, lines, recorder } = tv;
  if (!run || !stage) return null;
  const { pos, step, score } = stage;
  const line = lines[run.queue[pos]];
  const next = pos + 1 < run.queue.length ? lines[run.queue[pos + 1]] : null;
  const along = run.mode === 'along';
  return (
    <>
      <div className="flex items-center gap-3">
        <PixelBar className="flex-1" pct={((pos + 1) / run.queue.length) * 100} color="var(--px-gold)" label={`${pos + 1} / ${run.queue.length}`} />
        {score !== null && <span className={`px-num text-[18px] leading-none ${tone(score)}`}>{score}%</span>}
      </div>
      <div className="min-h-[5.5rem] mt-2 flex flex-col items-center justify-center text-center gap-1">
        <p className={`text-[21px] sm:text-[24px] font-extrabold leading-snug ${step === 'sing' ? '' : 'text-[var(--px-muted)]'}`}>
          {line && (step === 'sing'
            ? litWords(line.text, recorder.live).map((w, i) => (
              <span key={i} className={`transition-colors duration-200 ${w.lit ? 'text-[var(--px-gold)]' : ''}`}>{w.text} </span>
            ))
            : line.text)}
        </p>
        {next && <p className="text-[14px] text-[var(--px-muted)] line-clamp-1">{next.text}</p>}
      </div>
      <div className="min-h-[2.75rem] flex flex-col items-center justify-center gap-2 text-[14px]">
        {step === 'listen' && (
          <span className="inline-flex items-center gap-2 text-[var(--px-sky)]">
            <PixelIcon name="speaker" size={2} />
            <FormattedMessage id={along ? 'speaking.karaokeAlongReady' : 'speaking.karaokeListen'} />
            {/* How the line before went, while the next one plays. */}
            {!along && run.last && <b className={tone(run.last.grade.accuracy)}>{run.last.grade.accuracy}%</b>}
          </span>
        )}
        {step === 'sing' && (
          <span role="status" className="w-full max-w-[420px] flex items-center gap-2.5 text-[var(--px-gold)] font-bold">
            <PixelIcon name="mic" size={2} className="shrink-0 px-blink" />
            <span className="shrink-0"><FormattedMessage id={along ? 'speaking.karaokeAlongSing' : 'speaking.karaokeSing'} /></span>
            <PixelBar className="flex-1 !h-2.5 min-w-12" pct={recorder.level * 100} color="var(--px-gold)" />
            {recorder.live.trim() && <span className="max-sm:hidden max-w-[40%] truncate text-[13px] font-medium text-[var(--px-muted)]">“{lastHeard(recorder.live)}”</span>}
          </span>
        )}
        {step === 'check' && (
          <span className="inline-flex items-center gap-2 text-[var(--px-muted)]">
            <span className="px-media-spin" />
            {recorder.modelProgress > 0 && recorder.modelProgress < 100
              ? intl.formatMessage({ id: 'games.speakPreparingModel' }, { pct: Math.round(recorder.modelProgress) })
              : <FormattedMessage id="speaking.karaokeChecking" />}
          </span>
        )}
        {step === 'paused' && (
          <>
            <span className="text-center text-[var(--px-muted)]"><FormattedMessage id="speaking.karaokePaused" /></span>
            <PixelButton size="sm" onClick={tv.resumeRun}><PixelIcon name="play" size={2} /> <FormattedMessage id="speaking.karaokeResume" /></PixelButton>
          </>
        )}
      </div>
      <div className="mt-2 flex justify-center gap-2">
        {!along && step !== 'paused' && (
          <PixelButton size="sm" tone="paper" onClick={tv.skipTurn}><FormattedMessage id="speaking.karaokeSkip" /> <span className="opacity-60 max-sm:hidden">␣</span></PixelButton>
        )}
        <PixelButton size="sm" tone="red" onClick={tv.stopRun} disabled={step === 'check' && along}>
          <PixelIcon name="flag" size={2} /> <FormattedMessage id="speaking.karaokeStop" /> <span className="opacity-60 max-sm:hidden">Esc</span>
        </PixelButton>
      </div>
    </>
  );
}

/** The song sung: stars, the score, and the lines worth another go. */
function Score({ tv }: { tv: Tv }) {
  const { run, lines } = tv;
  if (!run?.result) return null;
  const { summary, best, newBest } = run.result;
  return (
    <div className="text-center">
      <div className="flex items-center justify-center gap-4">
        <span className="flex gap-1.5" role="img" aria-label={`${summary.stars} / 3`}>
          {[1, 2, 3].map((n) => (
            <PixelIcon key={n} name="star" size={4} className={n <= summary.stars ? 'text-[var(--px-gold)]' : 'text-white/15'} />
          ))}
        </span>
        <span className={`px-num text-[44px] leading-none ${tone(summary.score)}`}>{summary.score}%</span>
      </div>
      <p className="mt-2 px-title"><FormattedMessage id={`speaking.karaokeVerdict${summary.stars}`} /></p>
      <p className="mt-1 text-[13px] text-[var(--px-muted)]">
        <FormattedMessage id="speaking.karaokeHits" values={{ hits: summary.hits, sung: summary.sung }} />
        {newBest
          ? <b className="ml-2 text-[var(--px-good)]"><FormattedMessage id="speaking.karaokeNewBest" /></b>
          : best !== null && <span className="ml-2"><FormattedMessage id="speaking.karaokeBest" values={{ score: best }} /></span>}
      </p>
      {summary.hardest.length > 0 && (
        <div className="mt-3 px-inset px-notch p-3 text-left">
          <p className="px-title !text-[13px] text-[var(--px-accent)] mb-1.5"><FormattedMessage id="speaking.karaokeHardest" /></p>
          <ul className="space-y-1 max-h-28 overflow-y-auto text-[14px]">
            {summary.hardest.map((t) => (
              <li key={t.index} className="flex gap-2.5">
                <b className={`shrink-0 w-10 text-right tabular-nums ${tone(t.accuracy)}`}>{t.accuracy}%</b>
                <span>{lines[t.index]?.text}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="mt-3.5 flex flex-wrap justify-center gap-2">
        {summary.hardest.length > 0 && (
          <PixelButton size="sm" onClick={() => tv.startRun(summary.hardest.map((t) => t.index).sort((a, b) => a - b))}>
            <PixelIcon name="mic" size={2} /> <FormattedMessage id="speaking.karaokeRetryHard" />
          </PixelButton>
        )}
        <PixelButton size="sm" tone={summary.hardest.length ? 'paper' : 'gold'} onClick={() => tv.sing(run.mode)}>
          <PixelIcon name="retry" size={2} /> <FormattedMessage id="speaking.karaokeAgain" />
        </PixelButton>
        <PixelButton size="sm" tone="paper" onClick={tv.clearRun}>
          <PixelIcon name="tv" size={2} /> <FormattedMessage id="world.tvWatch" />
        </PixelButton>
      </div>
    </div>
  );
}

/** Words the learner brings, for a video whose captions we can't get. */
function PasteWords({ problem, onUse }: { problem: string | null; onUse: (lines: CaptionLine[]) => void }) {
  const intl = useIntl();
  const [text, setText] = useState('');
  const parsed = useMemo(() => (text.trim() ? parseSubtitles(text) : []), [text]);
  return (
    <div className="mt-3 px-inset px-notch p-3 space-y-2">
      {problem && <p className="text-[14px] text-[var(--px-gold)]">{problem}</p>}
      <p className="text-[13px] leading-snug text-[var(--px-muted)]"><FormattedMessage id="speaking.videoPasteHint" /></p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        placeholder={intl.formatMessage({ id: 'speaking.videoPastePlaceholder' })}
        aria-label={intl.formatMessage({ id: 'speaking.videoPasteTitle' })}
        className="w-full resize-none rounded-lg bg-black/30 px-3 py-2 text-[16px] text-[var(--px-text)] placeholder:text-[var(--px-muted)] focus:outline-none focus:shadow-[inset_0_0_0_1.5px_var(--px-gold)]"
      />
      {text.trim() && !parsed.length && <p role="alert" className="text-[13px] text-[var(--px-bad)]"><FormattedMessage id="speaking.videoPasteBad" /></p>}
      <PixelButton size="sm" onClick={() => onUse(parsed)} disabled={!parsed.length}>
        <PixelIcon name="check" size={2} /> <FormattedMessage id="speaking.videoUseCaptions" values={{ count: parsed.length }} />
      </PixelButton>
    </div>
  );
}
