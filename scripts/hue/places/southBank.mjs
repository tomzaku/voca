// The south bank: Ga Huế, Hai Bà Trưng, Quốc Học, the food market in Lê Lợi park, the walking street, Cung An
// Định, the houses of Vỹ Dạ, and Ngự Bình hill.

import { Canvas, hash, mix, noise } from '../core/canvas.mjs';
import { P, ROOF } from '../core/palette.mjs';
import { drawn, glow, ground, mark, place, solid, used } from '../core/world.mjs';
import { HOUSE, hall, roof } from '../draw/buildings.mjs';
import { K, parterre } from '../hd/art.mjs';
import { bench } from './parks.mjs';
import { STONEWORK } from '../draw/tomb.mjs';
import { STALL, SCHOOL_RED, SCHOOL_ROSE, anDinh, foodStallGroup, gaHue, planterTree, haiBaTrung, halve, quocHoc, quocHocGate, saigonMorin } from '../hd/landmarks.mjs';
import { T } from '../layout.mjs';

/** Its names on the map (see meta.mjs). */
export const LABELS = [
  { text: 'Ga Huế', x: 13.5, y: 70.5, place: 'gaHue' },
  { text: 'Trường Hai Bà Trưng', x: 28, y: 70.5, place: 'haiBaTrung' },
  { text: 'Trường Quốc Học', x: 41, y: 70.5, place: 'quocHoc' },
  { text: 'Chợ ẩm thực', x: 58, y: 67.2, place: 'foodMarket' },
  { text: 'Saigon Morin', x: 75.5, y: 68, place: 'saigonMorin' },
  { text: 'Cung An Định', x: 92, y: 70.5, place: 'anDinh' },
  { text: 'Vỹ Dạ', x: 108, y: 61, place: 'vyDa', theme: 'forest', anchor: 'left' },
  { text: 'Ngự Bình', x: 57, y: 91.4, place: 'nguBinh', theme: 'forest' },
];

/** The food market's one stall, across the top of the square, its top-left
 *  tile; the games stand below it (the street piano here in parks.mjs, the
 *  rest drawn at runtime: src/game/worldExtras.ts). */
export const STALLS = [{ ...STALL, x: 55, y: 67 }];
/** Small trees in stone planters: the square's four corners, then two more
 *  down each side and a row along the canal end. */
export const MARKET_TREES = [[50, 68], [65, 68], [50, 77], [65, 77], [50, 71], [65, 71], [50, 74], [65, 74], [53, 77], [56, 77], [59, 77], [62, 77]];
/** Lawn beds on the square, in tiles [x, y, w, h]: two between the stall's
 *  tables and the games, either side of a walk down the middle, and a strip
 *  under the games. Walkable; they're ground, not walls. */
const MARKET_BEDS = [[52.5, 70, 4.5, 1.6], [58.5, 70, 4.5, 1.6], [51.5, 75.6, 13, 0.9]];

/** A lawn bed for a paved square, in detail pixels: a stone curb, grass,
 *  round shrubs along it and flowers between them. */
function lawnBed(w, h, seed) {
  const cv = new Canvas(w, h);
  const CURB = [176, 168, 156], CURB_D = [146, 138, 126];
  cv.rect(0, 0, w, h, CURB);
  cv.rect(0, h - 2, w, 2, CURB_D);
  cv.rect(3, 3, w - 6, h - 7, [86, 142, 74]);
  for (let i = 0; i < (w * h) / 18; i++) {
    const x = 3 + Math.floor(hash(seed + i, 1) * (w - 6)), y = 3 + Math.floor(hash(seed + i, 2) * (h - 7));
    cv.set(x, y, hash(seed + i, 3) < 0.5 ? [70, 122, 62] : [110, 166, 90]);
  }
  const BLOOM = [[236, 150, 178], [250, 214, 110], [190, 150, 220], [240, 240, 236], [230, 90, 80]];
  const r = Math.min(9, Math.floor((h - 8) / 2));
  for (let x = 4 + r, i = 0; x < w - 4 - r; x += r * 2 + 6, i++) {
    const cy = Math.floor(h / 2) - 1;
    cv.ellipse(x + 1, cy + r - 1, r, 2, [0, 0, 0], 0.18);
    cv.ellipse(x, cy, r, r - 1, [48, 100, 60]);
    cv.ellipse(x - 1, cy - 1, r - 1, r - 2, [74, 134, 76]);
    cv.ellipse(x - 3, cy - 3, Math.max(2, r / 2), Math.max(2, r / 2 - 1), [112, 170, 96]);
    // Flowers in the gap before the next shrub.
    for (let j = 0; j < 6; j++) {
      const fx = x + r + 1 + Math.floor(hash(seed + i, j + 9) * 5), fy = 5 + Math.floor(hash(seed + j, i + 4) * (h - 11));
      if (fx < w - 4) cv.rect(fx, fy, 2, 2, BLOOM[(i + j) % BLOOM.length]);
    }
  }
  return cv;
}

