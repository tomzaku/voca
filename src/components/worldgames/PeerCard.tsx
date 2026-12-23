import type { ReactNode } from 'react';
import { FormattedMessage } from 'react-intl';
import { REACTION_ICONS } from '../../game/reactions';
import type { Look } from '../../game/wardrobe';
import type { FriendStatus } from '../../lib/friendsApi';
import type { MatchGame } from '../../lib/worldLive';
import { GlassCard } from './GlassCard';
import { LookSprite } from './LookSprite';
import { OFFERED_FUN, OFFERED_LEARN } from './peerGames';
import { Kbd, PixelButton, PixelIcon } from './pixel';

function Section({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <section className="mt-4">
      <p className="mb-2 text-[12px] font-extrabold uppercase tracking-wide text-text-muted">{title}</p>
      {children}
    </section>
  );
}

/** The four quick actions sit in one row: icon over a short label. */
const ACTION = 'flex-col !gap-1 !px-1 !text-[12px] leading-tight text-center';
const FRIEND_ICON = { none: 'plus', sent: 'hourglass', received: 'people', friends: 'check' } as const;

/**
 * Another player, tapped in Huế: message them, go to them, add them, wave — then learn or play together. With `guest`
 * (either of you signed out) everything is still shown, but only going to them and waving work.
 */
export function PeerCard({ name, look, friend, guest, onSignIn, onMessage, onGoTo, onBefriend, onAsk, onWave, onClose }: {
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
  onClose: () => void;
}) {
  // Unknown until the friends list loads; 'you' can't happen on someone else's card.
  const befriend = friend && friend !== 'you' ? friend : 'none';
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
              <PixelButton size="sm" block className="mt-3" onClick={onSignIn}>
                <FormattedMessage id="world.liveSignInShort" />
              </PixelButton>
            )}
          </div>
        )}

        <div className="grid grid-cols-4 gap-2 mt-4">
          <PixelButton size="sm" className={ACTION} onClick={onMessage} disabled={!!guest}>
            <PixelIcon name="mail" size={2} /> <FormattedMessage id="world.dmShort" />
          </PixelButton>
          <PixelButton size="sm" tone="paper" className={ACTION} onClick={onGoTo}>
            <PixelIcon name="compass" size={2} /> <FormattedMessage id="world.liveGoTo" />
          </PixelButton>
          <PixelButton size="sm" tone={befriend === 'received' ? 'jade' : 'paper'} className={ACTION}
            onClick={onBefriend} disabled={!!guest || befriend !== 'none' && befriend !== 'received'}>
            <PixelIcon name={FRIEND_ICON[befriend]} size={2} /> <FormattedMessage id={`world.friendShort.${befriend}`} />
          </PixelButton>
          <PixelButton size="sm" tone="paper" className={ACTION} onClick={onWave}>
            <span style={{ color: REACTION_ICONS.wave.color }}><PixelIcon rows={REACTION_ICONS.wave.rows} size={2} /></span> <FormattedMessage id="world.liveWave" />
          </PixelButton>
        </div>

        <Section title={<FormattedMessage id="world.peerLearn" />}>
          <ul className="space-y-1">
            {OFFERED_LEARN.map((g) => (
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

        {OFFERED_FUN.length > 0 && <Section title={<FormattedMessage id="world.peerPlay" />}>
          <div className="grid grid-cols-3 gap-2">
            {OFFERED_FUN.map((g) => (
              <PixelButton key={g.game} size="sm" tone="paper" className="flex-col !gap-1 !text-[12px]" onClick={() => onAsk(g.game)} disabled={!!guest}>
                <PixelIcon name={g.icon} size={2} />
                <span className="leading-tight text-center"><FormattedMessage id={g.title} /></span>
              </PixelButton>
            ))}
          </div>
        </Section>}

        <PixelButton tone="paper" block className="mt-5" onClick={onClose}>
          <FormattedMessage id="world.busNotNow" /> <Kbd>Esc</Kbd>
        </PixelButton>
    </GlassCard>
  );
}
