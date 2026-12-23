// Build the wardrobe atlas — your buddy, in layers you can dress — from the
// villager atlas (scripts/compose-villagers.mjs):
//
//   node scripts/compose-wardrobe.mjs
//
// The villager sheet is one bald body plus a hairstyle per look, each a 20×20
// frame (9 idle, 8 walk). Here that becomes three layers drawn in order:
//
//   body.<garment>.<colour>  the body, its clothes recoloured — everyday
//                        clothes (the shirt's colour), an áo dài or an áo the,
//                        each in its own range of colours
//   hair.<style>.<color> the hairstyle alone (the look minus the bald body),
//                        in dark, brown or grey; `….hat` is the same hair
//                        trimmed to the crown, to wear under a hat
//   face.<id>            glasses, a mask, a moustache
//   mood.<id>            acting out a reaction: an expression and hands
//   hat.<id>             drawn onto the head — nón lá, khăn đóng
//   prop.<id>            what a keeper carries, drawn per frame at the hand
//                        (a book, a cup of tea, a brush, a scroll) or on the
//                        head (headphones), or hanging from it (prayer beads)
//
// The body is a chibi: a big head, then four or five rows of clothes. Its
// shirt and trousers are told apart by colour; everyday clothes recolour the
// shirt, an áo dài or áo the is the shirt and the first rows below it as the
// tunic, white trousers under. Hats are drawn per
// frame from where the head is, so they bob with it.
//
// The pack only draws the side view (facing right; the game mirrors it for
// left). Facing the camera and facing away are made from it: the front is the
// face's half of the head and body mirrored about their centres — both eyes,
// the bangs, both arms — and the back is the other half mirrored, the back of
// the head. Every layer goes through the same mirror, so any outfit, hair and
// hat face all four ways. Walking towards or away, the legs take turns
// lifting and the body bobs.
//
// What a mirror can't make — pigtails either side, glasses over both eyes, a
// braid down the back — is drawn for each view instead (`perView` layers).
//
// Frames sit 1px apart like the villager sheet, a layer's 51 across: `idle`
// and `walk` (the side view), then `idleFront`, `walkFront`, `idleBack`,
// `walkBack`. The layers run down the sheet in BLOCKS columns, so it stays
// under the 4096px a phone's GPU can hold. src/game/wardrobe-layers.json says
// where each layer is; src/game/wardrobeAtlas.ts reads it.
// Keep the option lists in step with src/game/wardrobe.ts.

import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const sharp = require('sharp');

const DIR = new URL('../public/game/characters/', import.meta.url);
const path = (name) => fileURLToPath(new URL(name, DIR));

const F = 20, PAD = 1, STRIDE = F + PAD;
const CLIPS = [{ name: 'idle', frames: 9 }, { name: 'walk', frames: 8 }];
const VIEWS = [{ view: 'side', suffix: '' }, { view: 'front', suffix: 'Front' }, { view: 'back', suffix: 'Back' }];
const FRAMES = VIEWS.flatMap(({ view, suffix }) => CLIPS.flatMap((c) =>
  Array.from({ length: c.frames }, (_, i) => ({ clip: c.name, i, view, name: `${c.name}${suffix}` }))));

const STYLES = ['bowlhair', 'curlyhair', 'longhair', 'mophair', 'shorthair', 'spikeyhair'];
/** Each colour as [dark, light] for the hair's two shades. */
const HAIR_COLORS = {
  dark: [[62, 39, 49], [93, 59, 74]],      // the pack's own
  brown: [[102, 62, 38], [146, 94, 56]],
  grey: [[136, 132, 140], [188, 184, 192]],
  ginger: [[158, 66, 30], [226, 116, 44]],
  blonde: [[190, 136, 52], [244, 206, 104]],
  pink: [[196, 84, 132], [244, 148, 184]],
  blue: [[44, 82, 156], [92, 148, 220]],
  purple: [[92, 54, 136], [148, 98, 196]],
};
/** Each colour as [dark, light]. */
const COLOURS = {
  red: [[165, 31, 51], [233, 50, 69]],          // the pack's own shirt
  purple: [[92, 46, 112], [128, 72, 152]],      // tím Huế
  white: [[206, 204, 214], [246, 246, 250]],
  blue: [[40, 82, 150], [72, 122, 196]],
  yellow: [[196, 146, 30], [240, 196, 64]],     // the royal colour
  pink: [[196, 92, 132], [236, 140, 172]],
  green: [[46, 110, 76], [78, 156, 106]],
  black: [[28, 28, 38], [52, 52, 68]],
  navy: [[30, 40, 78], [50, 64, 116]],
  brown: [[96, 60, 40], [136, 90, 60]],
  orange: [[196, 96, 30], [240, 140, 56]],
  teal: [[24, 112, 112], [44, 162, 158]],
  sky: [[86, 150, 206], [132, 196, 240]],
  lavender: [[146, 122, 196], [188, 168, 232]],
  maroon: [[100, 24, 36], [146, 40, 56]],
  cream: [[214, 196, 156], [244, 232, 200]],
};
/** What each garment comes in — keep in step with GARMENTS in wardrobe.ts. */
const GARMENTS = {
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
  ninja: ['black', 'navy', 'red', 'white', 'purple'],
  santaSuit: ['red', 'green'],
  pirate: ['red', 'navy', 'black', 'green'],
  spacesuit: ['white', 'orange', 'sky'],
  hero: ['blue', 'red', 'green', 'black', 'purple'],
  wizard: ['purple', 'navy', 'green', 'maroon'],
};
const TROUSERS = [[196, 190, 180], [238, 234, 226]];
/** The pack's own trousers, as drawn. */
const TROUSERS_PACK = [[36, 43, 66], [55, 68, 100]];
const DENIM = [[44, 70, 120], [70, 104, 160]];
const GOLD = [[196, 146, 30], [246, 206, 90]];
const HATS = ['nonLa', 'khanDong', 'cap', 'mandarin', 'crown', 'santa', 'beanie', 'beret', 'sunhat', 'helmet', 'catEars', 'lotus', 'ninjaHood', 'pirateHat', 'spaceHelmet', 'wizardHat'];
const PROPS = ['book', 'teacup', 'brush', 'scroll', 'headphones', 'beads'];
const BACKS = ['backpack', 'gui', 'cape', 'wings', 'guitar', 'starLantern', 'katana', 'giftSack', 'jetpack'];
const FACES = ['glasses', 'sunglasses', 'mask', 'moustache', 'beard', 'eyepatch', 'heroMask'];

// The body's clothes, by colour: [ref, kind, shade].
const CLOTH = [
  [[165, 31, 51], 'shirt', 0], [[166, 31, 52], 'shirt', 0],
  [[233, 50, 69], 'shirt', 1], [[232, 49, 69], 'shirt', 1],
  [[36, 43, 66], 'pants', 0], [[37, 44, 67], 'pants', 0],
  [[55, 68, 100], 'pants', 1], [[56, 69, 101], 'pants', 1],
];
const near = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]) < 12;
const cloth = (p) => CLOTH.find(([c]) => near(p, c));

const atlas = JSON.parse(readFileSync(path('villagers.json'), 'utf8'));
const { data: src, info } = await sharp(path('villagers.png')).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

/** One villager frame as 20×20 RGBA. */
function frame(look, clip, i) {
  const f = atlas.frames[`${look}-${clip}-${i}`].frame;
  const out = new Uint8ClampedArray(F * F * 4);
  for (let y = 0; y < F; y++) for (let x = 0; x < F; x++) {
    const s = ((f.y + y) * info.width + f.x + x) * 4, d = (y * F + x) * 4;
    for (let k = 0; k < 4; k++) out[d + k] = src[s + k];
  }
  return out;
}
const px = (buf, x, y) => { const i = (y * F + x) * 4; return [buf[i], buf[i + 1], buf[i + 2], buf[i + 3]]; };
const put = (buf, x, y, c) => {
  if (x < 0 || y < 0 || x >= F || y >= F) return;
  const i = (y * F + x) * 4; buf[i] = c[0]; buf[i + 1] = c[1]; buf[i + 2] = c[2]; buf[i + 3] = 255;
};
const lum = (c) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];