/** The two schools' grounds along Lê Lợi, in tiles: wall to wall, front
 *  (the gate's row, on the street) to back (the back wall). */
export const SCHOOL_GROUNDS = {
  haiBaTrung: { x0: 22, x1: 33, front: 68, back: 75 },
  quocHoc: { x0: 34, x1: 47, front: 68, back: 75 },
};
/** The rows the railway runs on, in from the west to Ga Huế. */
const RAIL_Y = 76;
/** Where the line ends, just past the station: a buffer stop. */
const RAIL_END = 19;

/** A school's grounds walled all round, as Huế's old schools are: the gate
 *  (quocHocGate, in the school's colours) in the middle of the front wall on
 *  Lê Lợi (the paved forecourt inside is roads.mjs's), and the low wall
 *  carried down both sides and across the back. The gate's middle passage is the
 *  only way in. */
function schoolGrounds({ x0, x1, front, back }, wall) {
  const [face, shade, light] = wall;
  const WHITE = [244, 238, 228];
  const tiles = x1 - x0 + 1, mid = x0 + tiles / 2;
  const gate = halve(quocHocGate({ tiles, wall }));
  gate.spec = { kind: 'quocHocGate', tiles, wall };
  place(gate, x0, front - 2, 1, { gaps: [mid - 1, mid], shadow: false });
  // The side walls, seen from above: a red band under a white coping, a post every few tiles.
  for (const x of [x0, x1]) {
    const px = x * T + 5;
    for (let y = front + 1; y <= back; y++) {
      ground.rect(px, y * T, 6, T, face);
      ground.rect(px, y * T, 1, T, light);
      ground.rect(px + 5, y * T, 1, T, shade);
      ground.rect(px + 2, y * T, 2, T, WHITE);
      if ((y - front) % 3 === 0) ground.rect(px - 1, y * T + 5, 8, 6, WHITE);
      solid[y][x] = true;
    }
  }
  // The back wall: white coping, red panels.
  const top = back * T + 4;
  for (let x = x0 * T + 5; x < x1 * T + 11; x++) {
    for (let y = top + 3; y < (back + 1) * T - 1; y++) ground.set(x, y, mix(face, shade, hash(x, y) * 0.25 + (y - top) / 20));
    ground.rect(x, top, 1, 3, WHITE);
    ground.set(x, (back + 1) * T - 1, shade);
  }
  for (let x = x0 * T + 5; x < x1 * T + 6; x += 3 * T) ground.rect(x, top - 2, 6, 14, WHITE);
  for (let x = x0; x <= x1; x++) solid[back][x] = true;
  mark(used, x0 - 1, front - 3, tiles + 2, back - front + 5);
}

