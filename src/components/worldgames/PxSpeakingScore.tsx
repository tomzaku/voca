import { useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { FormattedMessage, useIntl } from 'react-intl';
import type { IeltsConversation } from '../../data/englishIelts';
import { useAuth } from '../../hooks/useAuth';
import { useIeltsSpeakingScore } from '../../hooks/useIeltsSpeakingScore';
import type { ScriptLine } from '../../hooks/useScriptPlayer';
import { bandRange, MIN_SPOKEN_WORDS, rangeLabel, spokenRun } from '../../lib/ieltsSpeakingScore';
import { warm } from '../../lib/api';
import { speakText } from '../../lib/tts';
import type { TurnLog } from '../scriptPractice';
import { PixelButton, PixelIcon, PixelLoader } from './pixel';

// The examiner's bands at the end of an IELTS run on the stage — the Speak
// page's score (useIeltsSpeakingScore) in the world's dress. Mounted for the
// finished run, so the next one starts with nothing marked.

const bandColor = (b: number) => (b >= 7 ? 'var(--px-good)' : b >= 5.5 ? 'var(--px-gold)' : 'var(--px-bad)');

export function PxSpeakingScore({ id, part, lines, log }: { id: string; part: IeltsConversation['part']; lines: ScriptLine[]; log: TurnLog }) {
  const intl = useIntl();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { score, scoring, result, locked } = useIeltsSpeakingScore(id, part);
  const run = useMemo(() => spokenRun(lines, log.results), [lines, log.results]);

  useEffect(() => warm('/ai-ielts-speaking'), []);

  if (scoring && !result) return <PixelLoader label={<FormattedMessage id="writing.ieltsScoring" />} />;
  if (!result) {
    if (!run.enough) {
      return (
        <p className="text-[14px] text-[var(--px-muted)] leading-snug">
          <FormattedMessage id={run.readModel ? 'speaking.scoreReadModel' : 'speaking.scoreSayMore'} values={{ count: MIN_SPOKEN_WORDS }} />
        </p>
      );
    }
    return (
      <div className="px-inset px-notch p-3 flex flex-wrap items-center gap-3">
        <p className="flex-1 min-w-[180px] text-[14px] leading-snug">
          <FormattedMessage id={!locked ? 'speaking.scoreOffer' : user ? 'writing.ieltsProFeature' : 'writing.ieltsSignInPro'} />
        </p>
        {locked ? (
          <PixelButton tone="gold" onClick={() => navigate('/pro')}><PixelIcon name="star" size={2} /> <FormattedMessage id="world.stelePro" /></PixelButton>
        ) : (
          <PixelButton tone="red" onClick={() => void score(run)}><PixelIcon name="cap" size={2} /> <FormattedMessage id="writing.ieltsGetScore" /></PixelButton>
        )}
      </div>
    );
  }

  const { score: s, pronunciation } = result;
  const range = bandRange(s);
  const chips: [string, string, string][] = [
    ['speaking.scoreFluency', s.bandFluency.toFixed(1), bandColor(s.bandFluency)],
    ['speaking.scoreVocabulary', s.bandLexical.toFixed(1), bandColor(s.bandLexical)],
    ['speaking.scoreGrammar', s.bandGrammar.toFixed(1), bandColor(s.bandGrammar)],
    ...(pronunciation === null ? [] : [['speaking.scoreSounds', `${pronunciation}%`, 'var(--px-text)'] as [string, string, string]]),
  ];
  return (
    <div className="px-inset px-notch p-3 max-h-[44vh] overflow-y-auto">
      <div className="flex items-center gap-4">
        <div className="text-center shrink-0">
          <div className="px-num text-[32px] leading-none" style={{ color: bandColor(range.low) }}>{rangeLabel(range)}</div>
          <div className="px-title !text-[10px] text-[var(--px-muted)] mt-1"><FormattedMessage id="speaking.scoreEstimate" /></div>
        </div>
        <p className="text-[14px] leading-snug">{s.summary}</p>
      </div>
      <div className={`grid grid-cols-2 gap-1.5 mt-3 ${chips.length === 4 ? 'sm:grid-cols-4' : 'sm:grid-cols-3'}`}>
        {chips.map(([label, value, color]) => (
          <div key={label} className="px-notch bg-[var(--px-paper-2)] p-2 text-center">
            <div className="px-num text-[22px] leading-none" style={{ color }}>{value}</div>
            <div className="px-title !text-[10px] text-[var(--px-muted)] mt-1 leading-tight"><FormattedMessage id={label} /></div>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[12px] text-[var(--px-muted)] leading-snug">
        <FormattedMessage id={pronunciation === null ? 'speaking.scoreNoSounds' : 'speaking.scoreNote'} />
      </p>
      {s.strengths.length > 0 && (
        <>
          <p className="px-title !text-[11px] text-[var(--px-good)] mt-3"><FormattedMessage id="speaking.scoreStrengths" /></p>
          <ul className="list-disc pl-5 text-[14px] leading-snug space-y-0.5">{s.strengths.map((x) => <li key={x}>{x}</li>)}</ul>
        </>
      )}
      {s.fixes.length > 0 && (
        <>
          <p className="px-title !text-[11px] text-[var(--px-gold)] mt-3"><FormattedMessage id="speaking.scoreFixes" /></p>
          <ul className="text-[14px] leading-snug space-y-2 mt-1">
            {s.fixes.map((f, i) => (
              <li key={i}>
                <del className="text-[var(--px-muted)]">{f.said}</del> → <ins className="font-bold no-underline">{f.better}</ins>
                {f.why && <span className="block text-[13px] text-[var(--px-muted)]">{f.why}</span>}
              </li>
            ))}
          </ul>
        </>
      )}
      {s.improved && (
        <>
          <p className="px-title !text-[11px] text-[var(--px-sky)] mt-3 flex items-center gap-2">
            <FormattedMessage id="speaking.scoreImproved" />
            <button
              onClick={() => void speakText(s.improved!.text).catch(() => {})}
              className="hover:brightness-125"
              title={intl.formatMessage({ id: 'speaking.listenLine' })}
              aria-label={intl.formatMessage({ id: 'speaking.listenLine' })}
            >
              <PixelIcon name="speaker" size={2} />
            </button>
          </p>
          <p className="text-[13px] text-[var(--px-muted)] leading-snug line-clamp-2">{s.improved.question}</p>
          <p className="mt-1 text-[15px] leading-relaxed whitespace-pre-line">{s.improved.text}</p>
        </>
      )}
    </div>
  );
}
