// Painting the roads (see ../roads.mjs for the network), then the street
// furniture: lamps along the streets that light up at night, zebra crossings
// at the bridges, and bicycles and xích lô parked where people stop.

import { hash, mix, noise } from '../core/canvas.mjs';
import { P, STREET } from '../core/palette.mjs';
import { deck, drawn, glow, ground, mark, used } from '../core/world.mjs';
import { H, PH, PW, RIVER_BRIDGES, T, W, isWater } from '../layout.mjs';
import { ROADS, roadGap, roadHit, roadRank } from '../roads.mjs';
import { cliff } from '../hills.mjs';

const { asphalt: ASPHALT, asphaltDark: ASPHALT_DARK, asphaltSpeck: ASPHALT_SPECK, pavement: PAVEMENT, pavementJoint: PAVEMENT_JOINT, kerb: KERB, kerbShadow: KERB_SHADOW, centreLine: CENTRE_LINE } = STREET;
const RUT = [166, 142, 104];

/** Which road each pixel shows — where roads meet, the one it's deepest
 *  inside, so a side street's carriageway runs on across the main road's
 *  pavement — and how many streets cover it (no centre line in a junction). */
const at = new Int16Array(PW * PH).fill(-1);
const depth = new Float32Array(PW * PH);
const offset = new Float32Array(PW * PH);
const along = new Float32Array(PW * PH);
const streets = new Uint8Array(PW * PH);

/** A hill path at pixel (x, y) — `e` px in from its edge, `o` px off its
 *  centre, `s` px along it, `half` its half-width, all in map px; `x, y`
 *  for the grain, at whatever resolution is drawing (`k` px to a map px).
 *  Warm packed earth, lighter where feet wear it and darker at its rim,
 *  pebbles in it, and the grass growing over its edge in soft, ragged
 *  tufts — a storybook path rather than a kerbed road. */
export function mountainRoad(x, y, e, o, s, half, k = 1) {
  const edge = 2.6 + (noise(x, y, 5 * k) - 0.5) * 2.4;
  if (e < edge - 1) return null;                                             // the grass grows over
  if (e < edge) return [78, 120, 50];                                        // the tufts' shaded edge
  let c = mix([176, 126, 82], [158, 110, 70], noise(x, y, 9 * k));
  if (e < edge + 1.6) c = mix(c, [118, 82, 52], 0.55);                       // the rim, trodden down
  c = mix(c, [204, 160, 112], Math.max(0, 1 - Math.abs(o) / (half * 0.5)) * 0.35 * noise(x, y, 14 * k));
  const h = hash(x, y);
  if (h < 0.02) c = [214, 184, 146];
  else if (h < 0.035) c = [122, 86, 56];
  return c;
}

/** The colour of road pixel (x, y), or null where it's off the roads or
 *  grass shows through. */
