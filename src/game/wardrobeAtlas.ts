import layout from './wardrobe-layers.json';

// Where each wardrobe layer sits on its sheet — for the game (dressed.ts) and
// the page (LookSprite) alike. Both files come from
// scripts/compose-wardrobe.mjs: a layer's frames run across, and the layers
// run down in a few columns.

/** The version is the sheet's own hash: public/ isn't content-hashed, and an
 *  old sheet from the cache wouldn't match these places. */
export const WARDROBE_URL = `${import.meta.env.BASE_URL}game/characters/wardrobe.png?v=${layout.version}`;
export const WARDROBE_FRAME = layout.frame;
export const WARDROBE_WIDTH = layout.width;

/** The frame a reaction is acted out on (its second pose is the one after):
 *  the front view's first, after the side view's idle and walk. */
export const MOOD_FRAME = 9 + 8;

const INDEX = new Map(layout.layers.map((name, i) => [name, i]));

/** The top-left of a layer's frame on the sheet, or null for a layer it hasn't got. */
export function wardrobeCell(layer: string, frame: number): { x: number; y: number } | null {
  const i = INDEX.get(layer);
  if (i === undefined) return null;
  return {
    x: Math.floor(i / layout.perBlock) * layout.blockWidth + frame * layout.stride,
    y: (i % layout.perBlock) * layout.stride,
  };
}
