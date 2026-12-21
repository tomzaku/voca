import { FormattedMessage, useIntl } from 'react-intl';
import { useSayWord, useSayWords } from '../../hooks/useSayWords';
import { canScorePronunciation } from '../../lib/pronunciation';
import { VERDICT_ID, tone } from '../pronunciation/styles';
import { HudCenter, PixelBar, PixelButton, PixelIcon, PixelLoader } from './pixel';
import { PX_TONE, PxSounds } from './PxPronunciation';
import { useWorld } from './world';

// The plan's say-words task: a word, a big mic, say it. A good enough try
// counts and the next word comes up on its own; a weaker one shows which
// sounds missed, to try again or skip. The flow is hooks/useSayWords.

export function SayWords() {
  const { word, turn, said, needed, done, next } = useSayWords(useWorld().wordPool);

  if (!word) return <HudCenter><p className="text-center"><FormattedMessage id="world.steleNoWords" /></p></HudCenter>;

  return (
    <HudCenter>
      <PixelBar
        pct={Math.round((said / needed) * 100)}
        color="var(--px-good)"
        label={<FormattedMessage id="world.sayProgress" values={{ said, needed }} />}
      />
      {done && (
        <p className="mt-2 text-center text-[var(--px-good)] px-title flex items-center justify-center gap-1.5">
          <PixelIcon name="check" size={2} /> <FormattedMessage id="world.sayDone" />
        </p>
      )}
      <OneWord key={`${word}-${turn}`} word={word} onNext={next} />
    </HudCenter>
  );
}

function OneWord({ word, onNext }: { word: string; onNext: () => void }) {
  const intl = useIntl();
  const { data, headword, ipas, take, result, passed, listen } = useSayWord(word, onNext);

  if (!data) return <div className="mt-6"><PixelLoader label={word} /></div>;

  const recording = take.phase === 'recording';
  const working = take.phase === 'working';
  const us = data.phonetics?.['en-US'] ?? ipas[0];

  return (
    <div className="mt-5 text-center">
      <button
        className="inline-flex items-center gap-2 px-num text-[48px] leading-none text-[var(--px-gold)] hover:brightness-125"
        onClick={listen}
        aria-label={intl.formatMessage({ id: 'world.practiceListen' })}
      >
        {headword} <PixelIcon name="speaker" size={3} className="text-[var(--px-sky)]" />
      </button>
      {us && <p className="mt-1 text-[15px] text-[var(--px-muted)]">/{us}/</p>}
      {data.translation && <p className="mt-1 text-[17px] text-[var(--px-sky)]">{data.translation}</p>}

      {!canScorePronunciation() ? (
        <>
          <p className="mt-4 text-[14px] text-[var(--px-muted)]"><FormattedMessage id="world.practiceRepeat" /></p>
          <PixelButton tone="paper" className="mt-3" onClick={onNext}><FormattedMessage id="world.sayNextWord" /> →</PixelButton>
        </>
      ) : (
        <>
          <PixelButton
            tone={recording ? 'bad' : 'red'}
            className="mt-5 !text-[18px] !px-6 !py-4"
            onClick={recording ? take.stop : take.start}
            disabled={working || ipas.length === 0}
          >
            <PixelIcon name="mic" size={3} />
            <FormattedMessage id={recording ? 'world.sayStop' : result ? 'world.sayAgain' : 'world.sayTap'} />
          </PixelButton>

          <div className="mt-3 min-h-[3rem]">
            {recording && <PixelBar pct={Math.round(take.level * 100)} color="var(--px-bad)" label={<FormattedMessage id="pron.listening" />} />}
            {working && <p className="text-[13px] text-[var(--px-muted)]"><FormattedMessage id="pron.checking" /></p>}
            {take.phase === 'denied' && <p className="text-[13px] text-[var(--px-bad)]"><FormattedMessage id="pron.denied" /></p>}
            {take.phase === 'error' && <p className="text-[13px] text-[var(--px-bad)]"><FormattedMessage id="pron.error" /></p>}
            {take.phase === 'idle' && take.empty && <p className="text-[13px] text-[var(--px-muted)]"><FormattedMessage id="pron.nothingHeard" /></p>}
            {result && (
              <>
                <p className={`px-title ${PX_TONE[tone(result.score)].text}`}>
                  {result.score} · <FormattedMessage id={VERDICT_ID[tone(result.score)]} />
                </p>
                {!passed && <div className="flex justify-center"><PxSounds phones={result.phones} /></div>}
              </>
            )}
          </div>

          {!passed && (
            <button onClick={onNext} className="mt-2 px-title !text-[12px] text-[var(--px-muted)] hover:text-[var(--px-text)]">
              <FormattedMessage id="world.sayNextWord" /> →
            </button>
          )}
        </>
      )}
    </div>
  );
}
