import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { useVoiceRecorder, type SilenceStop } from '../hooks/useVoiceRecorder';
import { useTakePlayer } from '../hooks/useTakePlayer';
import { useSentenceScore } from '../hooks/useSentenceScore';
import { gradeDictation } from '../lib/listeningRules';

// Answer a speaking question out loud: record, read back what you said (the
// words appear as you speak where the browser can recognise them, otherwise
// once you stop — see useVoiceRecorder), and hear your own voice. Nothing
// leaves the device except through the browser's own recogniser; nothing is
// kept once you leave the question.
//
// Split in two so the card can place them apart: the button lives with the
// card's other actions, the answer panel appears only once there's something
// to show — an empty recorder shouldn't sit between the question and the sample.

/** Long enough for a full answer, short enough that a forgotten tap ends. */
const MAX_MS = 2 * 60_000;

export type AnswerRecording = ReturnType<typeof useAnswerRecorder>;

/**
 * Below this share of the sample's words heard, the answer is taken as the
 * learner's own rather than the sample read aloud.
 */
const READ_SAMPLE_ACCURACY = 70;

/**
 * On a desktop that can run it, the answer is also scored sound by sound
 * (`pronunciation`). Against what? If the learner read the `sample` aloud —
 * most of its words came through — against the sample: a script is the only
 * target that catches a wrong *real* word ("right" for "light"). Otherwise
 * against the answer's own transcript, since a free answer has no script: the
 * recogniser writes the word you meant, and the scorer checks how you said it
 * — though a recogniser that "corrects" an accent hides some of it.
 */
export function useAnswerRecorder(onAnswered?: (said: string) => void, sample?: string, opts?: {
  stopOnSilence?: SilenceStop;
  /** The sample is a line to say, not an example — always score against it, so a wrong word shows as wrong. */
  scripted?: boolean;
}) {
  const [heard, setHeard] = useState<string | null>(null);
  const pronunciation = useSentenceScore();
  const audioRef = useRef<Blob | null>(null);
  /** The last try's audio — kept by callers that outlive the recorder (a role-play's summary). */
  const [audio, setAudio] = useState<Blob | null>(null);
  /** How long the last try's speaking ran, in seconds. */
  const [seconds, setSeconds] = useState<number | null>(null);
  const recorder = useVoiceRecorder({
    maxMs: MAX_MS,
    keepAudio: true,
    stopOnSilence: opts?.stopOnSilence,
    onAudio: (blob, spokenMs) => { audioRef.current = blob; setAudio(blob); setSeconds(Math.round(spokenMs / 1000)); },
    onTranscript: (text) => {
      setHeard(text);
      if (text) onAnswered?.(text);
      if (text && audioRef.current) {
        const read = sample && (opts?.scripted || gradeDictation(sample, text).accuracy >= READ_SAMPLE_ACCURACY);
        void pronunciation.score(audioRef.current, read ? sample : text);
      }
    },
  });
  const start = () => { setHeard(null); pronunciation.reset(); void recorder.start(); };
  return { ...recorder, heard, audio, seconds, start, pronunciation: pronunciation.state };
}

/** While recording, beside Stop: start the answer over, for when the mic opened before you were ready.
 *  Nothing of the dropped try is kept or sent anywhere. Renders nothing otherwise. */
export function RetryButton({ rec }: { rec: AnswerRecording }) {
  const label = useIntl().formatMessage({ id: 'conversation.recordRetry' });
  if (rec.phase !== 'recording') return null;
  return (
    <button onClick={() => void rec.restart()} aria-label={label} title={label} className="shrink-0 w-10 h-10 rounded-full flex items-center justify-center bg-bg-tertiary text-text-secondary hover:text-text-primary hover:bg-bg-hover transition-colors cursor-pointer">
      <Icon icon="lucide:rotate-ccw" width={18} />
    </button>
  );
}

/** Record / Stop / Record again — sized to sit in an action bar, or `big` where it's the one thing to do and fills the bar. */
export function RecordButton({ rec, big = false, onStart }: { rec: AnswerRecording; big?: boolean; onStart?: () => void }) {
  const intl = useIntl();
  if (rec.phase === 'unsupported') return null;
  const recording = rec.phase === 'recording';
  const busy = rec.phase === 'requesting' || rec.phase === 'thinking';
  const label = recording ? 'conversation.recordStop' : rec.heard !== null ? 'conversation.recordAgain' : 'conversation.recordStart';
  return (
    <button
      onClick={recording ? rec.stop : () => { onStart?.(); rec.start(); }}
      disabled={busy}
      aria-label={intl.formatMessage({ id: label })}
      className={`flex items-center rounded-full font-bold transition-colors disabled:opacity-60 cursor-pointer ${big ? 'flex-1 justify-center gap-2 h-10 px-5 text-sm' : 'gap-1.5 px-3 py-1.5 text-xs'} ${
        recording ? 'bg-accent-red text-bg-primary animate-glow-pulse' : big ? 'bg-accent-cyan text-bg-primary hover:opacity-90' : 'bg-accent-red/10 text-accent-red hover:bg-accent-red/20'
      }`}
    >
      <Icon icon={busy ? 'lucide:loader-circle' : recording ? 'lucide:square' : 'lucide:mic'} width={big ? 18 : 14} className={busy ? 'animate-spin' : ''} />
      <FormattedMessage id={label} />
    </button>
  );
}

