import { STICKERS, stickerPixels, type Gesture } from '../../game/reactions';

/** A reaction's sticker in the page, `size` screen pixels to each of its own. */
export function ReactionIcon({ name, size = 2, className = '' }: { name: Gesture; size?: number; className?: string }) {
  const sticker = STICKERS[name];
  const w = sticker.rows[0].length + 2, h = sticker.rows.length + 2;
  return (
    <svg width={w * size} height={h * size} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" className={`inline-block shrink-0 ${className}`} aria-hidden>
      {stickerPixels(sticker, sticker.rows).map(({ x, y, color }) => <rect key={`${x},${y}`} x={x} y={y} width={1} height={1} fill={color} />)}
    </svg>
  );
}
