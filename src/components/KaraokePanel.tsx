import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import type { CaptionLine } from '../lib/captions';
import { gradeDictation, normalizeWords, type DictationGrade } from '../lib/listeningRules';
import { KARAOKE_HIT, type KaraokeSummary } from '../lib/karaoke';

// What video karaoke shows: the two ways to start it, the stage while a run
// is on (the line, whose turn it is, the last line's score) and the score card
// at the end. VideoShadowTab runs the song and the recorder; these only draw it.

export type KaraokeStep = 'listen' | 'sing' | 'check' | 'paused';

const VERDICT = ['speaking.karaokeVerdict0', 'speaking.karaokeVerdict1', 'speaking.karaokeVerdict2', 'speaking.karaokeVerdict3'];

const tone = (accuracy: number) => (accuracy >= KARAOKE_HIT ? 'text-accent-green' : accuracy >= 50 ? 'text-accent-orange' : 'text-accent-red');

/**
 * The line's words, each lit once it's been heard — the karaoke fill, in
 * place of a running transcript to read beside the lyrics. A sing-along's
 * transcript runs the whole song, so only its last few words are matched
 * against the line; a word the line repeats from the one before may light a
 * beat early, which is fine for a cue.
 */
/** What was just heard, for the mic pill: the last few words, not the whole song. */
const HEARD_WORDS = 6;
function lastHeard(text: string): string {
  const words = text.trim().split(/\s+/);
  return words.length > HEARD_WORDS ? `… ${words.slice(-HEARD_WORDS).join(' ')}` : text.trim();
}

function litWords(text: string, heard: string): { text: string; lit: boolean }[] {
  const tokens = text.split(/\s+/).filter((t) => normalizeWords(t).length > 0);
  const said = heard.trim().split(/\s+/).filter(Boolean);
  if (!said.length) return tokens.map((t) => ({ text: t, lit: false }));
  const g = gradeDictation(text, said.slice(-(tokens.length + 2)).join(' '));
  // A token that splits in the grade ("3:30") throws the pairing off: light nothing.
  const paired = g.words.length === tokens.length;
  return tokens.map((t, k) => ({ text: t, lit: paired && g.words[k].ok }));
}

const ghost ='flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-border bg-bg-tertiary text-text-secondary hover:text-text-primary transition-all cursor-pointer';

