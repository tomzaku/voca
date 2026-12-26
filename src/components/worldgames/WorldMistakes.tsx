import type { ReactNode } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { LEARNED, mistakeKey } from '../../lib/mistakes';
import { playCorrect, playWrong } from '../../lib/sfx';
import { speakText } from '../../lib/tts';
import { useMistakeSession, useSpokenTry, useWrittenTry, type MistakeTurn } from '../mistakeSession';
import { HudCenter, PixelButton, PixelIcon, PixelLoader } from './pixel';
import { useChromeClose } from './pixel/ActivityChrome';
import { ChatCaption, ChatReply, KeeperChat, KeeperPanel } from './KeeperChat';

// Your own mistakes with Thầy Năm: he reads back what you said or wrote, you
// put it right — aloud, or typed when it was writing. The round is the My
// mistakes page's (../mistakeSession), so one learned here is learned there.

export function WorldMistakes() {
  const session = useMistakeSession();
  const leave = useChromeClose();
  if (session.at === 'loading') return <KeeperPanel skill="grammar"><PixelLoader label={<FormattedMessage id="speaking.mistakesTitle" />} /></KeeperPanel>;
  if (session.at === 'none') {
    return (
      <KeeperPanel skill="grammar" title={<FormattedMessage id="speaking.mistakesEmpty" />}>
        <p className="text-[16px] leading-relaxed"><FormattedMessage id="speaking.mistakesEmptyNote" /></p>
      </KeeperPanel>
    );
  }
  if (session.at === 'done') {
    const { right, total, more, again } = session;
    return (
      <HudCenter onClose={leave ?? undefined}>
        <p className="px-title !text-[12px] text-[var(--px-muted)] text-center"><FormattedMessage id="speaking.mistakesDone" /></p>
        <p className={`px-title !text-[40px] text-center my-2 px-num ${right === total ? 'text-[var(--px-good)]' : 'text-[var(--px-gold)]'}`}>{right} / {total}</p>
        {more > 0 && <PixelButton tone="gold" block onClick={again}><FormattedMessage id="speaking.mistakesMore" values={{ count: more }} /></PixelButton>}
      </HudCenter>
    );
  }
  const { turn, index, cards } = session;
  const Turn = turn.mistake.source === 'writing' ? Written : Spoken;
  const onFirst = (ok: boolean) => { if (ok) playCorrect(); else playWrong(); turn.onFirst(ok); };
  return <Turn key={mistakeKey(turn.mistake)} {...turn} onFirst={onFirst} aside={`${index + 1} / ${cards.length}`} />;
}

type TurnProps = MistakeTurn & { aside: string };

/** His side: what was wrong, and once you've tried, how it should be. */
function Chat({ turn, right, shown, reply }: { turn: TurnProps; right: boolean; shown: boolean; reply: ReactNode }) {
  const intl = useIntl();
  const { mistake, ask, fresh, step, aside, onDismiss } = turn;
  const written = mistake.source === 'writing';
  const steps = intl.formatMessage({ id: 'speaking.mistakesSteps' }, { step, total: LEARNED });
  return (
    <KeeperChat
      skill="grammar"
      caption={<ChatCaption label={<FormattedMessage id={fresh ? 'speaking.mistakesFresh' : written ? 'speaking.mistakesYouWrote' : 'speaking.mistakesYouSaid'} />} aside={aside} />}
      line={intl.formatMessage({ id: 'world.mistakeLine' })}
      shows={(
        <div className="space-y-2">
          <p className="text-[19px] font-bold leading-snug text-[var(--px-muted)] line-through decoration-[var(--px-bad)] decoration-2">{ask.said}</p>
          {shown && (
            <>
              <p className={`flex items-start gap-2 text-[19px] font-bold leading-snug ${right ? 'text-[var(--px-good)]' : 'text-[var(--px-gold)]'}`}>
                {right && <PixelIcon name="check" size={2} className="shrink-0 mt-1" />}
                <span className="min-w-0 flex-1">{ask.better}</span>
                <button type="button" onClick={() => void speakText(ask.better).catch(() => {})} aria-label={intl.formatMessage({ id: 'world.practiceListen' })} className="shrink-0 mt-1 text-[var(--px-sky)]">
                  <PixelIcon name="speaker" size={2} />
                </button>
              </p>
              {fresh && <p className="text-[14px] leading-snug text-[var(--px-muted)]"><s>{mistake.said}</s> → <b>{mistake.better}</b></p>}
              {mistake.why && <p className="text-[14px] leading-snug text-[var(--px-muted)]">{mistake.why}</p>}
            </>
          )}
          <div className="flex items-center justify-between gap-3">
            <span role="img" aria-label={steps} title={steps} className="flex gap-1">
              {Array.from({ length: LEARNED }, (_, i) => <span key={i} className={`w-2.5 h-2.5 ${i < step ? 'bg-[var(--px-good)]' : 'bg-white/15'}`} />)}
            </span>
            {!fresh && (
              <button type="button" onClick={onDismiss} className="text-[12px] font-bold text-[var(--px-muted)] hover:text-[var(--px-text)]">
                <FormattedMessage id={written ? 'speaking.mistakesNotMineWritten' : 'speaking.mistakesNotMine'} />
              </button>
            )}
          </div>
        </div>
      )}
      reply={<ChatReply>{reply}</ChatReply>}
    />
  );
}

