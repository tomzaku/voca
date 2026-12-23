import { FormattedMessage } from 'react-intl';
import { PixelButton } from './pixel';
import { SoloPractice } from './SoloPractice';
import { byId, other, type Role, type TalkSetup } from './talkSetup';

/**
 * Before reading together: the chosen dialogue up top (the same view for both players), either
 * player can swap parts, each can practise their own part alone, and the reading starts once
 * both say they're ready. Ready stays pinned below the card; the host changes the dialogue
 * from a sheet (onPick) so the picker never pushes it out of view.
 */
export function TalkLobby({ setup, host, name, ready, practising, onPractise, onSetup, onReady, onPick }: {
  setup: TalkSetup;
  host: boolean;
  name: string;
  ready: { me: boolean; them: boolean };
  /** Practising alone: the call's captions pause meanwhile, as both listen through the same recogniser. */
  practising: boolean;
  onPractise: (on: boolean) => void;
  onSetup: (next: TalkSetup) => void;
  onReady: (on: boolean) => void;
  onPick: () => void;
}) {
  const dialogue = byId(setup.id);
  if (!dialogue) return null;
  const mine: Role = host ? setup.hostRole : other(setup.hostRole);
  const count = (r: Role) => dialogue.lines.filter((l) => l.speaker === r).length;

  if (practising) return <SoloPractice dialogue={dialogue} mine={mine} onDone={() => onPractise(false)} />;

  return (
    <div className="mt-3 flex flex-col min-h-0 flex-1">
      <div className="space-y-3 min-h-0 overflow-y-auto">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-[12px] font-bold text-text-muted truncate">{dialogue.topic} · {dialogue.level} · {dialogue.duration}</p>
          {host ? (
            <button onClick={onPick} className="shrink-0 text-[13px] font-extrabold text-accent-cyan hover:underline">
              <FormattedMessage id="world.talkLobbyChange" /> ▸
            </button>
          ) : (
            <p className="shrink-0 text-[12px] font-bold text-text-muted"><FormattedMessage id="world.talkLobbyHostPicks" values={{ name }} /></p>
          )}
        </div>

        <div className="rounded-2xl bg-bg-primary p-3 space-y-2">
          <p className="text-[15px] font-extrabold">{dialogue.title}</p>
          <p className="text-[12px] text-text-muted leading-snug">{dialogue.situation}</p>
          <div className="flex items-center gap-2">
            {(['a', 'b'] as Role[]).map((r) => (
              <div key={r} className={`flex-1 rounded-xl px-3 py-2 ${r === mine ? 'bg-accent-cyan/15' : 'bg-accent-purple/15'}`}>
                <p className="text-[13px] font-extrabold">{dialogue.speakers[r]}</p>
                <p className={`text-[12px] font-bold ${r === mine ? 'text-accent-cyan' : 'text-accent-purple'}`}>
                  {r === mine ? <FormattedMessage id="world.duelYou" /> : name} · <FormattedMessage id="world.talkLobbyLines" values={{ count: count(r) }} />
                </p>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <PixelButton size="sm" tone="paper" onClick={() => onSetup({ ...setup, hostRole: other(setup.hostRole) })}>
              ⇄ <FormattedMessage id="world.talkLobbySwap" />
            </PixelButton>
            <PixelButton size="sm" tone="sky" onClick={() => onPractise(true)}>
              <FormattedMessage id="world.talkLobbyPractise" />
            </PixelButton>
          </div>
        </div>

        {/* A taste of the conversation, so both know what they're about to read. */}
        <div className="px-1 space-y-1">
          <p className="text-[12px] font-extrabold text-text-muted"><FormattedMessage id="world.talkLobbyFirstLines" /></p>
          {dialogue.lines.slice(0, 2).map((l, i) => (
            <p key={i} className="text-[13px] leading-snug text-text-secondary">
              <span className={`font-extrabold mr-1.5 ${l.speaker === mine ? 'text-accent-cyan' : 'text-accent-purple'}`}>
                {l.speaker === mine ? <FormattedMessage id="world.duelYou" /> : name}:
              </span>
              {l.text}
            </p>
          ))}
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-border flex items-center gap-3 shrink-0">
        <PixelButton tone={ready.me ? 'paper' : 'jade'} aria-pressed={ready.me} onClick={() => onReady(!ready.me)}>
          <FormattedMessage id={ready.me ? 'world.talkLobbyUnready' : 'world.talkLobbyReady'} />
        </PixelButton>
        <p className={`text-[13px] font-bold ${ready.them ? 'text-accent-green' : 'text-text-muted'}`}>
          <FormattedMessage id={ready.them ? 'world.talkLobbyIsReady' : 'world.talkLobbyNotYet'} values={{ name }} />
        </p>
      </div>
    </div>
  );
}
