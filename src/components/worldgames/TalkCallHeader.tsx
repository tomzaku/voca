import { useEffect, useState } from 'react';
import { FormattedMessage } from 'react-intl';
import type { Look } from '../../game/wardrobe';
import { LookSprite } from './LookSprite';
import './talkCall.css';

/** mm:ss since `since`, ticking once a second. */
function useElapsed(since: number | null) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (since === null) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [since]);
  if (since === null) return null;
  const s = Math.max(0, Math.floor((now - since) / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/** Who you're talking with, and how long for while the line is open. */
export function TalkCallHeader({ name, look, since, live }: {
  name: string;
  look: Look;
  /** When the call connected; null before. */
  since: number | null;
  /** The bars move while sound can flow: connected and not muted. */
  live: boolean;
}) {
  const elapsed = useElapsed(since);
  return (
    <div className="flex items-center gap-3">
      <span className="w-12 h-12 rounded-full bg-bg-hover overflow-hidden grid place-items-center shrink-0">
        <LookSprite look={look} scale={2} />
      </span>
      <p className="flex-1 min-w-0 truncate text-[17px] font-extrabold">
        <FormattedMessage id="world.talkTitle" values={{ name }} />
      </p>
      {elapsed && <span className="text-[15px] font-extrabold tabular-nums text-accent-green">{elapsed}</span>}
      <span className={`call-bars ${live ? 'call-bars-live' : ''}`} aria-hidden><i /><i /><i /><i /></span>
    </div>
  );
}