/** What you said, and your voice to play back. Renders nothing until you record. */
export function AnswerPanel({ rec }: { rec: AnswerRecording }) {
  const intl = useIntl();
  const { phase, live, audioUrl, modelProgress, heard } = rec;
  const recording = phase === 'recording';
  const thinking = phase === 'thinking';
  const text = recording ? live : heard;

  if (phase === 'denied') {
    return (
      <div className="px-3 sm:px-4 py-3 border-t border-border">
        <p className="text-xs text-text-muted"><FormattedMessage id="conversation.recordDenied" /></p>
      </div>
    );
  }
  if (!recording && !thinking && heard === null) return null;

  const status = thinking
    ? modelProgress > 0 && modelProgress < 100
      ? intl.formatMessage({ id: 'games.speakPreparingModel' }, { pct: Math.round(modelProgress) })
      : intl.formatMessage({ id: 'conversation.recordTranscribing' })
    : null;

  return (
    <div className="px-3 sm:px-4 py-3 border-t border-border animate-fade-in">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-text-primary">
          {recording && <span className="w-2 h-2 rounded-full bg-accent-red animate-pulse" />}
          <FormattedMessage id="conversation.recordYouSaid" />
          {status && <span className="font-normal text-text-muted">· {status}</span>}
          {recording && <Elapsed />}
        </span>
        {audioUrl && !recording && <Playback url={audioUrl} />}
      </div>
      {text ? (
        <p className="text-sm text-text-primary leading-relaxed">{text}</p>
      ) : heard === '' && !recording ? (
        <p className="text-xs text-text-muted"><FormattedMessage id="conversation.recordNothingHeard" /></p>
      ) : (
        <p className="text-sm text-text-muted">…</p>
      )}
    </div>
  );
}

const clock = (ms: number) => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

/** "Listening · 0:47 / 2:00" while recording — so a quiet stretch with no
 *  new words doesn't read as the recording having stopped, and the limit
 *  isn't a surprise. Mounted with the recording, so it starts from zero. */
function Elapsed() {
  const [from] = useState(() => Date.now());
  const [now, setNow] = useState(from);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 500); return () => clearInterval(t); }, []);
  return (
    <span className="font-normal text-text-muted tabular-nums">
      · <FormattedMessage id="conversation.recordListening" /> {clock(now - from)} / {clock(MAX_MS)}
    </span>
  );
}

/** Your recording, played back: drag along the bar to hear any moment of it again. */
export function Playback({ url }: { url: string }) {
  const intl = useIntl();
  const take = useTakePlayer(url);
  const pct = take.total ? (take.now / take.total) * 100 : 0;
  return (
    <div className="@container flex-1 min-w-56 max-w-80 h-8 pl-1 pr-3 flex items-center gap-2 rounded-full bg-bg-tertiary text-[11px] font-semibold text-text-secondary">
      <button
        type="button"
        onClick={take.toggle}
        className="shrink-0 h-6 px-2 flex items-center gap-1 rounded-full hover:text-text-primary hover:bg-bg-hover transition-colors cursor-pointer"
        aria-label={intl.formatMessage({ id: take.playing ? 'conversation.recordPause' : 'conversation.recordPlay' })}
      >
        <Icon icon={take.playing ? 'lucide:pause' : 'lucide:play'} width={14} />
        {/* Only where the bar keeps a useful length beside it. */}
        <span className="hidden @[17rem]:inline"><FormattedMessage id="conversation.recordPlay" /></span>
      </button>
      <input
        type="range"
        min={0}
        max={take.total || 1}
        step={0.01}
        value={take.now}
        disabled={!take.total}
        onChange={(e) => take.seek(Number(e.target.value))}
        onKeyDown={(e) => {
          const by = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
          if (!by) return;
          // A second at a time, and not the page's own arrow shortcuts.
          e.preventDefault();
          e.stopPropagation();
          take.seek(Math.min(take.total, Math.max(0, take.now + by)));
        }}
        aria-label={intl.formatMessage({ id: 'conversation.recordSeek' })}
        aria-valuetext={`${clock(take.now * 1000)} / ${clock(take.total * 1000)}`}
        className="take-seek flex-1 min-w-0"
        style={{ '--pct': `${pct}%` } as CSSProperties}
      />
      <span className="shrink-0 tabular-nums">{clock(take.now * 1000)} / {clock(take.total * 1000)}</span>
    </div>
  );
}