export function shade(x, y) {
  const k = y * PW + x;
  if (at[k] < 0) return null;
  const r = ROADS[at[k]], e = depth[k], o = offset[k], half = (r.width * T) / 2;
  let c;
  if (r.kind === 'stone') {
    const joint = (y % 8 === 0) || ((x + (Math.floor(y / 8) % 2) * 6) % 12 === 0);
    c = joint ? P.stoneJoint : mix(P.stone, P.stoneJoint, hash(x, y) * 0.25);
    // Stairs: a tread every few pixels, the riser below each in shadow.
    if (r.stairs) c = y % 5 === 0 ? [118, 110, 98] : y % 5 === 1 ? [226, 220, 208] : mix(P.stone, P.stoneJoint, hash(x, y) * 0.3);
    // A raised kerb along its sides, as the landings have.
    if (e < 1) c = [118, 110, 98];
    else if (e < 2) c = [226, 220, 208];
    else if (e < 3) c = P.stoneEdge;
  } else if (r.kind === 'mountain') {
    c = mountainRoad(x, y, e, o, along[k], half);
    if (!c) return null;
  } else if (r.kind === 'path') {
    // A park path: fine gravel, its edge a darker line where the grass begins.
    c = hash(x, y) < 0.18 ? [200, 186, 156] : hash(x * 3, y) < 0.08 ? [240, 232, 214] : [222, 210, 182];
    if (e < 1) c = [184, 168, 136];
  } else if (r.kind === 'street') {
    if (e < 1) c = KERB_SHADOW;
    else if (e < 4) c = (Math.floor(x / 4) + Math.floor(y / 4)) % 2 === 0 && (x % 4 === 0 || y % 4 === 0) ? PAVEMENT_JOINT : mix(PAVEMENT, PAVEMENT_JOINT, hash(x, y) * 0.3);
    else if (e < 5) c = KERB;
    else {
      c = mix(ASPHALT, ASPHALT_DARK, noise(x, y, 5));
      if (hash(x, y) < 0.04) c = ASPHALT_SPECK;
      if (r.main && streets[k] === 1 && Math.abs(o) < 1 && along[k] % 18 < 10) c = CENTRE_LINE;
    }
  } else {
    // A lane: packed earth worn into two soft ruts, grass growing in
    // along its edges.
    const grassy = e < 2.5 ? noise(x, y, 3) * (2.5 - e) : 0;
    if (grassy > 0.9) return null;
    c = mix(P.dirt, P.dirtSpeck, noise(x, y, 6) * 0.5);
    if (hash(x, y) < 0.04) c = P.dirtSpeck;
    const rut = Math.abs(Math.abs(o) - half * 0.4);
    if (rut < 2) c = mix(c, RUT, 0.35 * (1 - rut / 2));
    if (grassy > 0.45) c = mix(c, P.grassDark, 0.5);
  }
  return c;
}

export function paintRoads() {
  for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++) if (roadGap(tx, ty) < 1) used[ty][tx] = true;

  ROADS.forEach((r, i) => {
    const half = (r.width * T) / 2;
    const xs = r.line.segs.flatMap((g) => [g.ax, g.bx]), ys = r.line.segs.flatMap((g) => [g.ay, g.by]);
    const x0 = Math.max(0, Math.floor(Math.min(...xs) - half)), x1 = Math.min(PW - 1, Math.ceil(Math.max(...xs) + half));
    const y0 = Math.max(0, Math.floor(Math.min(...ys) - half)), y1 = Math.min(PH - 1, Math.ceil(Math.max(...ys) + half));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const hit = roadHit(r, x + 0.5, y + 0.5);
        if (!hit) continue;
        const k = y * PW + x, e = half - Math.abs(hit.o);
        if (r.kind === 'street') streets[k]++;
        // The lesser road gives way (stopping at the other's kerb); between
        // equals, the one a pixel's deepest in shows.
        if (at[k] >= 0) {
          const was = roadRank(ROADS[at[k]]), is = roadRank(r);
          if (is < was || (is === was && depth[k] >= e)) continue;
        }
        at[k] = i; depth[k] = e; offset[k] = hit.o; along[k] = hit.s;
      }
    }
  });

  for (let y = 0; y < PH; y++) {
    for (let x = 0; x < PW; x++) {
      if (at[y * PW + x] < 0) continue;
      const c = shade(x, y);
      if (c) ground.set(x, y, c);
    }
  }
}

/** Where a street crosses a canal: the street carried on over it (repainted
 *  over the water), and a low stone parapet outside each kerb from bank to
 *  bank, a post at either end. The deck is as wide as the street itself, not
 *  the box it's given, so no parapet stands off in the water. */