function body(garment, colour, base, view = 'side') {
  const out = new Uint8ClampedArray(base);
  const tunic = COLOURS[colour];
  // Shirt and trousers recoloured on their own: everyday clothes (the pack's
  // trousers), jeans (denim), the áo bà ba (one colour, top to toe), the
  // school uniform (white shirt, navy trousers).
  const split = {
    everyday: [tunic, null], jeans: [tunic, DENIM], aoBaBa: [tunic, tunic], uniform: [COLOURS.white, COLOURS.navy],
  }[garment];
  if (split) {
    const [shirt, pants] = split;
    for (let y = 0; y < F; y++) for (let x = 0; x < F; x++) {
      const p = px(base, x, y);
      const c = p[3] && cloth(p);
      if (!c) continue;
      if (c[1] === 'shirt') put(out, x, y, shirt[c[2]]);
      else if (pants) put(out, x, y, pants[c[2]]);
    }
    return out;
  }
  // Rows and columns that hold clothes, for the styles drawn by position.
  let top = F, bottom = -1, shirtTo = -1;
  const edges = {};
  for (let y = 0; y < F; y++) for (let x = 0; x < F; x++) {
    const p = px(base, x, y);
    const c = p[3] && cloth(p);
    if (!c) continue;
    top = Math.min(top, y); bottom = Math.max(bottom, y);
    if (c[1] === 'shirt') shirtTo = Math.max(shirtTo, y);
    const e = (edges[y] ??= { l: x, r: x }); e.l = Math.min(e.l, x); e.r = Math.max(e.r, x);
  }
  const each = (paint) => {
    for (let y = 0; y < F; y++) for (let x = 0; x < F; x++) {
      const p = px(base, x, y);
      const c = p[3] && cloth(p);
      if (c) put(out, x, y, paint(x, y, c)[c[2]]);
    }
    return out;
  };
  // A striped shirt: the colour and white in turn, row by row.
  if (garment === 'striped') return each((x, y, c) => (c[1] === 'shirt' ? (y % 2 ? COLOURS.white : tunic) : TROUSERS_PACK));
  // A dress: one colour from the collar down.
  if (garment === 'dress') return each(() => tunic);
  // Overalls: a white tee, the bib and straps up the middle in the colour.
  if (garment === 'overalls') {
    return each((x, y, c) => {
      if (c[1] !== 'shirt') return tunic;
      const e = edges[y], mid = (e.l + e.r) / 2;
      return Math.abs(x - mid) <= 1 || (y === top && (x === e.l + 1 || x === e.r - 1)) ? tunic : COLOURS.white;
    });
  }
  // A tracksuit: one colour, a white stripe down the side.
  if (garment === 'tracksuit') return each((x, y) => (x === edges[y].r - 1 ? COLOURS.white : tunic));
  // The rest are drawn by where a pixel sits: `row` from the collar down,
  // `dx` from the buttons. What's on the chest isn't on the back.
  const SKIN = [[200, 127, 91], [232, 173, 125]];
  const chest = view !== 'back';
  const mid = Math.round(axes(base).body);
  const at = (paint) => each((x, y) => paint(y - top, x - mid, { x, y, end: y === bottom, side: x === edges[y].l || x === edges[y].r }));
  // Áo Nhật Bình, the Nguyễn court ladies': a broad pale collar meeting down
  // the front, five-coloured cuffs, white trousers under.
  if (garment === 'nhatBinh') {
    return at((row, dx, p) => (p.end ? TROUSERS
      : row === 0 ? COLOURS.cream
      : chest && dx === 0 ? GOLD
      : row === 1 && p.side ? COLOURS.teal
      : row === 2 && p.side ? COLOURS.yellow : tunic));
  }
  // Đồ bộ: the matching set everyone's aunt wears, small flowers all over.
  if (garment === 'doBo') return at((row, dx) => ((dx + 8 + row * 2) % 4 === 0 ? (colour === 'pink' ? COLOURS.white : COLOURS.cream) : tunic));
  // A football shirt, a star on the chest; shorts, and bare legs under them.
  if (garment === 'football') {
    const star = colour === 'yellow' ? COLOURS.red : COLOURS.yellow;
    return at((row, dx, p) => (p.end ? SKIN : chest && row === 1 && dx === 0 ? star : row <= 1 ? tunic : colour === 'white' ? COLOURS.navy : COLOURS.white));
  }
  // A hoodie: its strings, the pocket across the front, dark trousers.
  if (garment === 'hoodie') {
    const pocket = [tunic[0], tunic[0]], strings = colour === 'cream' ? COLOURS.brown : COLOURS.white;
    return at((row, dx, p) => (p.end ? TROUSERS_PACK : chest && row === 0 && Math.abs(dx) === 1 ? strings : chest && row === 2 && Math.abs(dx) <= 1 ? pocket : tunic));
  }
  // A suit: shirt front and tie between the lapels.
  if (garment === 'suit') {
    const shirt = colour === 'white' ? COLOURS.black : COLOURS.white, tie = colour === 'maroon' ? GOLD : COLOURS.red;
    return at((row, dx) => (chest && row === 0 && Math.abs(dx) <= 1 ? (dx ? shirt : tie) : chest && row === 1 && dx === 0 ? tie : tunic));
  }
  // A white blouse and a pleated skirt over bare legs.
  if (garment === 'skirt') return at((row, dx, p) => (row <= 1 ? (chest && row === 0 && dx === 0 ? tunic : COLOURS.white) : p.end ? SKIN : dx % 2 ? [tunic[0], tunic[0]] : [tunic[1], tunic[1]]));
  // A raincoat: buttoned down the front, to the tops of the boots.
  if (garment === 'raincoat') return at((row, dx, p) => (p.end ? COLOURS.black : chest && dx === 0 && row % 2 === 1 ? COLOURS.black : row === 0 ? [tunic[1], tunic[1]] : tunic));
  // ── The costumes (SETS in wardrobe.ts) ──
  // A ninja's wraps, a sash at the waist.
  if (garment === 'ninja') return at((row, dx) => (row === 2 ? (colour === 'red' ? COLOURS.black : COLOURS.red) : chest && row === 0 && dx === 0 ? COLOURS.white : tunic));
  // Santa's coat: fur at the collar and down the front, a buckled belt, boots.
  if (garment === 'santaSuit') {
    return at((row, dx, p) => (p.end ? COLOURS.black : row === 2 ? (chest && dx === 0 ? GOLD : COLOURS.black) : row === 0 || (chest && dx === 0) ? COLOURS.white : tunic));
  }
  // A pirate's coat, open over a striped shirt.
  if (garment === 'pirate') {
    return at((row, dx, p) => (p.end ? COLOURS.brown : row === 2 ? (chest && dx === 0 ? GOLD : COLOURS.black) : chest && Math.abs(dx) <= 1 ? (row % 2 ? COLOURS.navy : COLOURS.white) : tunic));
  }
  // A spacesuit, lights on its chest panel.
  if (garment === 'spacesuit') {
    const lights = { '-1': COLOURS.red, 0: COLOURS.teal, 1: COLOURS.yellow };
    return at((row, dx, p) => (p.end || row === 0 ? HAIR_COLORS.grey : chest && row === 1 && lights[dx] ? lights[dx] : tunic));
  }
  // A superhero: the emblem, the belt, the boots.
  if (garment === 'hero') {
    return at((row, dx, p) => (p.end ? (colour === 'red' ? COLOURS.blue : COLOURS.red) : row === 2 || (chest && row === 1 && dx === 0) ? GOLD : tunic));
  }
  // A wizard's robe, scattered with stars.
  if (garment === 'wizard') return at((row, dx) => (row === 0 || (dx + 9 + row * 2) % 5 === 0 ? GOLD : tunic));
  if (garment === 'longBao') {
    // The emperor's robe: one colour from the collar to the feet, its collar
    // and hem trimmed in gold.
    let top = F, bottom = -1;
    for (let y = 0; y < F; y++) for (let x = 0; x < F; x++) if (px(base, x, y)[3] && cloth(px(base, x, y))) { top = Math.min(top, y); bottom = Math.max(bottom, y); }
    for (let y = 0; y < F; y++) for (let x = 0; x < F; x++) {
      const p = px(base, x, y);
      const c = p[3] && cloth(p);
      if (!c) continue;
      put(out, x, y, (y === top || y === bottom ? GOLD : tunic)[c[2]]);
    }
    return out;
  }
  // Rows that hold clothes, top to bottom: the tunic covers the shirt and the
  // row below it; anything lower is trousers.
  const rows = [];
  for (let y = 0; y < F; y++) for (let x = 0; x < F; x++) if (px(base, x, y)[3] && cloth(px(base, x, y))) { rows.push(y); break; }
  const tunicTo = rows[0] + 2;
  for (let y = 0; y < F; y++) for (let x = 0; x < F; x++) {
    const p = px(base, x, y);
    const c = p[3] && cloth(p);
    if (!c) continue;
    put(out, x, y, (y <= tunicTo ? tunic : TROUSERS)[c[2]]);
  }
  return out;
}

