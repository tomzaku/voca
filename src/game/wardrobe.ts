// What your buddy can wear — the options of the tailor's shop — and how a
// look becomes the wardrobe atlas's layers (scripts/compose-wardrobe.mjs;
// keep the lists in step with it). Pure, so the shop, the scenes and the
// settings all read a look the same way.
//
// An outfit is a garment and a colour: pick áo dài, then which áo dài — each
// garment comes in its own range, the first being what you start in.

import type { Gesture } from './reactions';

export const HAIR_STYLES = ['none', 'shorthair', 'bowlhair', 'curlyhair', 'longhair', 'mophair', 'spikeyhair',
  'bob', 'straight', 'curtains', 'bun', 'buns', 'pigtails', 'braid', 'mohawk'] as const;
export const HAIR_COLORS = ['dark', 'brown', 'grey', 'ginger', 'blonde', 'pink', 'blue', 'purple'] as const;
export const GARMENTS = {
  everyday: ['red', 'blue', 'green', 'yellow', 'black', 'orange', 'teal', 'sky', 'lavender', 'maroon', 'white', 'pink'],
  aoDai: ['purple', 'white', 'red', 'blue', 'yellow', 'pink', 'green', 'lavender', 'sky', 'teal', 'maroon', 'cream', 'orange'],
  aoThe: ['black', 'navy', 'brown', 'maroon', 'teal', 'purple'],
  aoBaBa: ['black', 'brown', 'white', 'navy', 'cream', 'maroon', 'teal'],
  uniform: ['white'],
  jeans: ['red', 'blue', 'green', 'yellow', 'black', 'white', 'pink', 'orange', 'teal', 'sky', 'lavender', 'cream'],
  longBao: ['yellow', 'red', 'maroon', 'navy'],
  striped: ['red', 'navy', 'black', 'green', 'orange', 'teal', 'sky', 'pink'],
  dress: ['red', 'pink', 'yellow', 'sky', 'lavender', 'teal', 'white', 'cream', 'maroon', 'green'],
  overalls: ['blue', 'red', 'green', 'brown', 'pink', 'orange', 'black'],
  tracksuit: ['red', 'blue', 'black', 'green', 'navy', 'teal', 'orange', 'maroon'],
  nhatBinh: ['orange', 'red', 'purple', 'sky', 'green', 'pink', 'yellow'],
  doBo: ['pink', 'lavender', 'sky', 'green', 'red', 'brown'],
  football: ['red', 'white', 'blue', 'yellow', 'green'],
  hoodie: ['green', 'black', 'red', 'navy', 'cream', 'lavender', 'orange', 'pink'],
  suit: ['black', 'navy', 'brown', 'white', 'maroon'],
  skirt: ['navy', 'red', 'pink', 'teal', 'black', 'lavender'],
  raincoat: ['yellow', 'green', 'sky', 'red', 'pink'],
  // The costumes' — see SETS.
  ninja: ['black', 'navy', 'red', 'white', 'purple'],
  santaSuit: ['red', 'green'],
  pirate: ['red', 'navy', 'black', 'green'],
  spacesuit: ['white', 'orange', 'sky'],
  hero: ['blue', 'red', 'green', 'black', 'purple'],
  wizard: ['purple', 'navy', 'green', 'maroon'],
} as const;
export const HATS = ['none', 'nonLa', 'khanDong', 'cap', 'mandarin', 'crown', 'santa', 'beanie', 'beret', 'sunhat', 'helmet', 'catEars', 'lotus',
  'ninjaHood', 'pirateHat', 'spaceHelmet', 'wizardHat'] as const;
