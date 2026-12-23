import { useEffect, useState } from 'react';
import { FormattedMessage, useIntl } from 'react-intl';
import { REACTIONS, type Reaction } from '../../game/reactions';
import type { Look } from '../../game/wardrobe';
import { MOOD_FRAME } from '../../game/wardrobeAtlas';
import { LookSprite } from './LookSprite';
import { ReactionIcon } from './ReactionIcon';

// The reactions to pick from, each acted out by your own buddy as everyone
// around will see it, its sticker at the corner. 1–6 do the same.
export function ReactionPicker({ look, onReact }: { look: Look; onReact: (r: Reaction) => void }) {
  const intl = useIntl();
  const [pose, setPose] = useState(0);
  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setPose((p) => 1 - p), 280);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="absolute bottom-full left-0 mb-2 px-notch px-frame px-in-up p-1.5 grid grid-cols-3 sm:grid-cols-6 gap-1.5 w-max">
      {REACTIONS.map((r, i) => {
        const label = intl.formatMessage({ id: `world.react.${r}` });
        return (
          <button key={r} type="button" onClick={() => onReact(r)} title={`${label} · ${i + 1}`} aria-label={label}
            className="px-pick px-notch relative w-[4.75rem] pt-1.5 pb-1 flex flex-col items-center gap-0.5 active:scale-95">
            <span className="relative">
              <LookSprite look={look} scale={2} mood={r} frame={MOOD_FRAME} pose={pose} />
              <ReactionIcon name={r} size={1} className="absolute -top-0.5 -right-4" />
            </span>
            <span className="text-[12px] font-bold leading-tight"><FormattedMessage id={`world.react.${r}`} /></span>
            <span className="absolute top-1 left-1.5 text-[10px] opacity-50 px-num max-sm:hidden">{i + 1}</span>
          </button>
        );
      })}
    </div>
  );
}
