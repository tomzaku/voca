// Reactions, Gather-style: a quick gesture anyone in the world can make — the
// buddy turns to face you and acts it out (the wardrobe sheet's mood.* layers),
// with a sticker popping up overhead. Shared by the scene (reactionFx.ts draws
// and animates the stickers), the live channel (which only
// carries ones on this list) and the picker in GameWorld.

export type Reaction = 'wave' | 'dance' | 'clap' | 'agree' | 'disagree' | 'heart';
export const REACTIONS: Reaction[] = ['wave', 'dance', 'clap', 'agree', 'disagree', 'heart'];

export const isReaction = (v: unknown): v is Reaction => REACTIONS.includes(v as Reaction);

/** Gifts: given to one player (from their card), seen by everyone around. */
export type Gift = 'flower';
export const GIFTS: Gift[] = ['flower'];
export const isGift = (v: unknown): v is Gift => GIFTS.includes(v as Gift);

/** Anything the scene can show over a buddy: a reaction or a gift. */
export type Gesture = Reaction | Gift;

/** How long one reaction plays, and so the least time between two — the
 *  sender holds back and the receiver drops anything quicker. */
export const REACTION_MS = 900;

/** A reaction's sticker: a small picture, each letter a colour in its palette
 *  and '.' see-through. `alt` is a second pose, the same size. */
export interface Sticker { palette: Record<string, string>; rows: readonly string[]; alt?: readonly string[] }

