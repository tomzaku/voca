import type { Fish } from '../../lib/fishing';

/** A fish, drawn in a few blocks of its colour. */
export function FishIcon({ fish, size = 40 }: { fish: Fish; size?: number }) {
  return (
    <svg width={size} height={size * 0.55} viewBox="0 0 20 11" shapeRendering="crispEdges" aria-hidden>
      <rect x="3" y="3" width="11" height="5" fill={fish.color} />
      <rect x="5" y="2" width="7" height="7" fill={fish.color} />
      <rect x="14" y="2" width="2" height="2" fill={fish.color} /><rect x="14" y="7" width="2" height="2" fill={fish.color} />
      <rect x="16" y="1" width="2" height="2" fill={fish.color} /><rect x="16" y="8" width="2" height="2" fill={fish.color} />
      <rect x="3" y="7" width="11" height="1" fill="#000" opacity="0.25" />
      <rect x="5" y="4" width="1" height="1" fill="#111" />
      <rect x="1" y="5" width="2" height="1" fill={fish.color} />
    </svg>
  );
}