export function streetBridge(tx, ty, tw, th) {
  const x0 = tx * T, y0 = ty * T, x1 = (tx + tw) * T, y1 = (ty + th) * T;
  const across = th > tw;   // the street runs north–south over an east–west canal
  let lo = Infinity, hi = -Infinity;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const k = y * PW + x;
      if (at[k] < 0) continue;
      const c = shade(x, y);
      if (c) ground.set(x, y, c);
      if (ROADS[at[k]].kind !== 'street') continue;
      const a = across ? x : y;
      lo = Math.min(lo, a); hi = Math.max(hi, a);
    }
  }
  if (lo > hi) return;
  // Each side's parapet: [first px across, the direction outward].
  for (const [p, out] of [[lo - 3, -1], [hi + 1, 1]]) {
    // It spans the water beside the deck, and a little onto each bank.
    let a = Infinity, b = -Infinity;
    for (let i = across ? y0 : x0; i < (across ? y1 : x1); i++) {
      if (across ? isWater(p + 1.5, i + 0.5) : isWater(i + 0.5, p + 1.5)) { a = Math.min(a, i); b = Math.max(b, i); }
    }
    if (a > b) continue;
    a -= 3; b += 3;
    const put = (u, v, c, alpha = 1) => (across ? ground.set(p + u, v, c, alpha) : ground.set(v, p + u, c, alpha));
    for (let i = a; i <= b; i++) {
      // Coping stone on top, lit on the deck side; its outer face in shade.
      const joint = (i - a) % 8 === 0;
      for (let u = 0; u < 3; u++) {
        const inner = out < 0 ? u === 2 : u === 0, outer = out < 0 ? u === 0 : u === 2;
        put(u, i, joint ? P.stoneEdge : outer ? P.stoneEdge : inner ? [226, 220, 208] : P.stone);
      }
      // The far parapet's shadow on the water, to the south-east as everything's.
      if (out > 0) for (let u = 3; u < 5; u++) put(u, i + 1, P.shadow, 0.28);
    }
    // A squat post at each end, a shade bigger than the wall.
    for (const i of [a, b - 3]) {
      for (let v = 0; v < 4; v++) for (let u = -1; u < 4; u++) {
        const edge = v === 3 || u === (out < 0 ? -1 : 3);
        put(u, i + v, edge ? [118, 110, 98] : v === 0 ? [236, 230, 218] : P.stone);
      }
    }
  }
  const t0 = Math.floor(lo / T), t1 = Math.ceil((hi + 1) / T);
  if (across) mark(deck, t0, ty, t1 - t0, th);
  else mark(deck, tx, t0, tw, t1 - t0);
}

const onBridge = (x) => RIVER_BRIDGES.some(([a, b]) => x > (a - 1) * T && x < (b + 1) * T);

/** A bicycle standing on (x, y), its wheels on the ground. */
function bicycle(x, y, frame) {
  for (const cx of [x + 2, x + 9]) {
    for (let a = 0; a < 16; a++) ground.set(cx + Math.round(Math.cos((a / 16) * 2 * Math.PI) * 2.5), y - 3 + Math.round(Math.sin((a / 16) * 2 * Math.PI) * 2.5), [40, 36, 34]);
  }
  for (const [ax, ay, bx, by] of [[2, -3, 5, -6], [5, -6, 6, -3], [6, -3, 2, -3], [5, -6, 9, -6], [6, -3, 9, -6], [9, -7, 9, -3]]) {
    const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
    for (let i = 0; i <= n; i++) ground.set(x + ax + ((bx - ax) * i) / n, y + ay + ((by - ay) * i) / n, frame);
  }
  ground.rect(x + 4, y - 7, 3, 1, [40, 36, 34]);              // saddle
  ground.rect(x + 8, y - 8, 3, 1, [40, 36, 34]);              // handlebar
  ground.rect(x, y + 1, 12, 1, P.shadow, 0.2);
}

/** A xích lô waiting for a fare: the hooded seat up front, the driver's
 *  saddle behind. */