export const STICKERS: Record<Gesture, Sticker> = {
  // An open palm, thumb out.
  wave: {
    palette: { '#': '#2a1a2e', l: '#ffe0a3', m: '#f9c25c', d: '#d98f35', c: '#4aa3e0' },
    rows: [
      '....##.##.......',
      '...#lm#lm###....',
      '.###lm#lm#lm#...',
      '#lm#lm#lm#lm#...',
      '#lm#lm#lm#lm#...',
      '#lmmlmmlmmlm#...',
      '#lmmmmmmmmmm#.##',
      '#lmmmmmmmmmm##m#',
      '#lmmmmmmmmmmmlm#',
      '#lmmmmmmmmmmmmd#',
      '#lmmmmmmmmmmmd#.',
      '.#mmmmmmmmmmd#..',
      '.#dmmmmmmmdd#...',
      '..#ddmmmddd#....',
      '...#cccccc#.....',
      '...########.....',
    ],
  },
  // Two beamed notes.
  dance: {
    palette: { '#': '#2a1a2e', l: '#d9b8ff', m: '#a874f0', d: '#7443bd' },
    rows: [
      '.....##########',
      '.....#llllllmm#',
      '.....#mmmmmmmd#',
      '.....#mm####md#',
      '.....#m#...#md#',
      '.....#m#...#md#',
      '.....#m#...#md#',
      '..####m#.###md#',
      '.#llmmm##llmmd#',
      '#lmmmmm#lmmmmd#',
      '#mmmmmd#mmmmmd#',
      '#mmmmd#.#mmmd#.',
      '.#ddd#...#dd#..',
      '..###.....##...',
    ],
  },
  // Two hands meeting, sparks over them; then apart.
  clap: {
    palette: { '#': '#2a1a2e', l: '#ffe0a3', m: '#f9c25c', d: '#d98f35', c: '#f0785a', y: '#ffe27a' },
    rows: [
      '.....y...yy...y.....',
      '......y..yy..y......',
      '....................',
      '.......##..##.......',
      '......#lm##ml#......',
      '.....#lmm##mml#.....',
      '.....#lmm##mml#.....',
      '....#lmmm##mmml#....',
      '....#lmdm##mdml#....',
      '...#lmmmm##mmmml#...',
      '...#lmmmm##mmmml#...',
      '..#ccmmd#..#dmmcc#..',
      '..#cccd#....#dccc#..',
      '...#cc#......#cc#...',
      '....##........##....',
    ],
    alt: [
      '....................',
      '....................',
      '....................',
      '.....##......##.....',
      '....#lm#....#ml#....',
      '...#lmm#....#mml#...',
      '...#lmm#....#mml#...',
      '..#lmmm#....#mmml#..',
      '..#lmdm#....#mdml#..',
      '.#lmmmm#....#mmmml#.',
      '.#lmmmm#....#mmmml#.',
      '#ccmmd#......#dmmcc#',
      '#cccd#........#dccc#',
      '.#cc#..........#cc#.',
      '..##............##..',
    ],
  },
  // A thumb up, on a teal cuff.
  agree: {
    palette: { '#': '#2a1a2e', l: '#ffe0a3', m: '#f9c25c', d: '#d98f35', c: '#2f9c8f', k: '#6fd0bf' },
    rows: [
      '.......###......',
      '......#lm#......',
      '......#lm#......',
      '.....#lmm#......',
      '.....#lmm#......',
      '....#lmmm#####..',
      '####lmmmmmmmmm#.',
      '#kc#lmmmmmmddd#.',
      '#kc#lmmmmmmmmmm#',
      '#cc#lmmmmmmdddd#',
      '#cc#lmmmmmmmmm#.',
      '#cc#lmmmmmmddd#.',
      '#cc#mmmmmmmmm#..',
      '#cc#dmmmmmddd#..',
      '#####ddddddd#...',
      '....########....',
    ],
  },
  // A thumb down, on a coral cuff.
  disagree: {
    palette: { '#': '#2a1a2e', l: '#ffe0a3', m: '#f9c25c', d: '#d98f35', c: '#d2503f', k: '#f58d75' },
    rows: [
      '....########....',
      '#####ddddddd#...',
      '#cc#dmmmmmddd#..',
      '#cc#mmmmmmmmm#..',
      '#cc#lmmmmmmddd#.',
      '#cc#lmmmmmmmmm#.',
      '#cc#lmmmmmmdddd#',
      '#kc#lmmmmmmmmmm#',
      '#kc#lmmmmmmddd#.',
      '####lmmmmmmmmm#.',
      '....#lmmm#####..',
      '.....#lmm#......',
      '.....#lmm#......',
      '......#lm#......',
      '......#lm#......',
      '.......###......',
    ],
  },
  // A glossy heart.
  heart: {
    palette: { '#': '#2a1a2e', l: '#ff9db0', m: '#f0506e', d: '#bd2f55', w: '#ffffff' },
    rows: [
      '..####...####..',
      '.#mmmm#.#mmmd#.',
      '#mllmmm#mmmmmd#',
      '#mlwlmmmmmmmmd#',
      '#mllmmmmmmmmmd#',
      '#mmmmmmmmmmmmd#',
      '#mmmmmmmmmmmdd#',
      '.#mmmmmmmmmdd#.',
      '..#mmmmmmmdd#..',
      '...#mmmmmdd#...',
      '....#mmmdd#....',
      '.....#mdd#.....',
      '......#d#......',
      '.......#.......',
    ],
  },
  // A flower on its stem, a leaf to one side.
  flower: {
    palette: { '#': '#2a1a2e', l: '#ffc6de', m: '#f183b4', d: '#c9558a', y: '#ffd666', g: '#6cc07a', G: '#3f8f57' },
    rows: [
      '.....###.....',
      '....#llm#....',
      '.####lmm####.',
      '#llm#mm##llm#',
      '#lmmmyyymmmm#',
      '#mmmyyyyymmd#',
      '.##mmyyymm##.',
      '.#lmmmmmmmd#.',
      '.#lmmd#mmmd#.',
      '..#dd###dd#..',
      '...###g###...',
      '..###ggG#....',
      '.#ggg#gG#....',
      '..###ggG#....',
      '....#gG#.....',
      '.....##......',
    ],
  },
};

/** The pixels of a sticker, with a pale edge a pixel wide around it so it
 *  stands off the map or a dark panel. One wider and taller each way. */
export function stickerPixels({ palette }: Sticker, rows: readonly string[]): { x: number; y: number; color: string }[] {
  const filled = (x: number, y: number) => (rows[y]?.[x] ?? '.') !== '.';
  const out: { x: number; y: number; color: string }[] = [];
  for (let y = -1; y <= rows.length; y++) {
    for (let x = -1; x <= rows[0].length; x++) {
      if (filled(x, y)) out.push({ x: x + 1, y: y + 1, color: palette[rows[y][x]] });
      else if (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1)) out.push({ x: x + 1, y: y + 1, color: '#fff8ea' });
    }
  }
  return out;
}