/** Worn in the hair rather than over it, so the hair isn't trimmed for them. */
const IN_HAIR: readonly string[] = ['none', 'catEars', 'lotus'];
/** Closed right round the head: no hair shows at all. */
const COVERS_HAIR: readonly string[] = ['ninjaHood', 'spaceHelmet'];
/** Worn on the face. */
export const FACES = ['none', 'glasses', 'sunglasses', 'mask', 'moustache', 'beard', 'eyepatch', 'heroMask'] as const;
/** Worn on the back. */
export const BACKS = ['none', 'backpack', 'gui', 'cape', 'wings', 'guitar', 'starLantern', 'katana', 'giftSack', 'jetpack'] as const;

export type Garment = keyof typeof GARMENTS;
export const GARMENT_IDS = Object.keys(GARMENTS) as Garment[];

export interface Look {
  hair: (typeof HAIR_STYLES)[number];
  hairColor: (typeof HAIR_COLORS)[number];
  outfit: Garment;
  /** One of GARMENTS[outfit]. */
  outfitColor: string;
  hat: (typeof HATS)[number];
  /** Nothing on the back if unset (looks from before there were any). */
  back?: (typeof BACKS)[number];
  /** Nothing on the face if unset, likewise. */
  face?: (typeof FACES)[number];
}

/** Whole costumes, put on in one go: clothes, hat, face and back — your hair
 *  stays your own. Each piece is also there to wear by itself. */
export const SETS = {
  ninja: { outfit: 'ninja', outfitColor: 'black', hat: 'ninjaHood', face: 'none', back: 'katana' },
  santa: { outfit: 'santaSuit', outfitColor: 'red', hat: 'santa', face: 'beard', back: 'giftSack' },
  pirate: { outfit: 'pirate', outfitColor: 'red', hat: 'pirateHat', face: 'eyepatch', back: 'none' },
  astronaut: { outfit: 'spacesuit', outfitColor: 'white', hat: 'spaceHelmet', face: 'none', back: 'jetpack' },
  superhero: { outfit: 'hero', outfitColor: 'blue', hat: 'none', face: 'heroMask', back: 'cape' },
  wizard: { outfit: 'wizard', outfitColor: 'purple', hat: 'wizardHat', face: 'beard', back: 'none' },
  emperor: { outfit: 'longBao', outfitColor: 'yellow', hat: 'crown', face: 'none', back: 'none' },
  scholar: { outfit: 'aoThe', outfitColor: 'black', hat: 'khanDong', face: 'glasses', back: 'none' },
  farmer: { outfit: 'aoBaBa', outfitColor: 'brown', hat: 'nonLa', face: 'none', back: 'gui' },
} as const satisfies Record<string, Omit<Look, 'hair' | 'hairColor'>>;
export type SetId = keyof typeof SETS;
export const SET_IDS = Object.keys(SETS) as SetId[];

/** Whether a look is a whole set, in whatever colour. */
export function wearsSet(look: Look, id: SetId): boolean {
  const s = SETS[id];
  return look.outfit === s.outfit && look.hat === s.hat && (look.face ?? 'none') === s.face && (look.back ?? 'none') === s.back;
}

/** Pieces that only make sense with the rest of their costume: left out when
 *  a look is rolled piece by piece. */
const COSTUME: ReadonlySet<string> = new Set([
  'ninja', 'santaSuit', 'pirate', 'spacesuit', 'hero', 'wizard',
  'ninjaHood', 'pirateHat', 'spaceHelmet', 'wizardHat',
  'beard', 'eyepatch', 'heroMask', 'katana', 'giftSack', 'jetpack',
]);
/** What there is to roll from: no costume pieces, and not "nothing". */
export const plain = <T extends string>(list: readonly T[]): T[] => list.filter((v) => !COSTUME.has(v) && v !== 'none');

/** The look before anyone visits the tailor: the bald villager in everyday
 *  clothes — exactly how the buddy was drawn before there was a wardrobe. */
export const DEFAULT_LOOK: Look = { hair: 'none', hairColor: 'dark', outfit: 'everyday', outfitColor: 'red', hat: 'none', back: 'none', face: 'none' };