function cyclo(x, y) {
  for (const [cx, r] of [[x + 3, 2.5], [x + 14, 2.5]]) {
    for (let a = 0; a < 16; a++) ground.set(cx + Math.round(Math.cos((a / 16) * 2 * Math.PI) * r), y - 3 + Math.round(Math.sin((a / 16) * 2 * Math.PI) * r), [40, 36, 34]);
  }
  ground.rect(x, y - 8, 8, 4, [42, 58, 92]);                  // the carriage
  ground.rect(x + 1, y - 9, 6, 1, [168, 50, 38]);             // its red seat
  ground.rect(x + 1, y - 13, 7, 4, [28, 28, 34]);             // the hood
  ground.rect(x, y - 6, 8, 1, [240, 192, 80]);
  for (let i = 0; i < 7; i++) ground.set(x + 8 + i, y - 5 + Math.round(i * 0.3), [90, 90, 98]);
  ground.rect(x + 12, y - 9, 3, 1, [40, 36, 34]);             // the driver's saddle
  ground.rect(x, y + 1, 18, 1, P.shadow, 0.2);
}

/** A lantern on a wooden post by a hill path, `x, y` its foot: a crossarm,
 *  the lantern hanging from it, lit warm at night. */
function lantern(x, y) {
  drawn.push({ type: 'lantern', x, y });
  ground.rect(x, y - 12, 2, 12, [92, 62, 40]);
  ground.rect(x, y - 12, 1, 12, [132, 92, 60]);
  ground.rect(x, y - 13, 5, 1, [92, 62, 40]);
  ground.rect(x + 3, y - 12, 3, 3, [250, 214, 130]);
  ground.set(x + 2, y, P.shadow, 0.3);
  glow(x + 4, y - 11, [255, 200, 120], 3);
}

/** Whether a lamp with its foot at (x, y) would overlap a building's
 *  picture — stand on its steps or terrace, its post in front of them. */
const insideStructure = (x, y) => drawn.some((e) => e.type === 'structure' && x >= e.x && x < e.x + e.cv.w && y >= e.y && y - 12 <= e.y + e.cv.h);

