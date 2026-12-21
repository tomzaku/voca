import { FormattedMessage, useIntl } from 'react-intl';
import { LookSprite } from './LookSprite';
import { useLiveRoom } from './liveRoom';
import { useWorld } from './world';
import { PixelButton, PixelIcon } from './pixel';
import { ChatCaption, ChatReply, KeeperChat } from './KeeperChat';

// Speak with a friend, from the speaking room: the keeper explains the call,
// and your side lists everyone in Huế now, with a button to ask each to a
// dialogue call (TalkCall) — the same invite as their player card, which is
// where it used to be the only way in. Asking leaves the building, since
// their answer and the call itself happen in the city.

export function SpeakWithFriend() {
  const intl = useIntl();
  const live = useLiveRoom();
  const world = useWorld();
  const players = live?.players ?? [];

  return (
    <KeeperChat
      skill="speaking"
      caption={<ChatCaption label={<FormattedMessage id="world.actSpeakFriend" />} />}
      line={intl.formatMessage({ id: 'world.speakFriendHow' })}
      reply={(
        <ChatReply>
          {live?.blocked ? (
            <div className="text-[14px] leading-snug">
              <p className="flex gap-2"><span className="text-[var(--px-gold)] shrink-0"><PixelIcon name="key" size={2} /></span> <span>{live.blocked}</span></p>
              {live.signIn && (
                <PixelButton tone="sky" block className="mt-3" onClick={live.signIn}><FormattedMessage id="world.liveSignInShort" /></PixelButton>
              )}
            </div>
          ) : players.length === 0 ? (
            <div className="text-center">
              <p className="text-[15px]"><FormattedMessage id="world.speakFriendNobody" /></p>
              <p className="text-[13px] text-[var(--px-muted)] mt-1"><FormattedMessage id="world.speakFriendNobodyHint" /></p>
              <PixelButton tone="gold" className="mt-3" onClick={() => world.openActivity('dialogue')}>
                <PixelIcon name="people" size={2} /> <FormattedMessage id="world.actDialogue" />
              </PixelButton>
            </div>
          ) : (
            // No scroll of its own: the chat scrolls as one column when it's long.
            <ul className="space-y-2">
              {players.map((p) => (
                <li key={p.id} className="px-inset px-notch flex items-center gap-3 px-3 py-2">
                  <span className="w-10 h-10 grid place-items-center shrink-0 overflow-hidden"><LookSprite look={p.look} scale={2} /></span>
                  <span className="flex-1 min-w-0">
                    <span className="block px-title !text-[15px] truncate">{p.name}</span>
                    <span className="block text-[12px] text-[var(--px-muted)]">
                      <FormattedMessage id={p.guest ? 'world.speakFriendGuest' : p.friend ? 'world.speakFriendIsFriend' : 'world.livePeer'} />
                    </span>
                  </span>
                  <PixelButton tone="sky" className="!px-3 !py-1.5 !text-[13px] shrink-0" disabled={p.guest} onClick={() => live?.askToTalk(p.id, p.name)}>
                    <PixelIcon name="mic" size={2} /> <FormattedMessage id="world.speakFriendAsk" />
                  </PixelButton>
                </li>
              ))}
            </ul>
          )}
        </ChatReply>
      )}
    />
  );
}
