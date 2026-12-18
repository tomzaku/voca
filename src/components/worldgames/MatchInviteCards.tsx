import { FormattedMessage } from 'react-intl';
import type { Look } from '../../game/wardrobe';
import type { MatchGame } from '../../lib/worldLive';
import { GlassCard } from './GlassCard';
import { LookSprite } from './LookSprite';
import { LEARN_GAMES, PEER_GAMES } from './peerGames';
import { Kbd, PixelIcon } from './pixel';
import './talkCall.css';

const button = 'flex items-center justify-center gap-1.5 rounded-2xl py-3 text-[15px] font-extrabold transition-colors';
const learning = (game: MatchGame) => LEARN_GAMES.some((g) => g.game === game);

/** The other player, with the game's mark on their avatar, and what's being asked. */
function Who({ name, look, game, line }: { name: string; look: Look; game: MatchGame; line: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <span className="relative shrink-0">
        <span className="w-12 h-12 rounded-full bg-bg-hover overflow-hidden grid place-items-center">
          <LookSprite look={look} scale={2} />
        </span>
        <span className={`absolute -right-1 -bottom-1 w-6 h-6 rounded-full grid place-items-center ring-2 ring-bg-secondary ${learning(game) ? 'bg-accent-cyan' : 'bg-accent-purple'} text-bg-primary`}>
          <PixelIcon name={PEER_GAMES[game].icon} size={1} />
        </span>
      </span>
      <div className="flex-1 min-w-0">
        <p className="truncate text-[17px] font-extrabold">{name}</p>
        <p className="text-[13px] text-text-muted leading-snug">{line}</p>
      </div>
    </div>
  );
}

/** Someone asks you to play: yes or not now. */
export function InviteCard({ name, look, game, onAnswer }: { name: string; look: Look; game: MatchGame; onAnswer: (ok: boolean) => void }) {
  return (
    <GlassCard width={400}>
      <Who name={name} look={look} game={game} line={<FormattedMessage id="world.liveInvite" values={{ game }} />} />
      <div className="grid grid-cols-2 gap-3 mt-5">
        <button onClick={() => onAnswer(false)} className={`${button} bg-bg-hover hover:brightness-110`}>
          <FormattedMessage id="world.busNotNow" /> <Kbd>N</Kbd>
        </button>
        <button onClick={() => onAnswer(true)} className={`${button} bg-accent-green text-bg-primary hover:brightness-110`}>
          <FormattedMessage id="world.play" /> <Kbd>Y</Kbd>
        </button>
      </div>
    </GlassCard>
  );
}

/** You asked someone to play, and wait for their answer. */
export function AskingCard({ name, look, game, onCancel }: { name: string; look: Look; game: MatchGame; onCancel: () => void }) {
  return (
    <GlassCard width={400}>
      <div className="flex items-center gap-3">
        <div className="flex-1 min-w-0"><Who name={name} look={look} game={game} line={<FormattedMessage id="world.liveAsking" values={{ game }} />} /></div>
        <span className="call-bars call-bars-live" aria-hidden><i /><i /><i /><i /></span>
      </div>
      <button onClick={onCancel} className={`${button} w-full mt-5 bg-[#e2445f] text-white hover:brightness-110`}>
        <FormattedMessage id="world.liveCancel" /> <Kbd>Esc</Kbd>
      </button>
    </GlassCard>
  );
}