function hair(style, color, base, look, underHat = false) {
  const out = new Uint8ClampedArray(F * F * 4);
  // Under a hat, nothing grows above the crown — it would poke through.
  const crown = underHat ? head(base).top : -1;
  const [dark, light] = HAIR_COLORS[color];
  // The hair's own colours, darkest first, so they map onto dark → light.
  const tones = new Set();
  const diff = [];
  for (let y = 0; y < F; y++) for (let x = 0; x < F; x++) {
    const a = px(look, x, y), b = px(base, x, y);
    if (!a[3] || (b[3] && a[0] === b[0] && a[1] === b[1] && a[2] === b[2])) continue;
    diff.push([x, y, a]);
    if (lum(a) > 40) tones.add(lum(a));
  }
  const sorted = [...tones].sort((p, q) => p - q);
  for (const [x, y, a] of diff) {
    if (y < crown) continue;
    if (lum(a) <= 40) { put(out, x, y, a); continue; }   // outline stays
    const t = sorted.length > 1 ? sorted.indexOf(lum(a)) / (sorted.length - 1) : 0;
    put(out, x, y, dark.map((v, k) => Math.round(v + (light[k] - v) * t)));
  }
  return out;
}

/** Where the head is in this frame: its top row and centre column. */
function head(base) {
  let top = F;
  for (let y = 0; y < F && top === F; y++) for (let x = 0; x < F; x++) if (px(base, x, y)[3]) { top = y; break; }
  let l = F, r = -1;
  for (let x = 0; x < F; x++) if (px(base, x, top + 3)[3]) { l = Math.min(l, x); r = Math.max(r, x); }
  return { top, l, r, cx: (l + r) / 2 };
}

const STRAW = { line: [96, 72, 40], dark: [170, 140, 86], mid: [206, 180, 122], light: [232, 212, 158] };
function hat(id, base) {
  const out = new Uint8ClampedArray(F * F * 4);
  const h = head(base);
  if (id === 'nonLa') {
    // A cone over the crown: apex four rows above the head, brim a row into it.
    const halves = [0, 1, 3, 4, 6, 8];
    const apex = h.top - 4;
    halves.forEach((half, r) => {
      const y = apex + r;
      for (let dx = -half; dx <= half; dx++) {
        const x = Math.round(h.cx + dx);
        const edge = Math.abs(dx) === half;
        const shade = r === halves.length - 1 ? STRAW.dark : dx < 0 ? STRAW.light : STRAW.mid;
        put(out, x, y, edge ? STRAW.line : (r === 3 && Math.abs(dx) < half ? STRAW.dark : shade));
      }
    });
    put(out, Math.round(h.cx), apex - 1, STRAW.line);
  } else if (id === 'khanDong') {
    // A wrapped turban on the crown: three rows, the folds running diagonally.
    const navy = [34, 38, 64], fold = [62, 68, 108], line = [18, 16, 28];
    for (let r = 0; r < 4; r++) {
      const y = h.top - 1 + r;
      const inset = r === 0 ? 2 : 0;
      for (let x = h.l + inset; x <= h.r - inset; x++) {
        const edge = x === h.l + inset || x === h.r - inset || r === 0 || r === 3;
        put(out, x, y, edge ? line : (x + r) % 3 === 0 ? fold : navy);
      }
    }
  } else if (id === 'cap') {
    // A red cap: the crown over the head, its bill out in front (to the right,
    // the way the side view faces).
    const red = [214, 52, 52], light = [240, 96, 90], line = [70, 18, 22];
    for (let r = 0; r < 3; r++) {
      const y = h.top - 1 + r;
      for (let x = h.l + (r === 0 ? 1 : 0); x <= h.r - (r === 0 ? 1 : 0); x++) {
        const edge = r === 0 || x === h.l || x === h.r;
        put(out, x, y, edge ? line : x < h.cx ? light : red);
      }
    }
    for (let x = h.r; x <= h.r + 3; x++) put(out, x, h.top + 1, x === h.r + 3 ? line : red);
  } else if (id === 'mandarin') {
    // The mandarin's hat (mũ cánh chuồn): a black crown on the head, a wing
    // standing out on either side.
    const black = [30, 28, 36], sheen = [70, 68, 84], gold = [232, 186, 70];
    for (let r = 0; r < 4; r++) {
      const y = h.top - 2 + r;
      for (let x = h.l + 1; x <= h.r - 1; x++) put(out, x, y, r === 0 ? black : (x + r) % 4 === 0 ? sheen : black);
    }
    put(out, Math.round(h.cx), h.top - 1, gold);
    for (const [x0, dir] of [[h.l, -1], [h.r, 1]]) {
      for (let k = 0; k < 4; k++) put(out, x0 + dir * k, h.top - 1, black);
      put(out, x0 + dir * 3, h.top - 2, black);
      put(out, x0 + dir * 3, h.top, black);
    }
  } else if (id === 'crown') {
    // A gold crown, three points over a band set with a red stone.
    const gold = [240, 194, 64], dark = [168, 120, 24], ruby = [214, 40, 56];
    for (let x = h.l + 1; x <= h.r - 1; x++) { put(out, x, h.top, dark); put(out, x, h.top - 1, gold); }
    for (const x of [h.l + 1, Math.round(h.cx), h.r - 1]) { put(out, x, h.top - 2, gold); put(out, x, h.top - 3, dark); }
    put(out, Math.round(h.cx), h.top - 1, ruby);
  } else if (id === 'santa') {
    // Santa's: a white fur band, a red cone over it, its tip flopped to the
    // back (the left, in the side view) with a bobble on the end.
    const red = [214, 44, 48], light = [238, 84, 80], dark = [150, 24, 34], fur = [250, 250, 252], shade = [208, 214, 226];
    for (let x = h.l; x <= h.r; x++) { put(out, x, h.top, fur); put(out, x, h.top + 1, (x - h.l) % 3 === 2 ? shade : fur); }
    const cx = Math.round(h.cx);
    [[h.l + 1, h.r - 1], [h.l + 1, h.r - 2], [h.l + 1, cx + 1], [h.l, cx]].forEach(([l, r], k) => {
      for (let x = l; x <= r; x++) put(out, x, h.top - 1 - k, x === r ? dark : x <= l + 1 ? light : red);
    });
    for (const [dx, dy] of [[-1, -3], [-2, -3], [-1, -2], [-2, -2]]) put(out, h.l + dx, h.top + dy, dy === -2 ? shade : fur);
  }
  return out;
}

// ── Drawn for each view ──
//
// Hair, hats and faces as pictures: 17 columns with the head's 11 in the
// middle (3–13), rows from four above its crown, so the eyes are on rows 11
// and 12 (columns 8 and 11 in profile, 5 and 11 from the front) and the collar
// on row 15. The front and back are drawn as their left half and the middle
// column, then mirrored.

/** A picture's letters painted onto the frame, over its head. */
function stamp(out, base, rows, palette, from = 0) {
  const h = head(base);
  rows.forEach((row, r) => {
    const line = row.length === 9 ? row + [...row.slice(0, 8)].reverse().join('') : row;
    if (line.length !== 17) throw new Error(`picture row ${r} is ${line.length} wide: ${row}`);
    [...line].forEach((ch, c) => { if (ch !== '.') put(out, h.l - 3 + c, h.top - 4 + from + r, palette[ch]); });
  });
  return out;
}

