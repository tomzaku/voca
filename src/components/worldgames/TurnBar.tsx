import { FormattedMessage } from 'react-intl';
import { PixelButton } from './pixel';
import { PixelIcon } from './pixel/PixelIcon';
import './talkCall.css';

/**
 * Whose line it is and how much of it has come through. With captions on, the
 * line moves on by itself when it's been read (lineTurn): the bar turns green
 * and fills for the moment it waits, and the button is only for skipping
 * ahead. Without them, the button is how it moves on.
 */
export function TurnBar({ name, myTurn, auto, pct, wait, waitKey, stuck, next, onNext }: {
  name: string;
  myTurn: boolean;
  /** Your voice is being followed, so the line ends by itself. */
  auto: boolean;
  /** How much of the line has been heard. */
  pct: number;
  /** Read: moving on after this many ms. */
  wait: number | null;
  /** Changes whenever the wait starts over. */
  waitKey: string;
  stuck: boolean;
  /** Who reads after this line. */
  next: 'me' | 'them' | 'end';
  onNext: () => void;
}) {
  const done = myTurn && wait !== null;
  const tone = done ? 'text-accent-green' : myTurn ? 'text-accent-cyan' : 'text-accent-purple';
  const title = done ? (next === 'them' ? 'world.talkGotIt' : next === 'me' ? 'world.talkGotItMe' : 'world.talkGotItEnd')
    : myTurn ? 'world.talkYourTurn' : 'world.talkTheirTurn';
  return (
    <div className={`mt-3 rounded-2xl bg-bg-primary px-4 py-3 ${myTurn ? 'ring-2' : ''} ${done ? 'ring-accent-green/60' : 'ring-accent-cyan/50'}`}>
      <div className="flex items-center gap-3">
        <span className={`shrink-0 ${tone} ${myTurn && auto && !done ? 'turn-mic' : ''}`} aria-hidden><PixelIcon name={done ? 'check' : 'mic'} size={2} /></span>
        <div className="flex-1 min-w-0">
          <p className={`text-[14px] font-extrabold leading-snug ${tone}`} aria-live="polite"><FormattedMessage id={title} values={{ name }} /></p>
          {myTurn && !done && (
            <p className="text-[12px] text-text-muted leading-snug">
              <FormattedMessage id={!auto ? 'world.talkTurnManual' : stuck ? 'world.talkTurnStuck' : 'world.talkTurnAuto'} />
            </p>
          )}
        </div>
        {myTurn && (
          <PixelButton size="sm" tone={!auto || (stuck && !done) ? 'gold' : 'paper'} onClick={onNext}>
            <FormattedMessage id="world.talkNextLine" />
          </PixelButton>
        )}
      </div>
      {(auto || !myTurn) && (
        <div className="mt-2 h-1.5 rounded-full bg-bg-hover overflow-hidden" aria-hidden>
          {done
            ? <div key={waitKey} className="turn-wait h-full rounded-full bg-accent-green" style={{ animationDuration: `${wait}ms` }} />
            : <div className={`h-full rounded-full transition-[width] duration-300 ${myTurn ? 'bg-accent-cyan' : 'bg-accent-purple'}`} style={{ width: `${pct}%` }} />}
        </div>
      )}
    </div>
  );
}