/** What someone new starts in: hair, clothes, hat, back and face all rolled, so a
 *  street of newcomers isn't a street of the same bald villager. Always some
 *  hair, and half go without a hat (it hides the hair) or anything on the
 *  back, and most have a bare face. The Santa hat is only for `christmas`. */
export function starterLook(christmas: boolean, rnd: () => number = Math.random): Look {
  const any = <T,>(list: readonly T[]) => list[Math.floor(rnd() * list.length)];
  const outfit = any(plain(GARMENT_IDS));
  return {
    hair: any(HAIR_STYLES.filter((h) => h !== 'none')),
    hairColor: any(HAIR_COLORS),
    outfit,
    outfitColor: any<string>(GARMENTS[outfit]),
    hat: rnd() < 0.5 ? 'none' : any(plain(HATS).filter((h) => christmas || h !== 'santa')),
    back: rnd() < 0.5 ? 'none' : any(plain(BACKS)),
    face: rnd() < 0.75 ? 'none' : any(plain(FACES)),
  };
}

/** Swatches for the colours, as the atlas paints them (their light shade). */
export const COLOR_SWATCH: Record<string, string> = {
  red: '#e93245', purple: '#804898', white: '#f6f6fa', blue: '#487ac4', yellow: '#f0c440',
  pink: '#ec8cac', green: '#4e9c6a', black: '#343444', navy: '#324074', brown: '#885a3c',
  orange: '#f08c38', teal: '#2ca29e', sky: '#84c4f0', lavender: '#bca8e8', maroon: '#922838', cream: '#f4e8c8',
  dark: '#5d3b4a', grey: '#bcb8c0', ginger: '#e2742c', blonde: '#f4ce68',
};

export const WARDROBE_KEY = 'wardrobe';

/** The atlas layers to draw, bottom first. Hair under a hat is the trimmed
 *  copy, so nothing pokes through; the hat goes over a pair of glasses. `mood`
 *  is a reaction being acted out: its expression goes under the glasses. */
export function lookLayers(look: Look, mood?: Gesture): string[] {
  const layers = [`body.${look.outfit}.${look.outfitColor}`];
  if (look.back && look.back !== 'none') layers.push(`back.${look.back}`);
  if (look.hair !== 'none' && !COVERS_HAIR.includes(look.hat)) layers.push(`hair.${look.hair}.${look.hairColor}${IN_HAIR.includes(look.hat) ? '' : '.hat'}`);
  if (mood) layers.push(`mood.${mood}`);
  if (look.face && look.face !== 'none') layers.push(`face.${look.face}`);
  if (look.hat !== 'none') layers.push(`hat.${look.hat}`);
  return layers;
}

/** A garment in a colour it comes in — the colour kept if it can, else its first. */
export function wearGarment(look: Look, outfit: Garment): Look {
  const colours: readonly string[] = GARMENTS[outfit];
  return { ...look, outfit, outfitColor: colours.includes(look.outfitColor) ? look.outfitColor : colours[0] };
}

const pick = <T extends readonly string[]>(list: T, v: unknown, fallback: T[number]): T[number] =>
  (typeof v === 'string' && (list as readonly string[]).includes(v) ? v : fallback) as T[number];

/** A look from storage or the server: anything unknown falls back to the
 *  default for that part, so an old or tampered value still dresses you. */
export function parseLook(v: unknown): Look {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const outfit = pick(GARMENT_IDS, o.outfit, DEFAULT_LOOK.outfit);
  return {
    hair: pick(HAIR_STYLES, o.hair, DEFAULT_LOOK.hair),
    hairColor: pick(HAIR_COLORS, o.hairColor, DEFAULT_LOOK.hairColor),
    outfit,
    outfitColor: pick(GARMENTS[outfit], o.outfitColor, GARMENTS[outfit][0]),
    hat: pick(HATS, o.hat, DEFAULT_LOOK.hat),
    back: pick(BACKS, o.back, 'none'),
    face: pick(FACES, o.face, 'none'),
  };
}
