import { useEffect, useState } from 'react';
import { FormattedMessage } from 'react-intl';

// Stepping into a room, the way a game opens a new area: the screen opens on a
// circle from where you come in (your buddy walks in from the right — RoomScene)
// and the place's name comes up in gold, then both get out of the way. Drawn
// over the canvas and the HUD alike, and never in the way of a click. Keyed on
// the room, so it plays once per room you enter, not per activity inside it.

const MS = 2600;

const still = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function RoomEntrance({ place }: { place?: string }) {
  const [on, setOn] = useState(() => !still());
  useEffect(() => {
    if (!on) return;
    const t = setTimeout(() => setOn(false), MS);
    return () => clearTimeout(t);
  }, [on]);
  if (!on) return null;
  return (
    <div aria-hidden className="px absolute inset-0 z-[45] pointer-events-none overflow-hidden">
      <div className="px-iris absolute inset-0" />
      {place && (
        <div className="px-room-title absolute left-1/2 top-[15%] -translate-x-1/2 text-center whitespace-nowrap">
          <b className="block"><FormattedMessage id={`places.${place}`} /></b>
        </div>
      )}
    </div>
  );
}