export function furnishStreets() {
  // Lanterns along the hill paths, on their outer side every few steps.
  for (const r of ROADS) {
    if (r.kind !== 'mountain') continue;
    const reach = (r.width / 2 + 0.55) * T;
    for (let s = 3 * T; s < r.line.length - 2 * T; s += 7 * T) {
      const g = r.line.segs.find((seg) => s >= seg.s0 && s < seg.s0 + seg.len);
      const t = (s - g.s0) / g.len;
      const cx = g.ax + (g.bx - g.ax) * t, cy = g.ay + (g.by - g.ay) * t;
      const nx = -(g.by - g.ay) / g.len, ny = (g.bx - g.ax) / g.len;
      const side = Math.floor(s / (7 * T)) % 2 ? 1 : -1;
      const x = Math.round(cx + nx * reach * side), y = Math.round(cy + ny * reach * side);
      const tx = Math.floor(x / T), ty = Math.floor(y / T);
      if (isWater(x, y) || used[ty]?.[tx] !== false && roadGap(tx, ty) >= 1 || roadGap(tx, ty) < 0.2 || cliff(x, y) || cliff(x, y - 12)) continue;
      lantern(x, y);
    }
  }

  // Stone stairs (Ngự Bình's, the tombs') climb between lanterns, a pair
  // every two steps up.
  for (const r of ROADS) {
    if (!r.stairs) continue;
    const [[ax, ay], [, by]] = r.points, half = r.width / 2;
    for (let ty = Math.min(ay, by) + 1; ty < Math.max(ay, by); ty += 2) {
      for (const x of [(ax - half) * T - 6, (ax + half) * T + 1]) lantern(Math.round(x), Math.round(ty * T));
    }
  }

  // A winding hill path (Ngự Bình's) has a lantern at each bend, on its
  // outside, where the path turns back on itself and you'd want the light.
  for (const r of ROADS) {
    if (!r.trail) continue;
    const half = r.width / 2;
    for (let i = 1; i < r.points.length - 1; i++) {
      const [px, py] = r.points[i], unit = ([ax, ay], [bx, by]) => { const l = Math.hypot(bx - ax, by - ay) || 1; return [(bx - ax) / l, (by - ay) / l]; };
      const a = unit(r.points[i - 1], r.points[i]), b = unit(r.points[i], r.points[i + 1]);
      const ox = a[0] - b[0], oy = a[1] - b[1], l = Math.hypot(ox, oy);
      if (l < 0.5) continue;                                                  // hardly a bend
      const x = Math.round((px + (ox / l) * (half + 0.4)) * T), y = Math.round((py + (oy / l) * (half + 0.4)) * T);
      if (isWater(x, y) || cliff(x, y) || roadGap(Math.floor(x / T), Math.floor(y / T)) < 0.2) continue;
      lantern(x, y);
    }
  }

  // Lamps along both pavements of every street, every few steps.
  for (const r of ROADS) {
    if (r.kind !== 'street') continue;
    const reach = (r.width * T) / 2 - 2.5;
    for (let s = 2 * T; s < r.line.length - T; s += 6 * T) {
      const g = r.line.segs.find((seg) => s >= seg.s0 && s < seg.s0 + seg.len);
      const t = (s - g.s0) / g.len;
      const cx = g.ax + (g.bx - g.ax) * t, cy = g.ay + (g.by - g.ay) * t;
      const nx = -(g.by - g.ay) / g.len, ny = (g.bx - g.ax) / g.len;
      for (const side of [-1, 1]) {
        const x = Math.round(cx + nx * reach * side), y = Math.round(cy + ny * reach * side);
        if ((onBridge(x) && Math.abs(ny) > 0.9) || isWater(x, y)) continue;
        if (at[y * PW + x] !== ROADS.indexOf(r)) continue;            // not where another road crosses
        if (insideStructure(x, y)) continue;                            // not standing in front of a building's steps
        drawn.push({ type: 'lamp', x, y });
        ground.rect(x, y - 9, 1, 9, [70, 72, 80]);
        ground.rect(x - 1, y - 11, 3, 2, [250, 226, 160]);
        ground.set(x + 1, y, P.shadow, 0.3);
        glow(x, y - 10, [255, 214, 140], 3);
      }
    }
  }
  // Zebra crossings on the riverside streets, beside each bridge's mouth.
  for (const [a] of RIVER_BRIDGES) {
    for (const row of [52, 66]) {
      for (let y = (row - 1) * T; y < (row + 1) * T; y++) {
        for (let x = Math.round((a - 1.7) * T); x < Math.round((a - 1.1) * T); x++) {
          const k = y * PW + x;
          if (at[k] < 0 || ROADS[at[k]].kind !== 'street' || depth[k] < 5) continue;
          if (Math.floor(y / 3) % 2 === 0) ground.set(x, y, [236, 236, 230]);
        }
      }
    }
  }
  // Bicycles and xích lô parked on the pavements: outside Đông Ba market, Ga
  // Huế and Quốc Học, and along the walking street.
  const frames = [[176, 52, 40], [52, 92, 150], [40, 120, 92], [214, 170, 60]];
  for (const [tx, ty, kind] of [
    [86.4, 51.3, 'bike'], [87.3, 51.3, 'bike'], [88.2, 51.3, 'bike'], [91.5, 51.3, 'cyclo'], [93.2, 51.3, 'cyclo'],
    [10.5, 66.9, 'bike'], [11.4, 66.9, 'bike'], [14, 66.9, 'cyclo'],
    [36.5, 66.9, 'bike'], [37.4, 66.9, 'bike'],
    [58.5, 65.6, 'bike'], [59.4, 65.6, 'bike'], [62, 65.6, 'cyclo'],
  ]) {
    const x = Math.round(tx * T), y = Math.round(ty * T);
    const frame = frames[Math.floor(hash(x, y) * frames.length)];
    if (kind === 'bike') bicycle(x, y, frame);
    else cyclo(x, y);
    drawn.push({ type: kind, x, y, frame });
  }
}