// The crown most of the new styles share, rows 3–8.
const CAP = {
  side: ['.....#######.....', '...##mllmmmm##...', '..#dmlllmmmmmm#..', '..#dmmllmmmmmm#..', '..#dmmmmmmmmmm#..', '..#dmmmmmmmmmm#..'],
  half: ['.....####', '...##mmll', '..#dmmlll', '..#dmmmll', '..#dmmmmm', '..#dmmmmm'],
};
const FRINGE_SIDE = ['..#dmmmdmmmdmm#..', '..#dmmd.dmd.dd#..'];
const FRINGE_FRONT = ['..#dmdmmd', '..#dmd.dm'];
/** Hair pulled back off the face: a hairline, no fringe. */
const SWEPT = {
  side: [...CAP.side, '..#dmmmmd.....#..', '...#dmd..........', '...#dd...........', '...#d............', '....#............'],
  front: ['.....####', '...##mmll', '...#dmmll', '...#dmmmm', '...#dmddd', '...#dd...', '...#d....', '...#d....'],
  back: [...CAP.half, '..#dmmmmm', '...#dmmmm', '...#dmmdm', '...#ddmmd', '....#dddd', '.....####'],
};
/** The styles drawn here, from row 3 down (`top`: rows 0–2, above the crown). */
const DRAWN_HAIR = {
  bob: {
    side: [...CAP.side, ...FRINGE_SIDE, '..#dmmd..........', '..#dmmd..........', '..#ddmd..........', '...####..........'],
    front: [...CAP.half, ...FRINGE_FRONT, '..#d.....', '..#d.....', '..#dd....', '...##....'],
    back: [...CAP.half, '..#dmmmmm', '..#dmmmdm', '..#dmmmdm', '..#dmdmmm', '..#ddmmdm', '...######'],
  },
  straight: {
    side: [...CAP.side, ...FRINGE_SIDE, '..#dmmd..........', '..#dmmd..........', '..#dmmd..........', '..#dmmd#.........', '..#dmmd#.........', '..#dmmd#.........', '..#ddmd#.........', '...####..........'],
    front: [...CAP.half, ...FRINGE_FRONT, '..#d.....', '..#d.....', '..#dm....', '..#dm#...', '..#dm#...', '..#dm#...', '..#dd#...', '...##....'],
    back: [...CAP.half, '..#dmmmmm', '..#dmmmdm', '..#dmmmdm', '..#dmdmdm', '..#dmdmmm', '..#dmdmmm', '..#dmmmdm', '..#dmmmdm', '..#ddmddm', '...######'],
  },
  curtains: {
    side: [...CAP.side, '..#dmmmmmdmmmd#..', '..#dmmmd...dmd#..', '...#dmd.......#..', '...#dd...........', '....#............'],
    front: ['.....####', '...##mllm', '..#dmllmd', '..#dmmmmd', '..#dmmmd.', '..#dmmd..', '..#dmd...', '..#dd....', '...#.....'],
    back: [...CAP.half, '..#dmmmmm', '..#dmmmdm', '...#dmmmd', '...#ddmdd', '....#####'],
  },
  bun: {
    top: { side: ['...####..........', '..#mlld#.........', '..#dmmd#.........'], front: ['......###', '.....#mll', '.....#dmm'], back: ['......###', '.....#mll', '.....#dmm'] },
    ...SWEPT,
  },
  buns: {
    top: { side: ['..####...........', '.#mlld#..........', '.#dmmd#..........'], front: ['.####....', '#mlld#...', '#dmmd#...'], back: ['.####....', '#mlld#...', '#dmmd#...'] },
    side: ['.#dmd#######.....', ...CAP.side.slice(1), ...FRINGE_SIDE, '...#dd...........', '...#d............'],
    front: ['#dmmd####', '.###dmmll', ...CAP.half.slice(2), ...FRINGE_FRONT, '...#.....'],
    back: ['#dmmd####', '.###dmmll', ...CAP.half.slice(2), '..#dmmmmm', '...#dmmmd', '...#dmmmd', '...#ddmmd', '....#dddd', '.....####'],
  },
  pigtails: {
    side: [...CAP.side, '.##dmmmdmmmdmm#..', '#mlrmmd.dmd.dd#..', '#mlr#d...........', '#mmd#............', '#dmd#............', '#dmd#............', '.#d#.............', '..#..............'],
    front: [...CAP.half, '.##dmdmmd', '#mlrmd.dm', '#mlr#....', '#mmd#....', '#dmd#....', '#dmd#....', '.#d#.....', '..#......'],
    back: [...CAP.half, '.##dmmmmd', '#mlrmmmmd', '#mlr#mmmd', '#mmd#dmmd', '#dmd##ddd', '#dmd#####', '.#d#.....', '..#......'],
  },
  braid: {
    side: [...CAP.side, ...FRINGE_SIDE, '..#dmmd..........', '..#dmd...........', '.#mld#...........', '.#dmd#...........', '.#mld#...........', '.#dmd#...........', '.#rrr#...........', '..#d#............'],
    front: [...CAP.half, ...FRINGE_FRONT, '..#d.....', '...#.....'],
    back: [...CAP.half, '..#dmmmmm', '..#dmmmdm', '...#dmmmd', '...#ddmml', '....##dmd', '......#ml', '......#dm', '......#ml', '......#rr', '.......#d'],
  },
  mohawk: {
    top: { side: ['....#.##.##.#....', '...#l#ll#ll#l#...', '...#mmlmmlmmm#...'], front: ['........#', '.......#l', '.......#l'], back: ['........#', '.......#l', '.......#m'] },
    side: ['...#dmmmmmmmm#...', '....#ddmmmmmd#...', '....sssddddds....', '....sssssss......', '....ssssss.......', '....sssss........', '....sss..........'],
    front: ['.......#l', '....sss#m', '....sss#m', '....sssdm', '....s...d'],
    back: ['.......#m', '....sss#l', '....sssdm', '....sssdm', '....sssdm', '....sssdl', '....sssdm', '....sssdm', '....ssssd', '....sssss'],
  },
};
function drawnHair(style, color, base, view, underHat) {
  const [dark, light] = HAIR_COLORS[color];
  const mix = (a, b, t) => a.map((v, k) => Math.round(v + (b[k] - v) * t));
  // `s` is shaved: the hair's colour showing through skin; `r` a hair tie.
  const palette = { '#': [24, 20, 36], d: dark, m: mix(dark, light, 0.6), l: mix(light, [255, 255, 255], 0.12), s: mix([232, 173, 125], dark, 0.5), r: [226, 62, 74] };
  const art = DRAWN_HAIR[style];
  const out = new Uint8ClampedArray(F * F * 4);
  if (art.top) stamp(out, base, art.top[view], palette, 0);
  stamp(out, base, art[view], palette, 3);
  if (underHat) out.fill(0, 0, Math.max(0, head(base).top) * F * 4);
  return out;
}

const LINE = [24, 20, 36];
/** What sits on the face, from row 10. Nothing shows from behind. */
const FACE_ART = {
  glasses: {
    palette: { '#': [206, 146, 48] },
    side: ['.......######....', '....####.##.#....', '.......#.##.#....', '.......######....'],
    front: ['....###..', '....#.###', '....#.#..', '....###..'],
  },
  sunglasses: {
    palette: { '#': LINE, g: [58, 62, 92], w: [150, 170, 210] },
    side: ['.................', '...##########....', '.......#wg#wg....', '........##.##....'],
    front: ['.........', '...######', '....#wg#.', '.....##..'],
  },
  mask: {
    palette: { '#': [120, 160, 190], w: [176, 214, 234], l: [218, 238, 248] },
    side: ['.................', '.................', '....##...........', '......#lllllw....', '.......wwwww#....'],
    front: ['.........', '.........', '....#....', '....wllll', '.....#www'],
  },
  // Santa's, and the wizard's: white, down over the collar.
  beard: {
    palette: { w: [250, 250, 252], s: [206, 212, 226], r: [206, 84, 84] },
    side: ['.................', '.................', '.....ww..........', '.....wwwwwwwww...', '......wwwwwrrw...', '......swwwwwww...', '.......swwwww....', '........sww......'],
    front: ['.........', '.........', '.........', '...wwwwww', '...swwwrr', '....swwww', '.....swww', '......sww'],
  },
  eyepatch: {
    palette: { '#': LINE },
    side: ['....########.....', '..........###....', '..........###....', '...........#.....'],
    front: ['...#######.......', '..........###....', '..........###....', '...........#.....'],
  },
  heroMask: {
    palette: { m: [44, 54, 124], l: [82, 98, 184] },
    side: ['....mmmlllmmm....', '....mmmm.mm.m....', '.....mmm.mm.m....'],
    front: ['...mmllmm', '...mm.mmm', '....m.mm.'],
  },
  moustache: {
    palette: { '#': [48, 32, 38] },
    side: ['.................', '.................', '.................', '........#####....', '........#...#....'],
    front: ['.........', '.........', '.........', '......###', '......#..'],
  },
};
function face(id, base, view) {
  const out = new Uint8ClampedArray(F * F * 4);
  return view === 'back' ? out : stamp(out, base, FACE_ART[id][view], FACE_ART[id].palette, 10);
}

