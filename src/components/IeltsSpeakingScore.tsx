import { useEffect } from 'react';
import { Icon } from '@iconify/react';
import { FormattedMessage, useIntl } from 'react-intl';
import { Link } from 'react-router-dom';
import type { IeltsSpeakingScoring, SavedSpeakingScore } from '../hooks/useIeltsSpeakingScore';
import { warm } from '../lib/api';
import { bandRange, MIN_SPOKEN_WORDS, rangeLabel, type SpokenRun } from '../lib/ieltsSpeakingScore';
import { MISTAKES_PRACTICE_PATH } from '../lib/speakingRoutes';
import { speakText } from '../lib/tts';

// An IELTS Speaking run, marked: the offer at the end of a run, and the bands,
// fixes and better answer that come back. The scoring is useIeltsSpeakingScore's.

// eslint-disable-next-line react-refresh/only-export-components -- one colour rule for every band
export const bandColor = (band: number) => (band >= 7 ? 'text-accent-green' : band >= 5.5 ? 'text-accent-yellow' : 'text-accent-red');

/** `was`: the band the time before, for how far this one moved. */
function Chip({ labelId, value, color, now, was }: { labelId: string; value: string; color: string; now?: number; was?: number }) {
  const moved = now !== undefined && was !== undefined ? now - was : 0;
  return (
    <div className="rounded-xl border border-border bg-bg-tertiary/50 p-2.5 text-center">
      <div className={`text-xl font-display font-bold tabular-nums ${color}`}>
        {value}
        {moved !== 0 && (
          <span className={`ml-1 text-xs align-middle ${moved > 0 ? 'text-accent-green' : 'text-text-muted'}`}>
            {moved > 0 ? '▲' : '▼'} {Math.abs(moved).toFixed(1)}
          </span>
        )}
      </div>
      <div className="text-[10px] font-bold text-text-muted uppercase tracking-wide mt-0.5"><FormattedMessage id={labelId} /></div>
    </div>
  );
}