export function drawSouthBank() {
  // Ga Huế: the apricot station under its curved roofs, its tracks coming in from the west
  // off the map's edge and ending at a buffer stop just past the platform.
  {
    const y0 = RAIL_Y * T;
    for (let x = 0; x < RAIL_END * T; x++) {
      for (let y = y0 + 2; y < y0 + 2 * T - 2; y++) ground.set(x, y, mix([150, 140, 126], [130, 120, 108], hash(x, y) * 0.6));
      if (x % 6 < 2) ground.rect(x, y0 + 4, 2, T * 2 - 8, [104, 80, 60]);   // sleepers
      ground.set(x, y0 + 9, [96, 100, 108]);
      ground.set(x, y0 + T + 6, [96, 100, 108]);
    }
    // The buffer stop: a red-and-white beam across both rails on two posts.
    const bx = RAIL_END * T - 5;
    for (let y = y0 + 5; y < y0 + 2 * T - 5; y++) ground.rect(bx, y, 3, 1, Math.floor((y - y0) / 3) % 2 ? [244, 238, 228] : [204, 48, 40]);
    ground.rect(bx - 1, y0 + 8, 5, 3, [60, 56, 54]); ground.rect(bx - 1, y0 + T + 5, 5, 3, [60, 56, 54]);
    mark(used, 0, RAIL_Y, RAIL_END, 2);
    const cv = halve(gaHue());
    cv.spec = { kind: 'gaHue' };
    place(cv, 9, RAIL_Y - 6, 3);
  }

  // Hai Bà Trưng, the old Đồng Khánh girls' school, next door to Quốc Học
  // along Lê Lợi; and Quốc Học, the red school. Each stands in its own walled
  // grounds, its gate on the street, a forecourt between gate and school.
  {
    const cv = halve(haiBaTrung());
    cv.spec = { kind: 'haiBaTrung' };
    place(cv, SCHOOL_GROUNDS.haiBaTrung.x0 + 1, SCHOOL_GROUNDS.haiBaTrung.front + 2, 3);
    schoolGrounds(SCHOOL_GROUNDS.haiBaTrung, SCHOOL_ROSE);
  }
  {
    const cv = halve(quocHoc());
    cv.spec = { kind: 'quocHoc' };
    place(cv, SCHOOL_GROUNDS.quocHoc.x0 + 1, SCHOOL_GROUNDS.quocHoc.front + 2, 3);
    schoolGrounds(SCHOOL_GROUNDS.quocHoc, SCHOOL_RED);
  }

  // Huế's food market and games square, in the park between the bridges: on
  // the paved square (roads.mjs) one long stall whose vendor knows every
  // dish of the city (meta.mjs: STALLS), tables and stools before it,
  // lanterns that light up at night; the games below.
  for (const { counters, awning, x: tx, y: ty } of STALLS) {
    const cv = halve(foodStallGroup(counters, awning));
    cv.spec = { kind: 'foodStall', counters, awning };
    place(cv, tx, ty, 1, { shadow: false });
    for (let lx = 5; lx < counters.length * 2 * T; lx += 11) glow(tx * T + lx + 0.5, ty * T + 11, [255, 170, 90], 3);
    // A low table and its stools before each counter.
    for (const fx of counters.map((_, i) => (tx + i * 2) * T + 8)) {
      const fy = (ty + 2) * T + 5;
      ground.rect(fx, fy, 12, 5, [150, 104, 66]);
      ground.rect(fx, fy, 12, 1, [184, 136, 92]);
      for (const sx of [fx - 4, fx + 14]) ground.rect(sx, fy + 1, 3, 3, [196, 64, 52]);
    }
  }
  for (const [i, [bx, by, bw, bh]] of MARKET_BEDS.entries()) {
    const art = lawnBed(Math.round(bw * T * K), Math.round(bh * T * K), i * 97);
    ground.blit(halve(art), Math.round(bx * T), Math.round(by * T));
    drawn.push({ type: 'parterre', art, x: Math.round(bx * T), y: Math.round(by * T), w: Math.round(bw * T), h: Math.round(bh * T) });
  }
  for (const [tx, ty] of MARKET_TREES) {
    const cv = halve(planterTree());
    cv.spec = { kind: 'planterTree' };
    place(cv, tx, ty - 1, 1);
  }

  // Shophouses east of Hùng Vương, the old Phố Tây.
  for (const [x, pal] of [[81, ROOF.plum]]) place(HOUSE(pal, [222, 206, 176]), x, 71, 2);

  // Hotel Saigon Morin, on the corner of Lê Lợi and Hùng Vương where
  // Trường Tiền comes ashore.
  {
    const cv = halve(saigonMorin());
    cv.spec = { kind: 'saigonMorin' };
    place(cv, 71, 67, 3);
  }

  // Cung An Định: the European-style palace on the An Cựu canal, with a knot
  // garden behind it, off Lê Lợi, and another in front running down to the
  // water. A gravel walk runs through each on the palace's axis; the hedges
  // block, the walks and the gravel by the canal don't.
  {
    const knot = (ty, h, bedRows) => {
      const art = parterre(10 * T * K, h * K, { top: 0, bottom: bedRows * T * K, walk: 2 * T * K });
      ground.blit(halve(art), 87 * T, ty * T);
      drawn.push({ type: 'parterre', art, x: 87 * T, y: ty * T, w: 10 * T, h });
      mark(used, 86, ty, 12, Math.ceil(h / T));
      for (const tx of [87, 93]) mark(solid, tx, ty, 4, bedRows);
    };
    knot(67, 3 * T, 2);                    // behind, between the street and the palace
    knot(75, 3 * T + 3, 2);                // in front, down to the canal
    const cv = halve(anDinh());
    cv.spec = { kind: 'anDinh' };
    place(cv, 88, 69, 3);
  }


  // Ngự Bình itself is terrain (hills.mjs: NGU_BINH) — terraces and cliffs,
  // pines on the slopes and at the summit's ends (fill/greenery.mjs), a stone
  // path winding up its north face (roads.mjs). The summit, west to east: a
  // lookout railed along the edge facing the city, the pavilion of the Focus
  // Zone in the middle (meta.mjs puts its `focus` point before its steps),
  // benches under the pines — and kites over it all, flown at runtime
  // (src/game/worldExtras.ts), as Huế's children fly them up here.
  {
    // The pavilion: two tiers of glazed roof on red columns, tall enough to
    // stand out on the skyline from across the river.
    const cv = new Canvas(3 * T, 4 * T);
    cv.rect(2, 52, 44, 12, [184, 176, 164]);
    cv.rect(2, 52, 44, 2, [206, 198, 186]);
    for (const x of [6, 23, 40]) cv.rect(x, 34, 2, 18, [196, 70, 52]);
    roof(cv, 1, 22, 46, 12, ROOF.glazed, 4);
    for (const x of [14, 32]) cv.rect(x, 14, 2, 8, [196, 70, 52]);
    roof(cv, 9, 2, 30, 12, ROOF.glazed, 4);
    cv.spec = { kind: 'nguBinhDinh' };
    place(cv, NB_PAVILION.x, NB_PAVILION.y, 1);
  }
  {
    // The lookout: a stone court at the summit's north edge, a balustrade
    // along it, Huế laid out below — the river, the Citadel, Ngọ Môn.
    const { x0, x1, y0, y1 } = NB_LOOKOUT;
    for (let y = y0 * T; y < y1 * T; y++) for (let x = x0 * T; x < x1 * T; x++) {
      const row = Math.floor(y / 8), joint = y % 8 === 0 || (x + (row % 2) * 6) % 12 === 0;
      // Old weathered stone, warm and mossy, so the court reads as ground and not a slab standing up.
      const c = joint ? [136, 128, 108] : mix([176, 166, 140], [150, 142, 118], hash(Math.floor(x / 12), row) * 0.6 + hash(x, y) * 0.2);
      ground.set(x, y, noise(x, y, 9) > 0.66 ? mix(c, [104, 132, 78], 0.35) : c);
    }
    for (let x = x0 * T; x < x1 * T; x++) {
      ground.set(x, y0 * T, [226, 220, 208]);
      if ((x - x0 * T) % 6 < 2) ground.rect(x, y0 * T - 5, 1, 5, [206, 198, 186]);
      ground.set(x, y0 * T - 5, [236, 230, 218]);
    }
    STONEWORK.push({ type: 'rail', x: x0, y: y0, w: x1 - x0 });
    for (let tx = Math.floor(x0); tx < Math.ceil(x1); tx++) solid[Math.floor(y0) - 1][tx] = true;
    mark(used, Math.floor(x0), Math.floor(y0) - 1, Math.ceil(x1) - Math.floor(x0), Math.ceil(y1) - Math.floor(y0) + 1);
  }
  // Benches in the clearings, looking out across the summit.
  for (const [x, y] of NB_BENCHES) bench(x * T, y * T);
}

/** Ngự Bình's summit, in tiles (hills.mjs NGU_BINH: a ridge round x 51–63,
 *  rows 87.6–90.8): the pavilion's top-left tile, the lookout's court, the
 *  benches' feet. */
export const NB_PAVILION = { x: 55, y: 86 };
const NB_LOOKOUT = { x0: 51.8, x1: 54.6, y0: 88, y1: 89 };
const NB_BENCHES = [[52.6, 90.1], [60.6, 89.8], [61.9, 90.2]];
