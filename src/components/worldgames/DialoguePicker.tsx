import { useState } from 'react';
import { FormattedMessage } from 'react-intl';
import { dialogues } from '../../data/englishDialogues';
import { TOPICS } from './talkSetup';

/**
 * The host's dialogue picker, as a sheet over the lobby rather than above it: inline, ten topics
 * and fifteen dialogues pushed the chosen one and the Ready button off a phone screen. Topics
 * scroll sideways in one row; picking a dialogue closes the sheet.
 */
export function DialoguePicker({ current, onPick, onClose }: {
  current: string;
  onPick: (id: string) => void;
  onClose: () => void;
}) {
  const [topic, setTopic] = useState(dialogues.find((d) => d.id === current)?.topic ?? TOPICS[0]);

  return (
    <div className="absolute inset-0 z-10 flex flex-col justify-end rounded-3xl bg-black/30" onClick={onClose}>
      <div className="px-in-up max-h-[85%] flex flex-col rounded-3xl border-t border-border bg-bg-secondary p-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}>
        <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-border" />
        <div className="flex items-center justify-between">
          <p className="text-[15px] font-extrabold"><FormattedMessage id="world.talkLobbyPickDialogue" /></p>
          <button onClick={onClose} className="px-2 text-[18px] leading-none text-text-muted hover:text-text-primary" aria-label="Close">✕</button>
        </div>

        <div className="mt-3 -mx-4 px-4 flex gap-1.5 overflow-x-auto pb-1 shrink-0">
          {TOPICS.map((t) => (
            <button key={t} onClick={() => setTopic(t)} aria-pressed={t === topic}
              className={`shrink-0 whitespace-nowrap rounded-lg px-2.5 py-1 text-[12px] font-bold ${t === topic ? 'bg-accent-yellow text-black' : 'bg-bg-primary text-text-secondary hover:bg-bg-hover'}`}>
              {t}
            </button>
          ))}
        </div>

        <div className="mt-2 grid grid-cols-2 gap-1.5 min-h-0 overflow-y-auto">
          {dialogues.filter((d) => d.topic === topic).map((d) => (
            <button key={d.id} onClick={() => { onPick(d.id); onClose(); }}
              className={`rounded-xl px-3 py-2 text-left text-[13px] leading-tight ${d.id === current ? 'bg-accent-cyan/20 ring-1 ring-accent-cyan text-text-primary' : 'bg-bg-primary text-text-secondary hover:bg-bg-hover'}`}>
              <span className="block font-bold">{d.title}</span>
              <span className="text-[11px] text-text-muted">{d.level} · {d.duration}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