/** Hats that look different from each side; the rest mirror (hat()). */
const HAT_ART = {
  // A knitted beanie, bobble on top and a turned-up brim.
  beanie: {
    palette: { '#': LINE, d: [30, 104, 108], m: [48, 150, 148], l: [92, 190, 180], w: [246, 240, 226], s: [206, 196, 180] },
    side: ['.......###.......', '......#wws#......', '.....##www##.....', '...##mlmmlmd##...', '..#mlmmlmmlmmd#..', '..#lmmlmmlmmld#..', '..#wswwswwswws#..', '..#############..'],
    front: ['.......##', '......#ww', '.....##ww', '...##mlmm', '..#mlmmlm', '..#lmmlmm', '..#wswwsw', '..#######'],
  },
  // A painter's beret, slouched to the back.
  beret: {
    palette: { '#': LINE, d: [120, 26, 44], m: [178, 40, 58], l: [218, 78, 88] },
    side: ['.................', '........#........', '...######d###....', '.##mllmmmmmmd##..', '#mllmmmmmmmmmmd#.', '#dmmmmmmmmmmmdd#.', '.##dddddddddd##..', '...##########....'],
    front: ['.........', '........#', '....####d', '..##mllmm', '.#mllmmmm', '.#dmmmmmm', '..##ddddd', '....#####'],
  },
  // A wide straw sunhat with a ribbon.
  sunhat: {
    palette: { '#': STRAW.line, d: STRAW.dark, m: STRAW.mid, l: STRAW.light, r: [206, 62, 92], p: [240, 120, 142] },
    side: ['.................', '.....#######.....', '....#llmlmmd#....', '....#lmlmmmd#....', '....#rprrrrr#....', '.###rrrrrrrr####.', '#lmlmlmlmlmlmmmd#', '.###############.'],
    front: ['.........', '.....####', '....#llml', '....#lmlm', '....#rprr', '.###rrrrr', '#lmlmlmlm', '.########'],
  },
  // The half helmet of every motorbike in the city, a pale stripe over it.
  helmet: {
    palette: { '#': LINE, d: [34, 84, 156], m: [58, 124, 206], l: [128, 182, 240], w: [246, 246, 250], s: [70, 66, 84] },
    side: ['.................', '.................', '.....#######.....', '...##llmmmmm##...', '..#mlmmmmmmmmd#..', '..#wwwwwwwwwww#..', '..#mmmmmmmmmmd#..', '..#dddddddddd####', '...##########sss#'],
    front: ['.........', '.........', '.....####', '...##llmw', '..#mlmmmw', '..#mlmmmw', '..#mmmmmw', '..#dddd##', '...###sss'],
    back: ['.........', '.........', '.....####', '...##llmw', '..#mlmmmw', '..#mlmmmw', '..#mmmmmw', '..#dddddd', '...######'],
  },
  // Cat ears on a band — worn over the hair, not instead of it.
  catEars: {
    palette: { '#': LINE, m: [70, 62, 88], p: [244, 150, 176] },
    side: ['....#.....#......', '...#m#...#m#.....', '...#pm#.#mpm#....', '...#pmm##mppm#...', '....#########....'],
    front: ['...#.....', '..#m#....', '..#pm#...', '..#ppm###', '...######'],
    back: ['...#.....', '..#m#....', '..#mm#...', '..#mmm###', '...######'],
  },
  // A ninja's hood, open at the eyes, the headband's knot trailing behind.
  ninjaHood: {
    palette: { '#': LINE, m: [48, 50, 70], l: [84, 88, 116], r: [206, 44, 56], w: [206, 214, 226] },
    side: ['.................', '.................', '.................', '.....#######.....', '....#llmmmmm#....', '...#lmmmmmmmm#...', '...#mmmmmmmmm#...', '...#mmmmmmmmm#...', '.rr#rrrrrwwwr#...', 'r..#rrrrrwwwr#...', '.rr#mmm......#...', 'r..#mm.......#...', '...#mm.......#...', '...#mmmmmmmmm#...', '....#mmmmmmm#....'],
    front: ['.........', '.........', '.........', '.....####', '....#llmm', '...#lmmmm', '...#mmmmm', '...#mmmmm', '...#rrwww', '...#rrwww', '...#m....', '...#.....', '...#.....', '...#mmmmm', '....#mmmm'],
    back: ['.........', '.........', '.........', '.....####', '....#llmm', '...#lmmmm', '...#mmmmm', '...#mmmmm', '...#rrrrr', '...#rrrrr', '...#mmmrm', '...#mmmrm', '...#mmrmm', '...#mmmmm', '....#mmmm'],
  },
  // A tricorn, skull and all.
  pirateHat: {
    palette: { '#': LINE, m: [46, 42, 58], l: [78, 72, 96], w: [246, 244, 236], g: [232, 186, 70] },
    front: ['.....####', '...##lmmm', '..#lmmwww', '.#lmmmw#w', '#lmmmmmww', '#gggggggg', '.########'],
    back: ['.....####', '...##lmmm', '..#lmmmmm', '.#lmmmmmm', '#lmmmmmmm', '#gggggggg', '.########'],
  },
  // An astronaut's helmet, the visor pushed up off the eyes.
  spaceHelmet: {
    palette: { '#': LINE, w: [232, 236, 244], l: [255, 255, 255], s: [168, 178, 200], b: [170, 224, 250], c: [70, 132, 200] },
    side: ['.................', '.....#######.....', '...##llwwwww##...', '..#llwwwwwwwww#..', '.#llwwwwwwwwwws#.', '.#lwww##########.', '.#lwww#bbbccccc#.', '.#wwww#bbcccccc#.', '.#wwww#bccccccc#.', '.#wwww##########.', '.#wwww#........#.', '.#wwww#........#.', '.#wwww#........#.', '.#swww#........#.', '.#sswww########..', '..#ssssssssss#...'],
    front: ['.........', '.....####', '...##llww', '..#llwwww', '.#llwwwww', '.#lw#####', '.#lw#bbcc', '.#ww#bccc', '.#ww#cccc', '.#ww#####', '.#w#.....', '.#w#.....', '.#w#.....', '.#s#.....', '.#ssw####', '..#ssssss'],
    back: ['.........', '.....####', '...##llww', '..#llwwww', '.#llwwwww', '.#lwwwwww', '.#lwwwwww', '.#wwwssss', '.#wwswwww', '.#wwswwww', '.#wwwssss', '.#wwwwwww', '.#wwwwwww', '.#swwwwww', '.#ssswwww', '..#ssssss'],
  },
  // A wizard's: tall, its tip flopped to the back.
  wizardHat: {
    palette: { '#': LINE, d: [64, 38, 104], m: [96, 62, 158], l: [142, 104, 208], y: [246, 206, 90] },
    side: ['....####.........', '...#dmmm##.......', '....##lmmm#......', '.....#lmymm#.....', '....#lmmmmmy#....', '...#yyyyyyyyy#...', '.##lmmmmmmmmmd##.', '#################'],
    front: ['.......##', '......#lm', '......#lm', '.....#lmy', '....#lymm', '...#yyyyy', '.##lmmmmm', '#########'],
  },
  // A lotus tucked over the ear.
  lotus: {
    palette: { '#': [142, 44, 92], p: [240, 134, 176], l: [252, 204, 222], y: [246, 206, 90], g: [70, 142, 84] },
    side: ['.................', '.................', '.................', '...#.#.#.........', '..#p#l#p#........', '..#lplpl#........', '...#pyp#.........', '...gg#gg.........'],
    front: ['.................', '.................', '.................', '..........#.#.#..', '.........#p#l#p#.', '.........#lplpl#.', '..........#pyp#..', '..........gg#gg..'],
    back: ['.................', '.................', '.................', '..#.#.#..........', '.#p#l#p#.........', '.#lplpl#.........', '..#pyp#..........', '..gg#gg..........'],
  },
};
const drawnHat = (id, base, view) => {
  const art = HAT_ART[id];
  return stamp(new Uint8ClampedArray(F * F * 4), base, art[view] ?? art.front, art.palette);
};