const Next = ({ onNext, focus }: { onNext: () => void; focus?: boolean }) => (
  <PixelButton tone="gold" block autoFocus={focus} onClick={onNext}><FormattedMessage id="speaking.mistakesNext" /> →</PixelButton>
);
const Show = ({ onClick }: { onClick: () => void }) => (
  <PixelButton tone="paper" size="sm" type="button" onClick={onClick}><PixelIcon name="eye" size={2} /> <FormattedMessage id="speaking.mistakesShow" /></PixelButton>
);

function Spoken(turn: TurnProps) {
  const { rec, right, shown, noMic, peek, saidIt } = useSpokenTry(turn);
  const recording = rec.phase === 'recording';
  const busy = rec.phase === 'requesting' || rec.phase === 'thinking';
  const text = recording ? rec.live : rec.heard;
  return (
    <Chat
      turn={turn} right={right} shown={shown}
      reply={(
        <>
          {text && <p className={`text-[16px] font-semibold ${recording ? 'italic text-[var(--px-muted)]' : right ? 'text-[var(--px-good)]' : 'text-[var(--px-bad)]'}`}>“{text}”</p>}
          {rec.phase === 'denied' && <p className="text-[13px] text-[var(--px-bad)]"><FormattedMessage id="conversation.recordDenied" /></p>}
          {rec.phase !== 'denied' && rec.heard === '' && !recording && !busy && <p className="text-[13px] text-[var(--px-muted)]"><FormattedMessage id="conversation.recordNothingHeard" /></p>}
          {noMic
            ? !shown && <PixelButton tone="red" block onClick={saidIt}><PixelIcon name="check" size={2} /> <FormattedMessage id="conversation.saidIt" /></PixelButton>
            : (
              <PixelButton tone={recording ? 'bad' : shown ? 'paper' : 'red'} block onClick={recording ? rec.stop : rec.start} disabled={busy}>
                <PixelIcon name="mic" size={2} /> <FormattedMessage id={recording ? 'conversation.recordStop' : rec.heard !== null ? 'conversation.recordAgain' : 'speaking.mistakesSayRight'} />
              </PixelButton>
            )}
          {shown ? <Next onNext={turn.onNext} /> : <div className="flex justify-end"><Show onClick={peek} /></div>}
        </>
      )}
    />
  );
}

function Written(turn: TurnProps) {
  const intl = useIntl();
  const { text, setText, typed, right, shown, peek, check } = useWrittenTry(turn);
  return (
    <Chat
      turn={turn} right={right} shown={shown}
      reply={shown ? (
        <>
          {typed !== null && !right && <p className="text-[16px] font-semibold text-[var(--px-bad)]">{typed}</p>}
          <Next onNext={turn.onNext} focus />
        </>
      ) : (
        <form onSubmit={check} className="space-y-3">
          <input
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label={intl.formatMessage({ id: 'speaking.mistakesWriteRight' })}
            placeholder={intl.formatMessage({ id: 'speaking.mistakesWriteRight' })}
            // The browser mustn't do the spelling.
            spellCheck={false}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            className="px-inset px-notch w-full px-3 py-2.5 text-[17px] font-semibold text-[var(--px-text)] placeholder:text-[var(--px-muted)] focus:outline-none"
          />
          <PixelButton tone="red" block type="submit" disabled={!text.trim()}><PixelIcon name="check" size={2} /> <FormattedMessage id="speaking.mistakesCheck" /></PixelButton>
          <div className="flex justify-end"><Show onClick={peek} /></div>
        </form>
      )}
    />
  );
}
