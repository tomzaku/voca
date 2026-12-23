import type { Gesture } from '../../game/reactions';
import { lookLayers, type Look } from '../../game/wardrobe';
import { WARDROBE_FRAME, WARDROBE_URL, WARDROBE_WIDTH, wardrobeCell } from '../../game/wardrobeAtlas';

// A look drawn in the page rather than the game — the tailor's tiles, the
// status bar's portrait, the loading card: the wardrobe sheet's layers stacked
// as backgrounds, on one frame (the first idle frame unless told otherwise;
// 0–8 are the idle clip, 9–16 the walk).

export function LookSprite({ look, scale = 3, frame = 0, extra = [], mood, pose = 0 }: {
  look: Look;
  scale?: number;
  frame?: number;
  /** Layers over the look — a keeper's prop. */
  extra?: string[];
  /** A reaction to act out — on MOOD_FRAME, in the first or second `pose`. */
  mood?: Gesture;
  pose?: number;
}) {
  const size = WARDROBE_FRAME * scale;
  return (
    <span aria-hidden className="relative inline-block shrink-0" style={{ width: size, height: size }}>
      {[...lookLayers(look, mood), ...extra].map((name) => {
        const cell = wardrobeCell(name, name.startsWith('mood.') ? frame + pose : frame);
        if (!cell) return null;
        return (
          <span
            key={name}
            className="px-sprite absolute inset-0"
            style={{
              backgroundImage: `url(${WARDROBE_URL})`,
              backgroundPosition: `${-cell.x * scale}px ${-cell.y * scale}px`,
              backgroundSize: `${WARDROBE_WIDTH * scale}px auto`,
            }}
          />
        );
      })}
    </span>
  );
}