// ── Acting out a reaction (src/game/reactions.ts) ──
//
// An expression and a pair of hands over the front view, in two poses the game
// swaps between, kept on idle frames 0 and 1 — both drawn over the body's first
// standing frame, which holds still under them. The rest are left empty. Pictures as above, full rows or half,
// each part starting at its own row.
const SMILE = [13, ['.......##', '.......#r']];
const HAPPY_EYES = [10, ['.....#...', '....#S#..', '.....S...']];
const EYES_SHUT = [11, ['....###..', '.....S...']];
const ARMS_DOWN = [16, ['....#....', '....#....']];
const RIGHT_ARM_GONE = [16, ['............#....', '............#....']];
const DANCE_ARM = ['.............##..', '............#SS#.', '............#SS#.', '............#S#..', '............#S#..', '............#S#..', '............##...'];
const HAND = ['............#SSS#', '............#SSS#', '............#SSS#'];
const THUMB_UP = ['.............##..', '............#S#..', '............#S##.', ...HAND, '.............###.'];
const HELD_HEART = ['...##lrr#', '..#S#rrrr', '..#SS#rrr', '...##.#rr', '.......##'];
const WINK = [11, ['..........###....', '...........S.....']];
const FROWN = [9, ['....#....', '.....##..', '.........', '.........', '.......##', '......#SS']];
const HEART_EYES = [10, ['....rSr..', '....rrr..', '.....r...']];
const FLOWER = ['............#####', '............#pwp#', '............#wyw#', '............#pwp#', '............##g##', '..............g..', '............#Sg#.', '............#SS#.', '.............##..'];
const MOODS = {
  wave: [
    [RIGHT_ARM_GONE, SMILE, [5, ['.............#.#.', '............#S#S#', ...HAND, '.............#S#.', '.............#S#.', '.............#S#.', '............#SS#.', '............#S#..', '............##...']]],
    [RIGHT_ARM_GONE, SMILE, [5, ['...........#.#...', '..........#S#S#..', '..........#SSS#..', '..........#SSS#..', '...........#SS#..', '............#SS#.', '............#SS#.', '.............#S#.', '............#SS#.', '............#S#..', '............##...']]],
  ],
  dance: [
    [RIGHT_ARM_GONE, EYES_SHUT, SMILE, [8, DANCE_ARM]],
    [[16, RIGHT_ARM_GONE[1].map((r) => [...r].reverse().join(''))], EYES_SHUT, SMILE, [8, DANCE_ARM.map((r) => [...r].reverse().join(''))]],
  ],
  clap: [
    [ARMS_DOWN, HAPPY_EYES, SMILE, [15, ['..##.....', '.#SS#....', '.#SS#....', '..##.....']]],
    [ARMS_DOWN, HAPPY_EYES, SMILE, [15, ['......###', '.....#SSh', '.....#SSh', '......###']]],
  ],
  agree: [
    [RIGHT_ARM_GONE, WINK, SMILE, [10, THUMB_UP]],
    [RIGHT_ARM_GONE, WINK, SMILE, [9, THUMB_UP]],
  ],
  disagree: [
    [RIGHT_ARM_GONE, FROWN, [10, ['.............###.', ...HAND, '............#S##.', '............#S#..', '.............#...']]],
    [RIGHT_ARM_GONE, FROWN, [11, ['.............###.', ...HAND, '............#S##.', '............#S#..', '.............#...']]],
  ],
  heart: [
    [ARMS_DOWN, HEART_EYES, SMILE, [15, HELD_HEART]],
    [ARMS_DOWN, HEART_EYES, SMILE, [14, HELD_HEART]],
  ],
  flower: [
    [RIGHT_ARM_GONE, HAPPY_EYES, SMILE, [8, FLOWER]],
    [RIGHT_ARM_GONE, HAPPY_EYES, SMILE, [7, FLOWER]],
  ],
};
const MOOD_PALETTE = {
  '#': LINE, S: [232, 173, 125], h: [200, 127, 91], r: [230, 58, 84], l: [255, 150, 164],
  p: [240, 134, 176], w: [252, 214, 228], y: [246, 206, 90], g: [70, 142, 84],
};
function mood(id, base, view, clip, i) {
  const out = new Uint8ClampedArray(F * F * 4);
  if (view === 'front' && clip === 'idle' && i < 2) for (const [from, rows] of MOODS[id][i]) stamp(out, turn(frame('base', 'idle', 0), frame('base', 'idle', 0), 'front'), rows, MOOD_PALETTE, from);
  return out;
}

/** The visible hand: the skin pixel at the body's side. Some walk frames hide
 *  it behind the body; those reuse the last hand seen. */
let lastHand = { x: 14, y: 17 };
function hand(base) {
  for (let y = 12; y < F; y++) for (let x = F - 1; x >= 0; x--) {
    const p = px(base, x, y);
    if (p[3] && near(p, [187, 109, 83])) { lastHand = { x, y }; return lastHand; }
  }
  return lastHand;
}

const INK = [28, 18, 12];
function prop(id, base) {
  const out = new Uint8ClampedArray(F * F * 4);
  const { x: hx, y: hy } = hand(base);
  const dot = (x, y, c) => put(out, x, y, c);
  // Props are big for the frame on purpose: at 20px anything smaller than a
  // handful of pixels can't be told apart at game zoom.
  if (id === 'book') {
    // A red book held up beside the body: gold bands, pages showing on the right.
    for (let y = hy - 6; y <= hy; y++) for (let x = hx - 2; x <= hx + 3; x++) {
      const edge = x === hx - 2 || x === hx + 3 || y === hy - 6 || y === hy;
      const band = y === hy - 4 || y === hy - 2;
      dot(x, y, edge ? INK : x === hx + 2 ? [246, 236, 214] : band ? [240, 192, 80] : [192, 57, 43]);
    }
  } else if (id === 'teacup') {
    // A cup on its saucer, a curl of steam over it.
    for (let x = hx - 2; x <= hx + 2; x++) { dot(x, hy - 3, INK); dot(x, hy - 2, [246, 236, 214]); dot(x, hy - 1, [90, 160, 200]); }
    for (const x of [hx - 3, hx + 3]) { dot(x, hy - 2, INK); dot(x, hy - 1, INK); }
    for (let x = hx - 3; x <= hx + 3; x++) dot(x, hy, INK);
    dot(hx + 4, hy - 2, INK);                                  // handle
    for (const [dx, dy] of [[-1, -5], [0, -6], [1, -7], [0, -8]]) dot(hx + dx, hy + dy, [230, 230, 230]);
  } else if (id === 'brush') {
    // A long brush held tilted up, gold ferrule, a heavy inked tip — leaning
    // in from the hand so the tip stays inside the frame.
    const bx = hx - 2;
    for (let i = 0; i < 5; i++) { dot(bx - 1 + i, hy + 1 - i, [160, 112, 60]); dot(bx + i, hy + 1 - i, [120, 80, 40]); }
    dot(bx + 4, hy - 4, [240, 192, 80]); dot(bx + 5, hy - 4, [240, 192, 80]);
    for (const [dx, dy] of [[5, -5], [6, -5], [5, -6], [6, -6], [5, -7]]) dot(bx + dx, hy + dy, INK);
  } else if (id === 'scroll') {
    // A long scroll held across the body, chunky gold rolls at both ends.
    const sx = hx - 3;
    for (let x = sx - 3; x <= sx + 3; x++) { dot(x, hy - 2, INK); dot(x, hy - 1, [246, 236, 214]); dot(x, hy, [214, 200, 170]); dot(x, hy + 1, INK); }
    for (const x of [sx - 5, sx - 4, sx + 4, sx + 5]) for (let y = hy - 2; y <= hy + 1; y++) dot(x, y, y === hy - 2 || y === hy + 1 ? INK : [240, 192, 80]);
  } else if (id === 'beads') {
    // A monk's tràng hạt: a loop of big wooden beads looped over the hand,
    // a red tassel under it — kept above the feet so it stays in the frame.
    const bead = [92, 52, 30], shine = [176, 120, 64];
    for (const [dx, dy] of [[-1, -4], [0, -4], [1, -4], [-2, -3], [2, -3], [-2, -2], [2, -2], [-2, -1], [2, -1], [-1, 0], [1, 0]]) {
      dot(hx + dx, hy + dy, (dx + dy) % 2 ? shine : bead);
    }
    dot(hx, hy + 1, [214, 48, 44]);
  } else if (id === 'headphones') {
    // A thick band over the crown, big red cups over the ears.
    const h = head(base);
    for (let x = h.l + 2; x <= h.r - 2; x++) dot(x, h.top - 2, INK);
    for (let x = h.l + 1; x <= h.r - 1; x++) dot(x, h.top - 1, [240, 192, 80]);
    dot(h.l, h.top - 1, INK); dot(h.r, h.top - 1, INK);
    for (let y = h.top; y < h.top + 4; y++) { dot(h.l - 1, y, INK); dot(h.l, y, [240, 192, 80]); dot(h.r, y, [240, 192, 80]); dot(h.r + 1, y, INK); }
    for (const x0 of [h.l - 2, h.r]) for (let y = h.top + 4; y <= h.top + 9; y++) for (let x = x0; x <= x0 + 2; x++) {
      const edge = y === h.top + 4 || y === h.top + 9 || x === x0 || x === x0 + 2;
      dot(x, y, edge ? INK : [214, 60, 46]);
    }
  }
  return out;
}

// ── On the back ──

/** Where the clothes are in a frame (any view): the rows they span, each
 *  row's left and right, and the axis down the middle. */
function torso(base) {
  let top = F, bottom = -1;
  const edges = {};
  for (let y = 0; y < F; y++) for (let x = 0; x < F; x++) {
    const p = px(base, x, y);
    if (!p[3] || !cloth(p)) continue;
    top = Math.min(top, y); bottom = Math.max(bottom, y);
    const e = (edges[y] ??= { l: x, r: x }); e.l = Math.min(e.l, x); e.r = Math.max(e.r, x);
  }
  return { top, bottom, edges, mid: edges[top] ? (edges[top].l + edges[top].r) / 2 : F / 2 };
}

