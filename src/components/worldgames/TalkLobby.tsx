import { useState } from 'react';
import { FormattedMessage } from 'react-intl';
import { dialogues } from '../../data/englishDialogues';
import { PixelButton } from './pixel';
import { SoloPractice } from './SoloPractice';
import { byId, other, TOPICS, type Role, type TalkSetup } from './talkSetup';

/**
 * Before reading together: the host picks the dialogue, either player can swap parts, each can
 * practise their own part alone, and the reading starts once both say they're ready.
 */
export function TalkLobby({ setup, host, name, ready, practising, onPractise, onSetup, onReady }: {
  setup: TalkSetup;
  host: boolean;
  name: string;
  ready: { me: boolean; them: boolean };
  /** Practising alone: the call's captions pause meanwhile, as both listen through the same recogniser. */
  practising: boolean;
  onPractise: (on: boolean) => void;
  onSetup: (next: TalkSetup) => void;
  onReady: (on: boolean) => void;
}) {
  const dialogue = byId(setup.id);
  const [topic, setTopic] = useState(dialogue?.topic ?? TOPICS[0]);
  if (!dialogue) return null;
  const mine: Role = host ? setup.hostRole : other(setup.hostRole);
  const count = (r: Role) => dialogue.lines.filter((l) => l.speaker === r).length;

  if (practising) return <SoloPractice dialogue={dialogue} mine={mine} onDone={() => onPractise(false)} />;

  return (
    <div className="mt-3 space-y-3 min-h-0 overflow-y-auto">
      {host ? (
        <div className="space-y-2">
          <p className="text-[13px] font-extrabold text-text-secondary"><FormattedMessage id="world.talkLobbyPickTopic" /></p>
          <div className="flex flex-wrap gap-1.5">
            {TOPICS.map((t) => (
              <PixelButton key={t} size="sm" tone={t === topic ? 'gold' : 'paper'} aria-pressed={t === topic} onClick={() => setTopic(t)}>
                {t}
              </PixelButton>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {dialogues.filter((d) => d.topic === topic).map((d) => (
              <button key={d.id} onClick={() => onSetup({ ...setup, id: d.id })}
                className={`rounded-xl px-3 py-2 text-left text-[13px] leading-tight ${d.id === setup.id ? 'bg-accent-cyan/20 ring-1 ring-accent-cyan text-text-primary' : 'bg-bg-primary text-text-secondary hover:bg-bg-hover'}`}>
                <span className="block font-bold">{d.title}</span>
                <span className="text-[11px] text-text-muted">{d.level} · {d.duration}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-[13px] font-bold text-text-muted"><FormattedMessage id="world.talkLobbyHostPicks" values={{ name }} /></p>
      )}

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

      <div className="flex items-center gap-3">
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
