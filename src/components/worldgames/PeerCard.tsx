import type { ReactNode } from 'react';
import { FormattedMessage } from 'react-intl';
import { REACTION_ICONS } from '../../game/reactions';
import type { Look } from '../../game/wardrobe';
import type { FriendStatus } from '../../lib/friendsApi';
import type { MatchGame } from '../../lib/worldLive';
import { GlassCard } from './GlassCard';
import { LookSprite } from './LookSprite';
import { FUN_GAMES, LEARN_GAMES } from './peerGames';
import { Kbd, PixelIcon } from './pixel';

const chip = 'flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-extrabold transition-colors disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent';

function Section({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <section className="mt-4">
      <p className="mb-2 text-[12px] font-extrabold uppercase tracking-wide text-text-muted">{title}</p>
      {children}
    </section>
  );
}

/**
 * Another player, tapped in Huế: message them, learn or play together, or say hi. With `guest`
 * (either of you signed out) everything is still shown, but only waving and going to them work.
 */
export function PeerCard({ name, look, friend, guest, onSignIn, onMessage, onGoTo, onBefriend, onAsk, onWave, onFlower, onClose }: {
  name: string;
  look: Look;
  friend?: FriendStatus;
  /** Why the rest is off, when one of you is a guest. */
  guest?: ReactNode;
  /** Shown with `guest` when it's you who is signed out. */
  onSignIn?: () => void;
  onMessage: () => void;
  onGoTo: () => void;
  onBefriend: () => void;
  onAsk: (game: MatchGame) => void;
  onWave: () => void;
  onFlower: () => void;
  onClose: () => void;
}) {
  return (
    <GlassCard>
        <div className="flex items-center gap-3">
          <span className="w-12 h-12 rounded-full bg-bg-hover overflow-hidden grid place-items-center shrink-0">
            <LookSprite look={look} scale={2} />
          </span>
          <div className="flex-1 min-w-0">
            <p className="truncate text-[17px] font-extrabold">{name}</p>
            <p className="text-[13px] text-text-muted"><FormattedMessage id="world.livePeer" /></p>
          </div>
        </div>

        {guest && (
          <div className="mt-4 rounded-2xl bg-bg-primary px-4 py-3 text-[13px] leading-snug text-text-secondary">
            <p className="flex gap-2"><span className="text-accent-yellow shrink-0"><PixelIcon name="key" size={2} /></span> <span>{guest}</span></p>
            {onSignIn && (
              <button onClick={onSignIn} className={`${chip} w-full mt-3 bg-accent-cyan text-bg-primary hover:brightness-110`}>
                <FormattedMessage id="world.liveSignInShort" />
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2 mt-4">
          <button onClick={onMessage} disabled={!!guest} className={`${chip} bg-accent-cyan text-bg-primary hover:brightness-110`}>
            <PixelIcon name="mail" size={2} /> <FormattedMessage id="world.dmShort" /> <Kbd>M</Kbd>
          </button>
          <button onClick={onGoTo} className={`${chip} bg-bg-hover hover:brightness-110`}>
            <PixelIcon name="compass" size={2} /> <FormattedMessage id="world.liveGoTo" /> <Kbd>G</Kbd>
          </button>
          {friend && friend !== 'you' && (
            <button onClick={onBefriend} disabled={!!guest || friend === 'friends' || friend === 'sent'}
              className={`${chip} col-span-2 ${friend === 'received' ? 'bg-accent-green text-bg-primary' : 'border border-border text-text-secondary hover:bg-bg-hover'}`}>
              <PixelIcon name="people" size={2} /> <FormattedMessage id={`world.friend.${friend}`} />
            </button>
          )}
        </div>

        <Section title={<FormattedMessage id="world.peerLearn" />}>
          <ul className="space-y-1">
            {LEARN_GAMES.map((g) => (
              <li key={g.game}>
                <button onClick={() => onAsk(g.game)} disabled={!!guest} className="w-full flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-bg-hover disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent">
                  <span className={`w-9 h-9 rounded-xl grid place-items-center shrink-0 ${g.game === 'talk' ? 'bg-accent-cyan text-bg-primary' : 'bg-accent-cyan/15 text-accent-cyan'}`}>
                    <PixelIcon name={g.icon} size={2} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-extrabold leading-tight"><FormattedMessage id={g.title} /></span>
                    {g.hint && <span className="block text-[12px] text-text-muted leading-snug"><FormattedMessage id={g.hint} /></span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Section>

        <Section title={<FormattedMessage id="world.peerPlay" />}>
          <div className="grid grid-cols-3 gap-2">
            {FUN_GAMES.map((g) => (
              <button key={g.game} onClick={() => onAsk(g.game)} disabled={!!guest} className={`${chip} flex-col !gap-1 bg-bg-hover/60 hover:bg-bg-hover text-[12px] text-text-secondary`}>
                <span className="text-accent-purple"><PixelIcon name={g.icon} size={2} /></span>
                <span className="leading-tight text-center"><FormattedMessage id={g.title} /></span>
              </button>
            ))}
          </div>
        </Section>

        <Section title={<FormattedMessage id="world.peerHi" />}>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={onWave} className={`${chip} border border-border text-text-secondary hover:bg-bg-hover`}>
              <span style={{ color: REACTION_ICONS.wave.color }}><PixelIcon rows={REACTION_ICONS.wave.rows} size={2} /></span> <FormattedMessage id="world.liveWave" />
            </button>
            <button onClick={onFlower} disabled={!!guest} className={`${chip} border border-border text-text-secondary hover:bg-bg-hover`}>
              <span style={{ color: REACTION_ICONS.flower.color }}><PixelIcon rows={REACTION_ICONS.flower.rows} size={2} /></span> <FormattedMessage id="world.giveFlower" /> <Kbd>F</Kbd>
            </button>
          </div>
        </Section>

        <button onClick={onClose} className={`${chip} w-full mt-5 !py-3 !text-[15px] bg-bg-hover hover:brightness-110`}>
          <FormattedMessage id="world.busNotNow" /> <Kbd>Esc</Kbd>
        </button>
    </GlassCard>
  );
}