/** Something worn on the back, drawn for each view rather than mirrored: in
 *  profile behind the body (the side view faces right, so its back is the
 *  left), from behind over it, from the front only its straps — or a cape's
 *  edges showing either side. */
function backItem(id, base, view) {
  const out = new Uint8ClampedArray(F * F * 4);
  const t = torso(base);
  if (t.bottom < 0) return out;
  const dot = (x, y, c) => put(out, x, y, c);
  const box = (x0, y0, x1, y1, fill, line = INK) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) dot(x, y, x === x0 || x === x1 || y === y0 || y === y1 ? line : fill(x, y));
  };
  const BAG = [176, 52, 44], FLAP = [214, 82, 64];
  const CANE = [196, 160, 98], WEAVE = [150, 112, 62];
  const CAPE = [[150, 26, 36], [196, 40, 52]];
  const back = t.edges[t.top]?.l ?? 6, mid = Math.round(t.mid);
  /** A picture with its bottom-left corner at (x, y). */
  const paint = (rows, x, y, colours) => rows.forEach((row, r) => [...row].forEach((ch, c) => {
    if (ch !== '.') dot(x + c, y - rows.length + 1 + r, colours[ch]);
  }));
  if (id === 'wings') {
    // Feathered wings: one behind you in profile, both from behind, their
    // tips either side of you from the front.
    const c = { '#': [96, 108, 148], w: [250, 250, 254], s: [204, 214, 236] };
    const wing = ['##....', '#w##..', '#www#.', '#swww#', '.#sww#', '..#sw#', '...##.'];
    const mirrored = wing.map((r) => [...r].reverse().join(''));
    if (view === 'side') paint(wing, back - 6, t.bottom, c);
    else {
      const reach = view === 'back' ? 0 : 2;
      paint(wing, mid - 6 - reach, t.bottom, c);
      paint(mirrored, mid + 1 + reach, t.bottom, c);
      if (view === 'front') for (const [y, e] of Object.entries(t.edges)) for (let x = e.l - 1; x <= e.r + 1; x++) out[(y * F + x) * 4 + 3] = 0;
    }
    return out;
  }
  if (id === 'katana') {
    // Slung across the back, the hilt over a shoulder.
    const c = { r: [206, 44, 56], n: [62, 58, 84], g: [240, 192, 80], '#': LINE };
    const hilt = ['r.', 'n.', 'r.', 'n.', 'gg'];
    if (view === 'side') { paint([...hilt, '.#', '.#', '.#', '.##', '..#', '..#'], 2, t.bottom, c); }
    else if (view === 'back') {
      paint(hilt.map((r) => [...r].reverse().join('')), 16, t.top - 2, c);
      for (let k = 0; k < 8; k++) dot(16 - k, t.top - 1 + (k >> 1), LINE);
    } else paint(hilt, 2, t.top - 2, c);
    return out;
  }
  if (id === 'giftSack') {
    // Santa's sack, a parcel poking out of it.
    const c = { '#': INK, b: [156, 106, 62], l: [192, 140, 88], d: [118, 76, 44], g: [70, 170, 96], y: [250, 214, 90] };
    const sack = ['.#gyg#.', '.#yyy#.', '..#d#..', '.#lbb#.', '#lbbbb#', '#lbbbb#', '#bbbbd#', '.#####.'];
    if (view === 'side') paint(sack, back - 6, t.bottom, c);
    else {
      paint(sack, view === 'back' ? mid - 3 : 0, t.bottom, c);
      if (view === 'front') for (const [y, e] of Object.entries(t.edges)) for (let x = e.l - 1; x <= e.r + 1; x++) out[(y * F + x) * 4 + 3] = 0;
    }
    return out;
  }
  if (id === 'jetpack') {
    const c = { '#': INK, w: [226, 230, 240], s: [160, 168, 190], r: [226, 62, 58], o: [246, 146, 50], y: [255, 226, 110] };
    const tank = ['.##.', '#rr#', '#ws#', '#ws#', '#ws#', '.##.', '.oy.', '..o.'];
    if (view === 'side') paint(tank, back - 4, F - 1, c);
    else if (view === 'back') { paint(tank, mid - 4, F - 1, c); paint(tank, mid + 1, F - 1, c); }
    else for (const x of [mid - 2, mid + 2]) for (let y = t.top; y <= t.top + 1; y++) dot(x, y, c.s);
    return out;
  }
  if (id === 'guitar') {
    // Slung over the shoulder, its neck up past your ear.
    const c = { '#': INK, w: [206, 134, 66], l: [236, 176, 100], o: [70, 40, 26], n: [120, 74, 44], g: [240, 192, 80] };
    const guitar = ['gg.....', 'gg.....', 'nn.....', 'nn.....', 'nn.....', 'nn.....', '#n###..', '#lwww#.', '.#wo#..', '#lwoow#', '#wwwww#', '.#####.'];
    const mirrored = guitar.map((r) => [...r].reverse().join(''));
    if (view === 'side') paint(guitar, 2, t.bottom, c);
    else if (view === 'back') paint(mirrored, mid + 2, t.bottom, c);
    else {
      paint(guitar.slice(0, 7).map((r) => r.slice(0, 2)), 2, t.top, c);
      for (let k = 0; k < 4; k++) if (t.edges[t.top + k]) dot(mid - 2 + k, t.top + k, [90, 56, 36]);
    }
    return out;
  }
  if (id === 'starLantern') {
    // Đèn ông sao, the Mid-Autumn star: carried on a stick over the shoulder,
    // so it shows from every side.
    const c = { r: [228, 52, 56], y: [252, 214, 84], n: [150, 108, 62] };
    const star = ['..r..', '..r..', 'rryrr', '.yyy.', '.ryr.', 'rr.rr', '..n..', '..n..', '..nnn'];
    if (view === 'back') paint(star.map((r) => [...r].reverse().join('')), F - 5, t.bottom - 1, c);
    else paint(star, 0, t.bottom - 1, c);
    return out;
  }
  if (view === 'side') {
    if (id === 'backpack') box(back - 4, t.top, back - 1, Math.min(t.top + 4, t.bottom + 1), (x, y) => (y === t.top + 1 ? FLAP : BAG));
    else if (id === 'gui') box(back - 5, t.top - 3, back - 1, t.bottom, (x, y) => ((x + y) % 2 ? CANE : WEAVE));
    else if (id === 'cape') for (let y = t.top; y <= t.bottom + 1; y++) { const l = (t.edges[y]?.l ?? back) - 1; dot(l, y, CAPE[1]); dot(l - 1, y, y > t.top + 1 ? CAPE[0] : CAPE[1]); }
  } else if (view === 'back') {
    if (id === 'backpack') box(mid - 3, t.top, mid + 3, Math.min(t.top + 4, t.bottom + 1), (x, y) => (y === t.top + 1 ? FLAP : BAG));
    else if (id === 'gui') box(mid - 4, t.top - 3, mid + 4, t.bottom, (x, y) => ((x + y) % 2 ? CANE : WEAVE));
    else if (id === 'cape') for (let y = t.top; y <= t.bottom + 1; y++) { const e = t.edges[y] ?? t.edges[t.bottom]; for (let x = e.l - 1; x <= e.r + 1; x++) dot(x, y, (x + y) % 3 ? CAPE[1] : CAPE[0]); }
  } else {
    // From the front: the straps over the shoulders, or the cape either side.
    if (id === 'backpack' || id === 'gui') for (const x of [mid - 2, mid + 2]) for (let y = t.top; y <= t.top + 2; y++) dot(x, y, id === 'gui' ? WEAVE : [90, 30, 26]);
    else if (id === 'cape') for (let y = t.top + 1; y <= t.bottom + 1; y++) { const e = t.edges[y] ?? t.edges[t.bottom]; dot(e.l - 1, y, CAPE[0]); dot(e.r + 1, y, CAPE[0]); }
  }
  return out;
}

// ── Facing the camera, and facing away ──

/** Where to mirror this frame: the head's centre for the rows above the
 *  collar, the clothes' centre below it. */
function axes(base) {
  const h = head(base);
  let collar = F, l = F, r = -1;
  for (let y = 0; y < F; y++) for (let x = 0; x < F; x++) {
    const p = px(base, x, y);
    if (!p[3] || !cloth(p)) continue;
    collar = Math.min(collar, y); l = Math.min(l, x); r = Math.max(r, x);
  }
  return { collar, head: h.cx, body: (l + r) / 2 };
}

/** The frame turned to face the camera (`front`) or away (`back`): each row
 *  keeps the half on that side of its axis, mirrored onto the other. */
