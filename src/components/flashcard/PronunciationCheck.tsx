import { useState } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { usePronunciationCheck } from '../../hooks/usePronunciationCheck';
import { pronunciationModelCached } from '../../lib/pronunciation';
import { PHONEME_MODEL_MB } from '../../lib/pronunciationModel';
import { Coaching, LevelMeter, PlayButton, ScoreRing, SpelledResult } from '../pronunciation/parts';
import { lettersFor } from '../../lib/spellSounds';
import { TEXT, VERDICT_ID, tone } from '../pronunciation/styles';

// "Say it" on the word card: one try at the word, scored sound by sound on the
// device (see lib/pronunciation.ts). Three layers, each only once it has
// something to show:
//
//   the mic        — big, with a live level meter, so you can see you're heard
//   the result     — a score ring, then the word's letters with the sound
//                    each should make and the sound you made there, and a
//                    line per miss ("th": you said /s/ — it should be /θ/)
//   the coaching   — for the sound you pick (the weakest, to start): the mouth
//                    diagram with your sound outlined over the target, and the
//                    IPA chart's own "how to" and tip for it
//
// Hear it / Hear yourself sit with the result: comparing the two by ear is
// half of what fixes a sound.

export function PronunciationCheck({ ipas, word, onHear }: {
  ipas: string[];
  /** The word as shown, for "Say “think”". */
  word: string;
  /** Play the word in the app's voice. */
  onHear: () => void;
}) {
  const intl = useIntl();
  const { phase, progress, result, empty, level, recordingUrl, start, stop } = usePronunciationCheck(ipas, word);
  const recording = phase === 'recording';
  const working = phase === 'working';
  const idle = !recording && !working;
  // Which sound the coaching is about — tagged with its result, so a new try
  // goes back to the weakest sound rather than keeping an old pick.
  const [picked, setPicked] = useState<{ result: unknown; index: number } | null>(null);
  const pickedIndex = picked && picked.result === result ? picked.index : null;

  const weakest = result
    ? result.phones.reduce((w, p, i) => (p.score < result.phones[w].score ? i : w), 0)
    : -1;
  const focus = result ? result.phones[pickedIndex ?? weakest] : null;
  const showCoach = !!focus && (pickedIndex !== null || focus.status !== 'good');
  const micLabel = intl.formatMessage({ id: recording ? 'pron.stop' : 'pron.check' });

  return (
    <div className="mt-4 w-full min-w-0 rounded-2xl border-2 border-accent-cyan/25 bg-gradient-to-br from-accent-cyan/[0.08] via-bg-card to-bg-card overflow-hidden">
      {/* ── The mic ── */}
      <div className="flex items-center gap-3 sm:gap-4 p-3 sm:p-4">
        <div className="relative shrink-0">
          {/* Before the first try, a slow ripple says "this is the thing to tap". */}
          {idle && !result && (
            <span aria-hidden className="absolute inset-0 rounded-full bg-accent-cyan/30 animate-ping [animation-duration:2.2s]" />
          )}
          <button
            onClick={recording ? stop : start}
            disabled={working}
            aria-label={micLabel}
            title={micLabel}
            className={`relative w-14 h-14 rounded-full flex items-center justify-center transition-[background-color,box-shadow] disabled:opacity-70 ${recording
              ? 'bg-accent-red text-bg-primary'
              : 'btn-3d !rounded-full bg-accent-cyan text-bg-primary'}`}
            // The halo grows with your voice: proof the mic is hearing you.
            style={recording ? { boxShadow: `0 0 0 ${4 + level * 14}px rgba(239, 68, 68, 0.2)` } : undefined}
          >
            {working
              ? <span className="w-6 h-6 rounded-full border-[3px] border-bg-primary/30 border-t-bg-primary animate-spin" />
              : <Icon icon={recording ? 'lucide:square' : 'lucide:mic'} className="text-2xl" />}
          </button>
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-wider text-accent-cyan leading-none mb-1">
            <FormattedMessage id="pron.sentenceTitle" />
          </p>
          <p className="font-display font-bold text-text-primary leading-tight truncate">
            {recording
              ? <FormattedMessage id="pron.listening" />
              : working
                ? <FormattedMessage id="pron.checking" />
                : <FormattedMessage
                    id="pron.sayWord"
                    values={{ word: <span className="text-accent-cyan">{word}</span> }}
                  />}
          </p>
          {/* One fixed-height slot for whatever sits under the title — the
              hint, the live meter, the download bar — so pressing the mic
              doesn't make the card grow or shrink. */}
          <div className="h-8 flex flex-col justify-center">
            {recording ? (
              <LevelMeter level={level} />
            ) : working && progress !== null && progress < 100 ? (
              <div>
                <div className="h-1.5 rounded-full bg-border overflow-hidden">
                  <div className="h-full bg-accent-cyan transition-[width] duration-300" style={{ width: `${progress}%` }} />
                </div>
                <p className="text-xs leading-4 text-text-muted mt-1 truncate">
                  <FormattedMessage id="pron.downloading" values={{ pct: Math.round(progress) }} />
                </p>
              </div>
            ) : (
              <p className="text-xs leading-4 text-text-muted line-clamp-2">
                {phase === 'denied' ? <span className="text-accent-red"><FormattedMessage id="pron.denied" /></span>
                  : phase === 'error' ? <span className="text-accent-red"><FormattedMessage id="pron.error" /></span>
                  : empty ? <FormattedMessage id="pron.nothingHeard" />
                  : result ? <FormattedMessage id="pron.tapToRetry" />
                  : pronunciationModelCached() ? <FormattedMessage id="pron.hint" />
                  : <FormattedMessage id="pron.firstTime" values={{ mb: PHONEME_MODEL_MB }} />}
              </p>
            )}
          </div>
        </div>

        {/* A quiet secondary action — the mic is the one to press. */}
        <button
          onClick={onHear}
          className="shrink-0 flex items-center gap-1.5 h-10 px-3 rounded-full border-2 border-border bg-bg-card text-text-secondary text-sm font-display font-bold hover:border-accent-cyan/50 hover:text-accent-cyan active:scale-95 transition-[color,border-color,transform]"
          title={intl.formatMessage({ id: 'pron.hearIt' })}
          aria-label={intl.formatMessage({ id: 'pron.hearIt' })}
        >
          <Icon icon="lucide:volume-2" className="text-base" />
          <span className="max-sm:hidden"><FormattedMessage id="pron.hearIt" /></span>
        </button>
      </div>

      {/* ── The result ── */}
      {result && !recording && !working && (
        <div className="border-t-2 border-border p-3 sm:p-4 animate-fade-in">
          <div className="flex items-center gap-4">
            <ScoreRing score={result.score} />
            <div className="min-w-0 flex-1">
              <p className={`font-display font-extrabold text-lg leading-tight ${TEXT[tone(result.score)]}`}>
                <FormattedMessage id={VERDICT_ID[tone(result.score)]} />
              </p>
              {result.heard && (
                <p className="text-xs text-text-muted mt-0.5">
                  <FormattedMessage id="pron.weHeard" values={{ ipa: <span className="font-code">/{result.heard}/</span> }} />
                </p>
              )}
              {recordingUrl && <PlayButton url={recordingUrl} />}
            </div>
          </div>

          <div className="mt-3">
            <SpelledResult
              word={word}
              phones={result.phones}
              active={showCoach ? (pickedIndex ?? weakest) : null}
              onPick={(i) => setPicked({ result, index: i })}
            />
          </div>

          {showCoach && focus && (
            <Coaching key={focus.ipa} phone={focus} word={word} letters={lettersFor(word, result.phones.map((p) => p.ipa), pickedIndex ?? weakest)} />
          )}
        </div>
      )}
    </div>
  );
}