export function KaraokeStage({ mode, lines, queue, pos, step, level, heard, modelProgress, last, score, onSkip, onStop, onResume }: {
  mode: 'line' | 'along';
  lines: CaptionLine[];
  queue: number[];
  pos: number;
  step: KaraokeStep;
  /** Mic loudness 0–1, while singing. */
  level: number;
  /** What the recogniser has heard so far, while singing. */
  heard: string;
  modelProgress: number;
  /** The line just sung, for a moment after it's scored. */
  last: { grade: DictationGrade } | null;
  /** Mean so far; null before the first line. */
  score: number | null;
  onSkip: () => void;
  onStop: () => void;
  onResume: () => void;
}) {
  const intl = useIntl();
  const i = queue[pos];
  const line = lines[i];
  const next = pos + 1 < queue.length ? lines[queue[pos + 1]] : null;

  return (
    <div className="mt-4 rounded-xl border-2 border-accent-orange/40 bg-bg-card p-4">
      <div className="flex items-center gap-3 mb-3">
        <span className="flex items-center gap-1.5 text-xs font-bold text-accent-orange">
          <Icon icon={mode === 'along' ? 'lucide:headphones' : 'lucide:mic-vocal'} />
          <FormattedMessage id={mode === 'along' ? 'speaking.karaokeAlongMode' : 'speaking.karaoke'} />
        </span>
        <div className="flex-1 h-1.5 rounded-full bg-bg-tertiary overflow-hidden">
          <div className="h-full bg-accent-orange transition-[width] duration-300" style={{ width: `${(pos / queue.length) * 100}%` }} />
        </div>
        <span className="text-xs tabular-nums text-text-muted">{pos + 1} / {queue.length}</span>
        {score !== null && <span className={`text-xs font-bold tabular-nums ${tone(score)}`}>{score}%</span>}
      </div>

      <div className="text-center py-3 space-y-3">
        <p className={`text-xl sm:text-2xl font-bold leading-snug ${step === 'sing' ? 'text-text-primary' : 'text-text-secondary'}`}>
          {line && (step === 'sing'
            ? litWords(line.text, heard).map((w, k) => (
              <span key={k} className={`transition-colors duration-200 ${w.lit ? 'text-accent-orange' : ''}`}>{w.text} </span>
            ))
            : line.text)}
        </p>
        {next && <p className="text-sm text-text-muted/70 line-clamp-1">{next.text}</p>}
      </div>

      <div className="mt-2 min-h-[2.5rem] flex flex-col items-center justify-center gap-2 text-sm">
        {step === 'listen' && (
          <span className="flex items-center gap-2 text-text-secondary">
            <Icon icon="lucide:headphones" className="text-accent-cyan" />
            <FormattedMessage id={mode === 'along' ? 'speaking.karaokeAlongReady' : 'speaking.karaokeListen'} />
          </span>
        )}
        {step === 'sing' && (
          // One pill: the mic is live, how loud it hears you and what it
          // heard last. Only a line-by-line run says whose turn it is —
          // singing along, it's always yours.
          <span
            role="status"
            aria-label={intl.formatMessage({ id: mode === 'along' ? 'speaking.karaokeAlongSing' : 'speaking.karaokeSing' })}
            className="flex items-center gap-2 max-w-full px-3 py-1.5 rounded-full bg-accent-orange/10 text-accent-orange font-bold"
          >
            <Icon icon="lucide:mic" className="animate-pulse" />
            {mode === 'line' && <FormattedMessage id="speaking.karaokeSing" />}
            <span className="flex items-end gap-0.5 h-4" aria-hidden>
              {[0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map((t) => (
                <span key={t} className={`w-1.5 rounded-sm transition-colors ${level >= t ? 'bg-accent-orange' : 'bg-accent-orange/20'}`} style={{ height: `${t * 100}%` }} />
              ))}
            </span>
            {heard.trim() && (
              <span className="min-w-0 truncate pl-2 border-l border-accent-orange/25 text-xs font-medium italic text-text-secondary">
                “{lastHeard(heard)}”
              </span>
            )}
          </span>
        )}
        {step === 'check' && (
          <span className="flex items-center gap-2 text-text-muted">
            <span className="w-3.5 h-3.5 rounded-full border-2 border-accent-orange/30 border-t-accent-orange animate-spin" />
            {modelProgress > 0 && modelProgress < 100
              ? intl.formatMessage({ id: 'games.speakPreparingModel' }, { pct: Math.round(modelProgress) })
              : <FormattedMessage id="speaking.karaokeChecking" />}
          </span>
        )}
        {step === 'paused' && (
          <>
            <span className="text-text-secondary text-center"><FormattedMessage id="speaking.karaokePaused" /></span>
            <button onClick={onResume} className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold bg-accent-orange text-bg-primary cursor-pointer hover:bg-accent-orange/90">
              <Icon icon="lucide:play" /><FormattedMessage id="speaking.karaokeResume" />
            </button>
          </>
        )}
      </div>

      {mode === 'line' && last && step === 'listen' && (
        <div className="mt-1 flex flex-wrap justify-center gap-1 animate-fade-in">
          <span className={`text-xs font-bold mr-1 ${tone(last.grade.accuracy)}`}>{last.grade.accuracy}%</span>
          {last.grade.words.map((w, k) => (
            <span key={k} className={`text-xs ${w.ok ? 'text-accent-green' : 'text-accent-red line-through'}`}>{w.word}</span>
          ))}
        </div>
      )}

      <div className="mt-4 flex justify-center gap-2">
        {mode === 'line' && step !== 'paused' && (
          <button onClick={onSkip} className={ghost}>
            <Icon icon="lucide:skip-forward" /><FormattedMessage id="speaking.karaokeSkip" /><Key>␣</Key>
          </button>
        )}
        <button onClick={onStop} className={ghost}>
          <Icon icon="lucide:flag" /><FormattedMessage id="speaking.karaokeStop" /><Key>Esc</Key>
        </button>
      </div>
    </div>
  );
}

/** A button's shortcut, on the button instead of in a line of key help under it. */
function Key({ children }: { children: string }) {
  return <kbd className="ml-1 px-1 rounded bg-bg-card border border-border text-[10px] font-sans text-text-muted max-sm:hidden">{children}</kbd>;
}

export function KaraokeResult({ summary, lines, best, newBest, onRetryHardest, onAgain, onBack }: {
  summary: KaraokeSummary;
  lines: CaptionLine[];
  /** The best score on this video before this run; null the first time. */
  best: number | null;
  newBest: boolean;
  onRetryHardest: () => void;
  onAgain: () => void;
  onBack: () => void;
}) {
  return (
    <div className="mt-4 rounded-xl border-2 border-accent-orange/40 bg-bg-card p-5 text-center animate-fade-in">
      <p className="text-xs font-bold text-accent-orange flex items-center justify-center gap-1.5">
        <Icon icon="lucide:mic-vocal" /><FormattedMessage id="speaking.karaoke" />
      </p>
      <div className="mt-2 flex justify-center gap-1 text-3xl">
        {[1, 2, 3].map((n) => (
          <Icon key={n} icon="lucide:star" className={n <= summary.stars ? 'text-accent-orange fill-current' : 'text-border'} />
        ))}
      </div>
      <p className={`mt-1 text-5xl font-black tabular-nums ${tone(summary.score)}`}>{summary.score}%</p>
      <p className="mt-1 text-sm font-bold text-text-primary"><FormattedMessage id={VERDICT[summary.stars]} /></p>
      <p className="mt-1 text-xs text-text-muted">
        <FormattedMessage id="speaking.karaokeHits" values={{ hits: summary.hits, sung: summary.sung }} />
        {newBest
          ? <span className="ml-2 font-bold text-accent-green"><FormattedMessage id="speaking.karaokeNewBest" /></span>
          : best !== null && <span className="ml-2"><FormattedMessage id="speaking.karaokeBest" values={{ score: best }} /></span>}
      </p>

      {summary.hardest.length > 0 && (
        <div className="mt-4 text-left">
          <p className="text-xs font-semibold text-text-muted mb-1.5"><FormattedMessage id="speaking.karaokeHardest" /></p>
          <ul className="space-y-1">
            {summary.hardest.map((t) => (
              <li key={t.index} className="flex gap-2 text-sm">
                <span className={`shrink-0 w-10 text-right font-bold tabular-nums ${tone(t.accuracy)}`}>{t.accuracy}%</span>
                <span className="text-text-secondary">{lines[t.index]?.text}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {summary.hardest.length > 0 && (
          <button onClick={onRetryHardest} className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold bg-accent-orange text-bg-primary cursor-pointer hover:bg-accent-orange/90">
            <Icon icon="lucide:target" /><FormattedMessage id="speaking.karaokeRetryHard" />
          </button>
        )}
        <button onClick={onAgain} className={ghost}>
          <Icon icon="lucide:rotate-ccw" /><FormattedMessage id="speaking.karaokeAgain" />
        </button>
        <button onClick={onBack} className={ghost}>
          <Icon icon="lucide:list" /><FormattedMessage id="speaking.karaokeBack" />
        </button>
      </div>
    </div>
  );
}