function turn(img, base, view) {
  const a = axes(base);
  const out = new Uint8ClampedArray(F * F * 4);
  for (let y = 0; y < F; y++) {
    const axis = y < a.collar ? a.head : a.body;
    for (let x = 0; x < F; x++) {
      const keep = view === 'front' ? x >= axis : x <= axis;
      const sx = keep ? x : Math.round(2 * axis - x);
      if (sx < 0 || sx >= F) continue;
      const s = (y * F + sx) * 4, d = (y * F + x) * 4;
      for (let k = 0; k < 4; k++) out[d + k] = img[s + k];
    }
  }
  return out;
}

/** In profile one eye sits right on the mirror's axis: left alone, it's a third
 *  eye from the front and one in the back of the head. Skin over it — and, from
 *  behind, over the cheek beside it. */
function noAxisEye(img, base, view) {
  const h = head(base), { collar } = axes(base), reach = view === 'back' ? 1 : 0;
  for (let y = h.top + 3; y < collar - 1; y++) for (let x = Math.floor(h.cx) - reach; x <= Math.ceil(h.cx) + reach; x++) {
    const p = px(img, x, y);
    if (lum(p) <= 40 || near(p, [250, 113, 122])) put(img, x, y, [232, 173, 125]);
  }
  return img;
}

/** Walking towards or away: the standing frame, a leg lifted in turn (the
 *  body layer's own), and the whole figure a pixel higher as the legs pass. */
const STEP = ['left', 'left', null, null, 'right', 'right', null, null];
function stride(img, base, i, isBody) {
  const a = axes(base);
  let feet = -1;
  for (let y = F - 1; y >= 0 && feet < 0; y--) for (let x = 0; x < F; x++) if (px(base, x, y)[3]) { feet = y; break; }
  const out = new Uint8ClampedArray(img);
  const lift = STEP[i];
  if (isBody && lift) {
    for (const y of [feet - 1, feet]) {
      for (let x = 0; x < F; x++) {
        if ((lift === 'left') !== (x < a.body)) continue;
        const s = (y * F + x) * 4, d = ((y - 1) * F + x) * 4;
        for (let k = 0; k < 4; k++) { out[d + k] = img[s + k]; if (y === feet) out[s + k] = 0; }
      }
    }
  }
  if (lift) return out;
  // Bob: up a pixel.
  const up = new Uint8ClampedArray(F * F * 4);
  up.set(out.subarray(F * 4), 0);
  return up;
}

/** From behind, the hair covers the head: every bit of the head the hair
 *  doesn't (the face's skin, mirrored round) takes the hair's colour, all but
 *  the nape. Under a hat that's what shows below its brim. */
function backOfHead(hairImg, base, color) {
  const [dark, light] = HAIR_COLORS[color];
  const { collar } = axes(base);
  for (let y = 0; y < collar - 1; y++) {
    for (let x = 0; x < F; x++) {
      const b = px(base, x, y), h = px(hairImg, x, y);
      if (!b[3] || h[3] || lum(b) <= 40) continue;    // outside the head, under hair already, or its outline
      put(hairImg, x, y, (x + y) % 3 === 0 ? light : dark);
    }
  }
}

/** One layer's frame in any view. Props are held, not mirrored — two books
 *  would be one too many — and are hidden behind the body from the back
 *  (headphones excepted, which turn with the head). */
function viewFrame(layer, view, clip, i) {
  // What's worn on the back is drawn for its view, not mirrored from the side.
  if (layer.name.startsWith('back.')) {
    const id = layer.name.slice(5);
    if (view === 'side') return backItem(id, frame('base', clip, i), 'side');
    const [sClip, sI] = clip === 'walk' ? ['idle', 0] : [clip, i];
    const turnedBase = turn(frame('base', sClip, sI), frame('base', sClip, sI), view);
    const img = backItem(id, turnedBase, view);
    return clip === 'walk' ? stride(img, turnedBase, i, false) : img;
  }
  // Nor is a layer that draws itself from each side.
  if (layer.perView) {
    if (view === 'side') return layer.perView(frame('base', clip, i), 'side', clip, i);
    const [pClip, pI] = clip === 'walk' ? ['idle', 0] : [clip, i];
    const turnedBase = turn(frame('base', pClip, pI), frame('base', pClip, pI), view);
    const img = layer.perView(turnedBase, view, clip, i);
    return clip === 'walk' ? stride(img, turnedBase, i, false) : img;
  }
  if (view === 'side') return layer.draw(frame('base', clip, i), clip, i);
  // Walking front or back starts from the side view's first standing frame.
  const [sClip, sI] = clip === 'walk' ? ['idle', 0] : [clip, i];
  const base = frame('base', sClip, sI);
  const img = layer.draw(base, sClip, sI, view);
  const held = layer.name.startsWith('prop.') && layer.name !== 'prop.headphones';
  const turned = held ? (view === 'back' ? new Uint8ClampedArray(F * F * 4) : img) : turn(img, base, view);
  if (layer.name.startsWith('body.')) noAxisEye(turned, base, view);
  if (view === 'back' && layer.name.startsWith('hair.')) backOfHead(turned, noAxisEye(turn(base, base, 'back'), base, 'back'), layer.name.split('.')[2]);
  return clip === 'walk' ? stride(turned, turn(base, base, view), i, layer.name.startsWith('body.')) : turned;
}

// ── Lay out the atlas: one row per layer, its frames across ──
const layers = [
  ...Object.entries(GARMENTS).flatMap(([g, colours]) => colours.map((c) => ({
    name: `body.${g}.${c}`, draw: (b, _clip, _i, view) => body(g, c, b, view),
  }))),
  ...STYLES.flatMap((s) => Object.keys(HAIR_COLORS).flatMap((c) => [false, true].map((underHat) => ({
    name: `hair.${s}.${c}${underHat ? '.hat' : ''}`, draw: (b, clip, i) => hair(s, c, b, frame(s, clip, i), underHat),
  })))),
  ...Object.keys(DRAWN_HAIR).flatMap((s) => Object.keys(HAIR_COLORS).flatMap((c) => [false, true].map((underHat) => ({
    name: `hair.${s}.${c}${underHat ? '.hat' : ''}`, perView: (b, view) => drawnHair(s, c, b, view, underHat),
  })))),
  ...Object.keys(MOODS).map((id) => ({ name: `mood.${id}`, perView: (b, view, clip, i) => mood(id, b, view, clip, i) })),
  ...FACES.map((id) => ({ name: `face.${id}`, perView: (b, view) => face(id, b, view) })),
  ...HATS.map((id) => (HAT_ART[id]
    ? { name: `hat.${id}`, perView: (b, view) => drawnHat(id, b, view) }
    : { name: `hat.${id}`, draw: (b) => hat(id, b) })),
  ...PROPS.map((id) => ({ name: `prop.${id}`, draw: (b) => prop(id, b) })),
  ...BACKS.map((id) => ({ name: `back.${id}`, draw: (b) => backItem(id, b, 'side') })),
];
const BLOCKS = 3;
const perBlock = Math.ceil(layers.length / BLOCKS), blockWidth = FRAMES.length * STRIDE;
const W = BLOCKS * blockWidth - PAD, H = perBlock * STRIDE - PAD;
if (W > 4096 || H > 4096) throw new Error(`The sheet is ${W}×${H} — past what a phone's GPU holds.`);
const sheet = Buffer.alloc(W * H * 4);
layers.forEach((layer, n) => {
  FRAMES.forEach(({ clip, i, view }, col) => {
    const img = viewFrame(layer, view, clip, i);
    const ox = Math.floor(n / perBlock) * blockWidth + col * STRIDE, oy = (n % perBlock) * STRIDE;
    for (let y = 0; y < F; y++) for (let x = 0; x < F; x++) {
      const s = (y * F + x) * 4, d = ((oy + y) * W + ox + x) * 4;
      for (let k = 0; k < 4; k++) sheet[d + k] = img[s + k];
    }
  });
});
const png = await sharp(sheet, { raw: { width: W, height: H, channels: 4 } }).png({ compressionLevel: 9 }).toBuffer();
writeFileSync(path('wardrobe.png'), png);
// Where each layer is, and the sheet's version: public/ isn't content-hashed,
// and a cached sheet read at the new places would dress everyone in scraps.
writeFileSync(
  fileURLToPath(new URL('../src/game/wardrobe-layers.json', import.meta.url)),
  `${JSON.stringify({
    stride: STRIDE, frame: F, width: W, height: H, perBlock, blockWidth,
    version: createHash('sha256').update(png).digest('hex').slice(0, 8),
    layers: layers.map((l) => l.name),
  })}\n`,
);
console.log(`wardrobe.png ${W}×${H} — ${layers.length} layers, ${Math.round(png.length / 1024)} KB`);
