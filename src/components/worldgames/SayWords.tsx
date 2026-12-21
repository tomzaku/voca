import { FormattedMessage, useIntl } from 'react-intl';
import { useSayWord, useSayWords } from '../../hooks/useSayWords';
import { canScorePronunciation } from '../../lib/pronunciation';
import { VERDICT_ID, tone } from '../pronunciation/styles';
import { HudTop, PixelBar, PixelButton, PixelIcon, PixelLoader } from './pixel';
import { ChatCaption, ChatReply, KeeperChat, KeeperPanel } from './KeeperChat';
import { PX_TONE, PxSounds } from './PxPronunciation';
import { useWorld } from './world';

// The plan's say-words task, as a turn with the speaking keeper: they hand
// you a word, your side holds the big mic, say it. A good enough try counts
// and the next word comes up on its own; a weaker one shows which sounds
// missed, to try again or skip. The flow is hooks/useSayWords.

export function SayWords() {
  const { word, turn, said, needed, done, next } = useSayWords(useWorld().wordPool);

  if (!word) {
    return (
      <KeeperPanel skill="speaking">
        <p className="text-[16px] leading-relaxed"><FormattedMessage id="world.steleNoWords" /></p>
      </KeeperPanel>
    );
  }

  return (
    <>
      <HudTop>
        <div className="flex items-center gap-4">
          <span className="px-title text-[var(--px-accent)] max-sm:hidden"><FormattedMessage id="world.actSayWords" /></span>
          <PixelBar
            className="flex-1"
            pct={Math.round((said / needed) * 100)}
            color="var(--px-good)"
            label={<FormattedMessage id="world.sayProgress" values={{ said, needed }} />}
          />
        </div>
      </HudTop>
      <OneWord key={`${word}-${turn}`} word={word} done={done} onNext={next} />
    </>
  );
}

function OneWord({ word, done, onNext }: { word: string; done: boolean; onNext: () => void }) {
  const intl = useIntl();
  const { data, headword, ipas, take, result, passed, listen } = useSayWord(word, onNext);

  const recording = take.phase === 'recording';
  const working = take.phase === 'working';
  const us = data?.phonetics?.['en-US'] ?? ipas[0];

  // Once today's count is met it says so where the keeper asks, rather than
  // in a line of its own above the chat.
  const caption = (
    <ChatCaption
      label={<FormattedMessage id="world.sayAsk" />}
      aside={done && (
        <span className="inline-flex items-center gap-1 text-[var(--px-good)]">
          <PixelIcon name="check" size={1} /> <FormattedMessage id="world.sayDone" />
        </span>
      )}
    />
  );

  if (!data) {
    return (
      <KeeperChat
        skill="speaking"
        caption={caption}
        shows={<span className="px-num text-[40px] leading-none text-[var(--px-gold)]">{word}</span>}
        reply={<PixelLoader label={word} />}
      />
    );
  }

  return (
    <KeeperChat
      skill="speaking"
      caption={caption}
      shows={(
        <div>
          <button
            className="inline-flex items-center gap-2 px-num text-[44px] leading-none text-[var(--px-gold)] hover:brightness-125"
            onClick={listen}
            aria-label={intl.formatMessage({ id: 'world.practiceListen' })}
          >
            {headword} <PixelIcon name="speaker" size={3} className="text-[var(--px-sky)]" />
          </button>
          {us && <p className="mt-1 text-[15px] text-[var(--px-muted)]">/{us}/</p>}
          {data.translation && <p className="mt-1 text-[17px] text-[var(--px-sky)]">{data.translation}</p>}
        </div>
      )}
      reply={(
        <ChatReply>
          {!canScorePronunciation() ? (
            <>
              <p className="text-[14px] text-[var(--px-muted)]"><FormattedMessage id="world.practiceRepeat" /></p>
              <PixelButton tone="paper" block onClick={onNext}><FormattedMessage id="world.sayNextWord" /> →</PixelButton>
            </>
          ) : (
            <>
              <PixelButton
                tone={recording ? 'bad' : 'red'}
                block
                className="!text-[18px] !py-4"
                onClick={recording ? take.stop : take.start}
                disabled={working || ipas.length === 0}
              >
                <PixelIcon name="mic" size={3} />
                <FormattedMessage id={recording ? 'world.sayStop' : result ? 'world.sayAgain' : 'world.sayTap'} />
              </PixelButton>

              {/* Held open so the buttons don't jump as the status comes and goes. */}
              <div className="min-h-[3rem] text-center">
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
                <div className="flex justify-end">
                  <PixelButton tone="paper" onClick={onNext}><FormattedMessage id="world.sayNextWord" /> →</PixelButton>
                </div>
              )}
            </>
          )}
        </ChatReply>
      )}
    />
  );
}
