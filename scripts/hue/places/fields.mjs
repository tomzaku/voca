// Rice fields on the flat land below the hills, west of Điện Biên Phủ and
// out towards Vỹ Dạ: paddies of standing water between raised earth bunds,
// the rice in them young, growing or ripe and golden; a scarecrow on a bund.
// The bunds are the paths through (the paddies themselves block); farmers
// in nón lá work the paddies (`farmer` points — WorldScene puts them there).

import { hash, mix, noise } from '../core/canvas.mjs';
import { drawn, ground, mark, solid, used } from '../core/world.mjs';
import { T } from '../layout.mjs';
import { roadGap } from '../roads.mjs';

/** The fields: [x0, y0, w, h] in tiles. */
export const FIELDS = [[1, 82, 18, 7], [94, 82, 24, 7]];
/** Where farmers work, in tiles (meta.mjs writes them). */
export const FARMERS = [];

/** A paddy's rice at map pixel (x, y), in rows running north–south:
 *  `stage` 0 young shoots standing in water that catches the sky, 1 a thick
 *  green stand, 2 ripe and golden. */
function paddy(x, y, stage) {
  const h = hash(x, y);
  if (stage === 0) {
    if (x % 3 === 1 && y % 3 === 1) return [138, 200, 100];
    if (x % 3 === 1 && y % 3 === 0) return [108, 176, 82];
    const c = mix([108, 168, 176], [86, 144, 160], noise(x, y, 7));
    return h < 0.04 ? [196, 226, 232] : c;
  }
  if (stage === 1) {
    if (x % 3 === 0) return h < 0.08 ? [96, 150, 156] : [62, 120, 60];   // between the rows, a glint of water
    return h < 0.04 ? [156, 210, 112] : mix([96, 164, 68], [76, 142, 56], noise(x, y, 5));
  }
  if (x % 3 === 0) return [170, 136, 56];
  return h < 0.05 ? [246, 218, 126] : mix([226, 190, 82], [204, 162, 60], noise(x, y, 5));
}

/** A bund's grass at (x, y): a raised bank between the paddies. */
const bund = (x, y) => (hash(x, y) < 0.06 ? [140, 196, 98] : mix([108, 166, 74], [90, 148, 62], noise(x, y, 5)));
/** A dyke path's worn earth down a walkable bank. */
const worn = (x, y) => (hash(x, y) < 0.05 ? [198, 172, 128] : mix([174, 144, 100], [156, 126, 86], noise(x, y, 4)));

/** The plots along one strip of a field, [x, w] in tiles: walkable dykes
 *  across it every 8 tiles (`shift` staggers them row to row, as brickwork),
 *  and between them paddies 2–4 tiles wide parted by narrow bunds. */
function strip(x0, w, row) {
  const cuts = [x0, x0 + w - 1];
  for (let x = x0 + 8 - (row % 2) * 4; x < x0 + w - 3; x += 8) if (x > x0 + 2) cuts.push(x);
  cuts.sort((a, b) => a - b);
  const plots = [];
  for (let i = 0; i < cuts.length - 1; i++) {
    let x = cuts[i] + 1;
    const end = cuts[i + 1];
    while (end - x >= 2) {
      let pw = 2 + Math.floor(hash(x * 7, row * 13 + x0) * 3);
      if (end - x - pw < 2) pw = end - x;          // no plot narrower than 2
      plots.push([x, pw]);
      x += pw;
    }
  }
  return { cuts, plots };
}

export function drawFields() {
  for (const [x0, y0, w, h] of FIELDS) {
    // Banks all over first, then the dykes walked down — one along the top,
    // one after every two rows of paddies, and the crossings between.
    for (let y = y0 * T; y < (y0 + h) * T; y++) for (let x = x0 * T; x < (x0 + w) * T; x++) ground.set(x, y, bund(x, y));
    mark(used, x0, y0, w, h);
    mark(used, x0, y0 + h, w, 2);   // no tree just south, whose crown would hide the last row of rice
    const pathRow = (ty) => {
      for (let y = ty * T + 4; y < ty * T + 12; y++) for (let x = x0 * T + 2; x < (x0 + w) * T - 2; x++) {
        if ((y === ty * T + 4 || y === ty * T + 11) && hash(x, y) < 0.5) continue;   // the grass frays over its edges
        ground.set(x, y, worn(x, y));
      }
    };
    const pathCol = (tx, ty0, ty1) => {
      for (let y = ty0 * T + 4; y < ty1 * T + 12; y++) for (let x = tx * T + 4; x < tx * T + 12; x++) {
        if ((x === tx * T + 4 || x === tx * T + 11) && hash(x, y) < 0.5) continue;
        ground.set(x, y, worn(x, y));
      }
    };
    let row = 0;
    for (let py = y0 + 1; py + 2 <= y0 + h; py += 3, row++) {
      pathRow(py - 1);
      const { cuts, plots } = strip(x0, w, row);
      for (const c of cuts) pathCol(c, py - 1, py + 2);
      for (const [px, pw] of plots) {
        const stage = [0, 1, 1, 2, 0, 1, 2][Math.floor(hash(px * 3, py * 5) * 7)];
        const X0 = px * T + 2, X1 = (px + pw) * T - 2, Y0 = py * T + 3, Y1 = (py + 2) * T - 3;
        for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) ground.set(x, y, paddy(x, y, stage));
        // Each sits a little below its banks: their shadow on the north side,
        // a darker earth lip all round.
        for (let x = X0; x < X1; x++) { ground.set(x, Y0, [70, 104, 92]); ground.set(x, Y0 + 1, [0, 0, 0], 0.15); ground.set(x, Y1 - 1, [120, 98, 64]); }
        for (let y = Y0; y < Y1; y++) { ground.set(X0, y, [96, 86, 60]); ground.set(X1 - 1, y, [120, 98, 64]); }
        // Wade in anywhere but onto a lane: a paddy's edge that a lane's verge overlaps stays walkable.
        for (let ty = py; ty < py + 2; ty++) for (let tx = px; tx < px + pw; tx++) if (roadGap(tx, ty) >= 0.35) solid[ty][tx] = true;
        drawn.push({ type: 'paddy', x: X0 + 1, y: Y0 + 2, w: X1 - X0 - 2, h: Y1 - Y0 - 3, stage });
        if (hash(px, py) < 0.4) FARMERS.push([px + 0.5 + hash(py, px) * (pw - 1), py + 1.4]);
      }
    }
    pathRow(y0 + h - 1);
    // A scarecrow on the middle dyke: a cross of sticks in a shirt and a nón lá.
    const sx = (x0 + 5) * T + 8, sy = (y0 + 3) * T + 12;
    ground.rect(sx, sy - 14, 1, 14, [110, 80, 50]);
    ground.rect(sx - 5, sy - 11, 11, 1, [110, 80, 50]);
    ground.rect(sx - 3, sy - 11, 7, 5, [176, 70, 52]);
    for (let r = 0; r < 4; r++) ground.rect(sx - r - 1, sy - 17 + r, 2 * r + 3, 1, r === 3 ? [176, 146, 92] : [222, 196, 140]);
    ground.ellipse(sx + 2, sy + 1, 4, 1, [0, 0, 0], 0.25);
  }
}