export function SpeakingBands({ saved: { score, pronunciation, before } }: { saved: SavedSpeakingScore }) {
  const intl = useIntl();
  const range = bandRange(score);
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="text-center shrink-0">
          <div className={`text-3xl font-display font-bold tabular-nums ${bandColor(range.low)}`}>{rangeLabel(range)}</div>
          <div className="text-[10px] font-bold text-text-muted uppercase tracking-wide"><FormattedMessage id="speaking.scoreEstimate" /></div>
        </div>
        <p className="text-sm text-text-secondary leading-relaxed">{score.summary}</p>
      </div>

      <div className={`grid gap-2 ${pronunciation === null ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-4'}`}>
        <Chip labelId="speaking.scoreFluency" value={score.bandFluency.toFixed(1)} color={bandColor(score.bandFluency)} now={score.bandFluency} was={before?.bandFluency} />
        <Chip labelId="speaking.scoreVocabulary" value={score.bandLexical.toFixed(1)} color={bandColor(score.bandLexical)} now={score.bandLexical} was={before?.bandLexical} />
        <Chip labelId="speaking.scoreGrammar" value={score.bandGrammar.toFixed(1)} color={bandColor(score.bandGrammar)} now={score.bandGrammar} was={before?.bandGrammar} />
        {pronunciation !== null && <Chip labelId="speaking.scoreSounds" value={`${pronunciation}%`} color="text-text-primary" />}
      </div>
      <p className="text-[11px] text-text-muted leading-relaxed">
        <FormattedMessage id={pronunciation === null ? 'speaking.scoreNoSounds' : 'speaking.scoreNote'} />
      </p>

      {!!before?.fixes.length && (
        <section>
          <h4 className="text-xs font-bold text-text-secondary mb-1.5"><FormattedMessage id="speaking.scoreSinceLast" /></h4>
          <ul className="flex flex-wrap gap-1.5">
            {before.fixes.map((f) => (
              <li key={`${f.said}>${f.better}`} className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${f.fixed ? 'bg-accent-green/10 text-accent-green' : 'bg-accent-orange/10 text-accent-orange'}`}>
                <Icon icon={f.fixed ? 'lucide:check' : 'lucide:rotate-ccw'} width={12} aria-label={intl.formatMessage({ id: f.fixed ? 'speaking.scoreFixed' : 'speaking.scoreAgain' })} />
                {f.fixed ? f.better : f.said}
              </li>
            ))}
          </ul>
        </section>
      )}

      {score.strengths.length > 0 && (
        <section>
          <h4 className="text-xs font-bold text-accent-green mb-1.5"><FormattedMessage id="speaking.scoreStrengths" /></h4>
          <ul className="space-y-1 text-sm text-text-secondary list-disc pl-4 marker:text-accent-green">
            {score.strengths.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </section>
      )}

      {score.fixes.length > 0 && (
        <section>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <h4 className="text-xs font-bold text-accent-orange"><FormattedMessage id="speaking.scoreFixes" /></h4>
            <Link to={MISTAKES_PRACTICE_PATH} state={{ newest: true }} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-accent-orange/10 text-accent-orange hover:bg-accent-orange/20 transition-colors">
              <Icon icon="lucide:mic" width={13} /> <FormattedMessage id="speaking.mistakesPractice" />
            </Link>
          </div>
          <ul className="divide-y divide-border">
            {score.fixes.map((f, i) => (
              <li key={i} className="py-2 first:pt-0">
                <p className="text-sm leading-snug">
                  <del className="text-text-muted decoration-accent-red/70">{f.said}</del>{' '}
                  <Icon icon="lucide:arrow-right" width={12} className="inline text-text-muted" aria-hidden />{' '}
                  <ins className="font-semibold text-text-primary no-underline">{f.better}</ins>
                </p>
                {f.why && <p className="mt-0.5 text-xs text-text-muted leading-snug">{f.why}</p>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {score.improved && (
        <section className="rounded-xl bg-bg-tertiary/50 p-3">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-bold text-accent-cyan"><FormattedMessage id="speaking.scoreImproved" /></h4>
            <button
              onClick={() => void speakText(score.improved!.text).catch(() => {})}
              className="w-7 h-7 rounded-full flex items-center justify-center text-text-muted hover:text-accent-cyan hover:bg-bg-hover/60 cursor-pointer"
              aria-label={intl.formatMessage({ id: 'speaking.listenLine' })}
              title={intl.formatMessage({ id: 'speaking.listenLine' })}
            >
              <Icon icon="lucide:volume-2" width={14} />
            </button>
          </div>
          <p className="text-xs text-text-muted leading-snug line-clamp-2">{score.improved.question}</p>
          <p className="mt-1.5 text-sm text-text-primary leading-relaxed whitespace-pre-line">{score.improved.text}</p>
        </section>
      )}
    </div>
  );
}

/** Starts a run in the learner's own words, the kind that can be marked. */
export function TakeForBand({ onTake }: { onTake: () => void }) {
  return (
    <button
      onClick={onTake}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-accent-cyan text-bg-primary hover:opacity-90 transition-opacity cursor-pointer"
    >
      <Icon icon="lucide:award" width={14} /> <FormattedMessage id="speaking.scoreTake" />
    </button>
  );
}

/** What to do next about a score, on a tint: it sits inside the results card, so no border of its own. */
function Prompt({ action, children }: { action: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mt-4 rounded-xl bg-accent-cyan/[0.08] p-3.5 flex flex-wrap items-center gap-3">
      <p className="flex-1 min-w-[11rem] text-xs text-text-secondary leading-relaxed">{children}</p>
      {action}
    </div>
  );
}

/** At the end of a shadowed run: why there's no band, and the run that gets one. */
export function ShadowedRun({ onTake }: { onTake: () => void }) {
  return (
    <Prompt action={<TakeForBand onTake={onTake} />}><FormattedMessage id="speaking.scoreShadowed" /></Prompt>
  );
}

/** At the end of a run: get it marked, or why it can't be yet — then the bands. */
export function SpeakingScorePanel({ run, scoring: s, onTake }: { run: SpokenRun; scoring: IeltsSpeakingScoring; onTake: () => void }) {
  // The run just ended: marking it is likely next.
  useEffect(() => warm('/ai-ielts-speaking'), []);
  if (s.result) {
    return (
      <div className="mt-4 pt-4 border-t border-border animate-fade-in">
        <SpeakingBands saved={s.result} />
        <button onClick={onTake} disabled={s.scoring} className="btn-3d mt-4 w-full disabled:opacity-60 px-4 py-2.5 text-sm bg-accent-cyan text-bg-primary font-bold flex items-center justify-center gap-2">
          <Icon icon={s.scoring ? 'lucide:loader-2' : 'lucide:rotate-ccw'} className={s.scoring ? 'animate-spin' : ''} />
          <FormattedMessage id={s.scoring ? 'writing.ieltsScoring' : 'speaking.scoreTryAgain'} />
        </button>
      </div>
    );
  }
  if (!run.enough) {
    return (
      <Prompt action={<TakeForBand onTake={onTake} />}>
        <FormattedMessage id={run.readModel ? 'speaking.scoreReadModel' : 'speaking.scoreSayMore'} values={{ count: MIN_SPOKEN_WORDS }} />
      </Prompt>
    );
  }
  return (
    <Prompt
      action={(
        <button
          onClick={() => void s.score(run)}
          disabled={s.scoring}
          className="btn-3d px-4 py-2 text-sm bg-accent-cyan text-bg-primary font-bold disabled:opacity-60 flex items-center gap-2"
        >
          <Icon icon={s.scoring ? 'lucide:loader-2' : 'lucide:award'} className={s.scoring ? 'animate-spin' : ''} />
          <FormattedMessage id={s.scoring ? 'writing.ieltsScoring' : 'writing.ieltsGetScore'} />
          {s.locked && <span className="text-[9px] px-1 py-px rounded bg-bg-primary/20 font-extrabold uppercase tracking-wider">Pro</span>}
        </button>
      )}
    >
      <FormattedMessage id="speaking.scoreOffer" />
    </Prompt>
  );
}

/** The last time this conversation was marked, folded away until it's wanted. */
export function LastSpeakingScore({ saved }: { saved: SavedSpeakingScore }) {
  const intl = useIntl();
  return (
    <details className="group mt-3 rounded-xl border border-border bg-bg-card">
      <summary className="flex items-center gap-2 px-4 py-2.5 text-xs text-text-secondary cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        <Icon icon="lucide:award" width={14} className="text-accent-cyan" />
        <span className="flex-1">
          <FormattedMessage
            id="speaking.scoreLast"
            values={{
              band: <b className="text-text-primary tabular-nums">{rangeLabel(bandRange(saved.score))}</b>,
              date: intl.formatDate(saved.at, { day: 'numeric', month: 'short' }),
            }}
          />
        </span>
        <Icon icon="lucide:chevron-down" width={14} className="transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-border p-4"><SpeakingBands saved={saved} /></div>
    </details>
  );
}
