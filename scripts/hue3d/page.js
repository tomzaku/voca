// The 3D bake, in the browser (headless Chrome, driven by bake.mjs): builds
// the map scene.mjs describes as a low-poly diorama and posts back each
// patch of it, ground and over.
//
// Everything is modelled: the land in steps — grass above the roads, water
// below its banks, the tomb hills as cliffs — trees as a trunk and a crown
// of lumps, and every building from its footprint, its kind and the two
// colours read off its painted art. Then light, the slow good way: a
// hundred renders with the light somewhere else in the sky each time,
// averaged, for soft shadows and corners that darken where less sky reaches.
//
// The camera is straight overhead with height sheared up the screen, and
// the scene is built pre-sheared the other way — a point of the map at
// height h stands K·h further south — so every piece of ground, however
// high, lands on exactly the pixels it has on the 2D map. The game's walls,
// paths and stations line up without knowing any of this.

import * as THREE from 'three';

const post = (url, body) => fetch(url, { method: 'POST', body });
const log = (...a) => post('/log', a.map(String).join(' '));
window.onerror = (m, s, l) => log('ERROR', m, s, l);
window.onunhandledrejection = (e) => log('REJECT', e.reason?.stack ?? e.reason);

const S = await (await fetch('/scene.json')).json();
const PX = S.px;                  // screen px per tile
const K = 1;                      // a tile of height leans a tile up the screen
const MW = S.w, MH = S.h, N = S.n, CW = MW * N, CH = MH * N, U = 1 / N;

const hash = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y, s) => {
  const fx = x / s, fy = y / s, ix = Math.floor(fx), iy = Math.floor(fy), sm = (t) => t * t * (3 - 2 * t), a = sm(fx - ix), b = sm(fy - iy);
  const p = hash(ix, iy), q = hash(ix + 1, iy), r = hash(ix, iy + 1), t = hash(ix + 1, iy + 1);
  return p + (q - p) * a + (r - p) * b + (p - q - r + t) * a * b;
};
const C = (hex) => new THREE.Color(hex);
const rgb = ([r, g, b]) => new THREE.Color().setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace);
const ch = (c) => c.charCodeAt(0);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0, 0, 0);

// ── How high the land stands ──
// Steps for the city's ground, a deck and a wall as blocks, and the hills'
// levels as tall as the 2D map draws their cliffs.
// Everything walked or driven on is one level, bridge decks included, and a park path is level with its lawn:
// a step a pixel or two tall between two of them draws a dark line across every place they join.
// A rice paddy sits a step below the bunds round it, its water held in by their banks.
const BASE = { w: -0.25, a: 0, p: 0, s: 0, f: 0.26, l: 0, g: 0.26, b: 0, W: 0.7, F: 0.26, r: 0.1 };
/** Ngự Bình's cells: north of the hills' line, between the tombs' mesas — its terraces the tall ones. */
const onNguBinh = (i, j) => j / N < S.hillsY - 2 && i / N > 45 && i / N < 68.8;
const height = new Float32Array(CW * CH), lvl = new Uint8Array(CW * CH), kind = new Uint8Array(CW * CH);
for (let j = 0; j < CH; j++) {
  for (let i = 0; i < CW; i++) {
    // Ngự Bình's terraces are the tall ones; it stands alone north of the hills, between the tombs' mesas —
    // which reach north of the hills' line too, and are the hills' height all the way.
    const unit = onNguBinh(i, j) ? 12 / 16 : 26 / 64;
    const c = S.cells[j][i], l = parseInt(S.levels[j][i], 36), k = j * CW + i;
    kind[k] = ch(c); lvl[k] = l;
    height[k] = BASE[c] + l * unit;
  }
}
const at = (i, j) => Math.max(0, Math.min(CH - 1, j)) * CW + Math.max(0, Math.min(CW - 1, i));
/** The land's height at map point (x, z), tiles. */
const heightAt = (x, z) => height[at(Math.floor(x * N), Math.floor(z * N))];
const kindAt = (x, z) => kind[at(Math.floor(x * N), Math.floor(z * N))];

// ── The land's colours ──
// Plain grass and open water in the bake's own palette, a cell at a time:
// grass in a two-green tile checker that drifts lighter and deeper across
// the map, water pale in the shallows and deepening away from the bank,
// with glints. Everything else — roads and their markings, paving, courts,
// decks, the hills' rock — keeps the painted ground, pixel for pixel.
/** Where the painted ground is grass, cell by cell: a paved court is land of the grass's kind too. */
const PAINTED_GREEN = new Uint8Array(CW * CH);
const groundTex = await (async () => {
  const img = await createImageBitmap(await (await fetch('/ground.png')).blob());
  const Q = PX / N, GW = CW * Q;   // painted px per cell, and across the map
  const cv = new OffscreenCanvas(GW, CH * Q), ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  // Nguyễn Hoàng's painted arch lands on its footway at both ends; the arch is built standing up, so those
  // ends are laid over with clear footway from the middle of the bridge.
  const nh = S.bridges.find((b) => b.name === 'nguyenHoang');
  if (nh) for (const y of [nh.y0, 63]) ctx.drawImage(cv, nh.a * PX, 56.5 * PX, 1.7 * PX, 2.3 * PX, nh.a * PX, y * PX, 1.7 * PX, 2.3 * PX);
  const HM = S.halfMoon, onMoon = (i, j) => { const x = (i + 0.5) / N, z = (j + 0.5) / N; return z >= HM.cy && Math.abs(Math.hypot(x - HM.cx, z - HM.cy) - HM.r) <= HM.half + 0.1; };
  const underBridge = (i, j) => S.bridges.some((b) => i >= b.x0 * N && i < b.x1 * N && j >= b.y0 * N && j < b.y1 * N);
  const data = ctx.getImageData(0, 0, GW, CH * Q), d = data.data;
  const wet = (k) => kind[k] === ch('w');
  const shore = new Uint8Array(CW * CH).fill(99);
  const q = [];
  for (let k = 0; k < CW * CH; k++) if (!wet(k)) { shore[k] = 0; q.push(k); }
  for (let h = 0; h < q.length; h++) {
    const k = q[h], dd = shore[k], i = k % CW;
    if (dd >= 20) continue;
    for (const n of [i > 0 ? k - 1 : -1, i < CW - 1 ? k + 1 : -1, k - CW, k + CW]) if (n >= 0 && n < CW * CH && shore[n] > dd + 1) { shore[n] = dd + 1; q.push(n); }
  }
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const GRASS = [[140, 198, 83], [131, 190, 77], [166, 214, 100], [94, 165, 72]], FOREST = [78, 150, 66];
  const WATER = [[196, 236, 246], [108, 198, 234], [63, 149, 214], [232, 248, 255]];
  // What's painted on each cell, on the whole.
  const avg = new Float32Array(CW * CH * 3);
  for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) {
    let r = 0, g = 0, b = 0;
    for (let y = 0; y < Q; y++) for (let x = 0; x < Q; x++) { const p = ((j * Q + y) * GW + i * Q + x) * 4; r += d[p]; g += d[p + 1]; b += d[p + 2]; }
    avg.set([r / (Q * Q), g / (Q * Q), b / (Q * Q)], (j * CW + i) * 3);
  }
  const lawn = (k) => kind[k] === ch('g') || kind[k] === ch('F');
  const green = (k) => avg[k * 3 + 1] > avg[k * 3] + 14 && avg[k * 3 + 1] > avg[k * 3 + 2] + 14;
  for (let k = 0; k < CW * CH; k++) PAINTED_GREEN[k] = green(k) ? 1 : 0;
  // Something painted on the grass — a parterre, a paddy, a bed — keeps the painted grass around it too:
  // half of a hedge in the bake's green and half in the painter's is neither.
  const kept = new Uint8Array(CW * CH), R = 4;
  for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) {
    const k = j * CW + i;
    if (!lawn(k) || green(k)) continue;
    for (let y = Math.max(0, j - R); y <= Math.min(CH - 1, j + R); y++) for (let x = Math.max(0, i - R); x <= Math.min(CW - 1, i + R); x++) kept[y * CW + x] = 1;
  }
  for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) {
    const k = j * CW + i, c = kind[k];
    if (c !== ch('g') && c !== ch('F') && c !== ch('w') && c !== ch('W') && c !== ch('b')) continue;
    const r = avg[k * 3], g = avg[k * 3 + 1], b = avg[k * 3 + 2];
    let own = null;
    if (lawn(k) && ((green(k) && !kept[k]) || underBridge(i, j))) {   // and no painted steelwork left lying on a bank
      const tx = Math.floor(i / N), ty = Math.floor(j / N), n = noise(tx, ty, 11);
      own = lerp(GRASS[(tx + ty) % 2], n > 0.5 ? GRASS[2] : GRASS[3], Math.abs(n - 0.5) * 1.1);
      if (c === ch('F')) own = lerp(own, FOREST, 0.6);
      // The hills' grass a little deeper with each level.
      own = lerp(own, [70, 140, 70], Math.min(0.3, lvl[k] * 0.035));
      // Ngự Bình's north face steps up away from you, its faces hidden: a band of shade at each step's foot
      // and its lip caught by the light, so the climb reads as terraces and not a lawn.
      if (onNguBinh(i, j)) {
        const up = [1, 2, 3].find((d) => j + d < CH && lvl[k + d * CW] > lvl[k]);
        if (up) own = lerp(own, [38, 92, 58], 0.42 - up * 0.1);
        else if (j > 0 && lvl[k - CW] < lvl[k]) own = lerp(own, [196, 232, 140], 0.45);
      }
    } else if (c === ch('w') && ((b > r + 24 && b >= g - 6) || underBridge(i, j))) {
      const dd = shore[k];
      own = dd <= 3 ? lerp(WATER[0], WATER[1], hash(i >> 1, j >> 1) * 0.6) : lerp(WATER[1], WATER[2], Math.min(1, (dd - 3) / 14));
      if (dd > 3 && hash(Math.floor(i / 6), j >> 1) < 0.035) own = lerp(own, WATER[3], 0.6);
    } else if (c === ch('W')) own = (i + j) % 8 < 1 ? [176, 160, 142] : [196, 182, 164];
    else if (c === ch('b') && onMoon(i, j)) {
      // The half-moon walk's deck: ironwood planks laid across it, fanning round the curve, a dark joint
      // between each and the next and no two quite the same brown.
      const dx = (i + 0.5) / N - HM.cx, dz = (j + 0.5) / N - HM.cy, along = Math.atan2(dz, -dx) * HM.r * 4, plank = Math.floor(along);
      own = along - plank < 0.16 ? [112, 70, 44] : lerp([176, 116, 72], [150, 96, 58], hash(plank, 7));
    }
    if (own) for (let y = 0; y < Q; y++) for (let x = 0; x < Q; x++) { const p = ((j * Q + y) * GW + i * Q + x) * 4; d[p] = own[0]; d[p + 1] = own[1]; d[p + 2] = own[2]; }
  }
  ctx.putImageData(data, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.magFilter = tex.minFilter = THREE.NearestFilter; tex.generateMipmaps = false;
  return tex;
})();

// ── The land ──
// Tops take the colours above, looked up by where they land on screen; so
// do the hills' cliff faces, which the 2D map paints as rock (with its
// stairs and ladders). Lesser faces — a bank, a kerb, a wall's side — are
// plain colour.
{
  const tp = [], tuv = [], fp = [], fc = [];
  const uvOf = (x, y, zw) => [x / MW, 1 - (zw - K * y) / MH];
  const tq = (a, b, c, d) => { for (const p of [a, b, c, a, c, d]) { tp.push(...p); tuv.push(...uvOf(...p)); } };
  const fq = (a, b, c, d, col) => { for (const p of [a, b, c, a, c, d]) { fp.push(...p); fc.push(col.r, col.g, col.b); } };
  const FACE = {
    [ch('g')]: C('#9fdc66'), [ch('F')]: C('#8fcc5e'), [ch('f')]: C('#f0e0b8'), [ch('W')]: C('#d8c4ac'),
    [ch('b')]: C('#e0d8c8'), [ch('l')]: C('#e0c498'),
  };
  // Bright, all of them: a face turned to the viewer has its back to the sun, and only the sky lights it.
  const STONE = C('#f2ece0'), EARTH = C('#f0d9aa'), ROCK = C('#d0c6b6');
  const faceColor = (k, kLow) => ((k === ch('g') || k === ch('F')) && (kLow === ch('w') || kLow === ch('r')) ? EARTH : FACE[k] ?? STONE);
  // Ngự Bình's cliffs are taller than the 2D map paints them, so the picture under them would be the grass
  // below: built of their own sandstone instead — columns of it, strata across, darkening to the foot, and
  // the grass hanging over the lip.
  const SAND = [C('#f2dcae'), C('#e4c896'), C('#d6b886')], CREVICE = C('#a88a64'), LIP = C('#9fdc66');
  const nbRock = (i0, i1, zw, h, hs) => {
    const B = 0.18;
    for (let i = i0; i < i1; i++) {
      const col = Math.floor(i / 3), crevice = i % 3 === 2 && hash(col, 5) < 0.5;
      for (let y = h, b = 0; y > hs + 1e-6; y -= B, b++) {
        const yb = Math.max(hs, y - B), down = (h - yb) / Math.max(0.01, h - hs);
        const c = b === 0 ? LIP : (crevice ? CREVICE : SAND[(col + b + (hash(col, b) < 0.3 ? 1 : 0)) % 3]).clone().lerp(CREVICE, down * 0.45);
        fq([i * U, y, zw], [i * U, yb, zw], [(i + 1) * U, yb, zw], [(i + 1) * U, y, zw], c);
      }
    }
  };
  for (let j = 0; j < CH; j++) {
    for (let i = 0; i < CW;) {
      const h = height[j * CW + i];
      let e = i + 1;
      while (e < CW && height[j * CW + e] === h) e++;
      const z0 = j * U + K * h, z1 = (j + 1) * U + K * h;
      tq([i * U, h, z0], [i * U, h, z1], [e * U, h, z1], [e * U, h, z0]);
      i = e;
    }
    // Faces toward the viewer, where the land drops to the south.
    if (j < CH - 1) for (let i = 0; i < CW;) {
      const k = j * CW + i, ks = k + CW, h = height[k], hs = height[ks];
      if (hs >= h) { i++; continue; }
      const cliff = lvl[k] > lvl[ks];
      let e = i + 1;
      while (e < CW && height[j * CW + e] === h && height[(j + 1) * CW + e] === hs && kind[j * CW + e] === kind[k] && kind[(j + 1) * CW + e] === kind[ks]) e++;
      const x0 = i * U, x1 = e * U, zw = (j + 1) * U + K * h;
      // Where Ngự Bình meets the tombs' highland the levels may match and the heights not (their steps are
      // different sizes): that drop is a cliff all the same.
      if (onNguBinh(i, j) && (cliff || h - hs > 0.3)) nbRock(i, e, zw, h, hs);
      else if (cliff) tq([x0, h, zw], [x0, hs, zw], [x1, hs, zw], [x1, h, zw]);
      else fq([x0, h, zw], [x0, hs, zw], [x1, hs, zw], [x1, h, zw], faceColor(kind[k], kind[ks]));
      i = e;
    }
    // And away from the viewer: never seen, but they close the seam a sliver of nothing would show through.
    if (j > 0) for (let i = 0; i < CW; i++) {
      const k = j * CW + i, h = height[k], hn = height[k - CW];
      if (hn < h) fq([(i + 1) * U, h, j * U + K * h], [(i + 1) * U, hn, j * U + K * h], [i * U, hn, j * U + K * h], [i * U, h, j * U + K * h], faceColor(kind[k], kind[k - CW]));
    }
    // Faces east and west.
    for (let i = 0; i < CW; i++) {
      const k = j * CW + i, h = height[k], z0 = j * U + K * h, z1 = (j + 1) * U + K * h;
      for (const d of [-1, 1]) {
        if (i + d < 0 || i + d >= CW) continue;
        const hn = height[k + d];
        if (hn >= h) continue;
        const x = (d > 0 ? i + 1 : i) * U, col = lvl[k] > lvl[k + d] ? ROCK : faceColor(kind[k], kind[k + d]);
        if (d > 0) fq([x, h, z1], [x, hn, z1], [x, hn, z0], [x, h, z0], col);
        else fq([x, h, z0], [x, hn, z0], [x, hn, z1], [x, h, z1], col);
      }
    }
  }
  const tg = new THREE.BufferGeometry();
  tg.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3));
  tg.setAttribute('uv', new THREE.Float32BufferAttribute(tuv, 2));
  tg.computeVertexNormals();
  const fg = new THREE.BufferGeometry();
  fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3));
  fg.setAttribute('color', new THREE.Float32BufferAttribute(fc, 3));
  fg.computeVertexNormals();
  for (const m of [new THREE.Mesh(tg, new THREE.MeshLambertMaterial({ map: groundTex })), new THREE.Mesh(fg, new THREE.MeshLambertMaterial({ vertexColors: true }))]) {
    m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.land = true;
    scene.add(m);
  }
}

// ── Solids: everything built of boxes, prisms and roofs, in one mesh ──
// Each triangle carries its colour, and the row (tiles) above which its
// thing is drawn over the buddy — `ZN`, set before a thing is built.
const sol = { pos: [], col: [], idc: [] };
let ZN = 0;
const tri3 = (a, b, c, col) => { sol.pos.push(...a, ...b, ...c); for (let k = 0; k < 3; k++) { sol.col.push(col.r, col.g, col.b); sol.idc.push(ZN / 256, 1, 0); } };
const quad = (a, b, c, d, col) => { tri3(a, b, c, col); tri3(a, c, d, col); };
/** A box by its west / bottom / north corner and size. */
function box(x, y, z, w, h, d, col) {
  const x1 = x + w, y1 = y + h, z1 = z + d;
  quad([x, y1, z], [x, y1, z1], [x1, y1, z1], [x1, y1, z], col);
  quad([x, y1, z1], [x, y, z1], [x1, y, z1], [x1, y1, z1], col);
  quad([x1, y1, z], [x1, y, z], [x, y, z], [x, y1, z], col);
  quad([x1, y1, z1], [x1, y, z1], [x1, y, z], [x1, y1, z], col);
  quad([x, y1, z], [x, y, z], [x, y, z1], [x, y1, z1], col);
}
/** A frustum: a w×d rectangle at y, w2×d2 at y + h, about (cx, cz). */
function frustum(cx, y, cz, w, d, w2, d2, h, col) {
  const a = [[cx - w / 2, y, cz - d / 2], [cx + w / 2, y, cz - d / 2], [cx + w / 2, y, cz + d / 2], [cx - w / 2, y, cz + d / 2]];
  const b = [[cx - w2 / 2, y + h, cz - d2 / 2], [cx + w2 / 2, y + h, cz - d2 / 2], [cx + w2 / 2, y + h, cz + d2 / 2], [cx - w2 / 2, y + h, cz + d2 / 2]];
  quad(a[3], a[2], b[2], b[3], col); quad(a[1], a[0], b[0], b[1], col); quad(a[2], a[1], b[1], b[2], col); quad(a[0], a[3], b[3], b[0], col);
  quad(b[3], b[2], b[1], b[0], col);
}
/** An upright prism of `n` sides (a column, a tower's storey). */
function prism(cx, y, cz, r, h, col, n = 8, r2 = r) {
  const pt = (k, rr, yy) => { const a = (k / n) * Math.PI * 2 + Math.PI / n; return [cx + Math.sin(a) * rr, yy, cz + Math.cos(a) * rr]; };
  for (let k = 0; k < n; k++) {
    quad(pt(k, r2, y + h), pt(k, r, y), pt(k + 1, r, y), pt(k + 1, r2, y + h), col);
    tri3([cx, y + h, cz], pt(k, r2, y + h), pt(k + 1, r2, y + h), col);
  }
}
/** A tiled roof the Huế way — a flared skirt, a steep crown, a ridge — in
 *  courses light and dark by turns. (cx, y, cz) is the middle of its eaves. */
function roof(cx, y, cz, w, d, h, tile, { gable = false, ridge = null } = {}) {
  const dark = tile.clone().lerp(C('#4a2410'), 0.22), rc = ridge ?? tile.clone().lerp(C('#3a2418'), 0.45);
  box(cx - w / 2 + 0.05, y - 0.08, cz - d / 2 + 0.05, w - 0.1, 0.08, d - 0.1, tile.clone().lerp(C('#2a1810'), 0.55));
  const rl = gable ? w * 0.72 : Math.max(w * 0.74 - d * 0.6, w * 0.14);
  const prof = [[w, d, 0], [w * 0.9, d * 0.84, h * 0.1], [w * 0.8, d * 0.7, h * 0.24], [w * 0.74, d * 0.6, h * 0.36]];
  for (let k = 1; k <= 5; k++) { const t = k / 5; prof.push([w * 0.74 + (rl - w * 0.74) * t, d * 0.6 + (0.08 - d * 0.6) * t, h * (0.36 + 0.64 * t)]); }
  for (let k = 0; k < prof.length - 1; k++) {
    const [w1, d1, y1] = prof[k], [w2, d2, y2] = prof[k + 1];
    frustum(cx, y + y1, cz, w1, d1, w2, d2, y2 - y1, k % 2 ? dark : tile);
  }
  box(cx - rl / 2 - 0.08, y + h - 0.04, cz - 0.06, rl + 0.16, 0.12, 0.12, rc);
}
const LACQUER = C('#b03a2a'), STONE_C = C('#c9c1b0'), BRICK = C('#a08a78'), GLASS = C('#4f7896'), DOOR = C('#5a3b2a'), WHITE = C('#f6f1e6');

/** Where a thing with its south edge at map (x…x+w, z) stands in the world. */
const stand = (b, d) => { const e = heightAt(b.x + b.w / 2, b.z - 0.05); return { e, z1: b.z + K * e, z0: b.z + K * e - d }; };
/** How deep a building is, and how tall, to fill the picture its 2D art did:
 *  under this camera depth and height both run up the screen. */
// Kept shallow — a deep building is all roof from up here — so the rest of its picture is front.
const size = (b) => { const d = Math.min(Math.max(b.solid, 1.2), 1.7, b.h * 0.5); return { d, tall: Math.max(1.1, b.h - d) }; };

/** A walled hall — a house, a school, a hotel — windows in rows, a tiled roof. */
function hallB(b, { wings = false } = {}) {
  const { d, tall } = size(b), { e, z0, z1 } = stand(b, d), x = b.x + 0.15, w = b.w - 0.3, wall = rgb(b.wall), tile = rgb(b.roof);
  const rh = Math.min(1.1, Math.max(0.6, tall * 0.4)), wh = tall - rh, seed = hash(b.x * 13, b.z * 7);
  box(x - 0.08, e, z0 - 0.08, w + 0.16, 0.12, d + 0.2, STONE_C);
  box(x, e + 0.12, z0, w, wh, d, wall);
  roof(x + w / 2, e + 0.12 + wh, (z0 + z1) / 2, w + 0.36, d + 0.36, rh, tile, { gable: seed < 0.4 && !wings });
  if (wings) for (const wx of [x, x + w - w * 0.2]) {
    box(wx, e + 0.12, z1, w * 0.2, wh, 0.45, wall);
    roof(wx + w * 0.1, e + 0.12 + wh, z1 - 0.1, w * 0.2 + 0.3, 1.5, rh * 0.75, tile);
  }
  const floors = wh > 1.8 ? 2 : 1, n = Math.max(2, Math.round(w / 0.85)), fh = wh / floors, mid = (n - 1) / 2;
  if (floors === 2) box(x - 0.03, e + 0.12 + fh - 0.04, z1, w + 0.06, 0.07, 0.06, WHITE);
  for (let f = 0; f < floors; f++) for (let k = 0; k < n; k++) {
    const wx = x + ((k + 0.5) / n) * w, out = wings && (k < n * 0.2 || k >= n * 0.8) ? 0.45 : 0;
    if (f === 0 && Math.abs(k - mid) < 0.6) { box(wx - 0.2, e + 0.12, z1 + out, 0.4, Math.min(0.8, fh * 0.75), 0.04, DOOR); continue; }
    box(wx - 0.13, e + 0.12 + f * fh + fh * 0.3, z1 + out, 0.26, fh * 0.42, 0.03, GLASS);
    box(wx - 0.17, e + 0.12 + f * fh + fh * 0.3 - 0.04, z1 + out, 0.34, 0.04, 0.05, WHITE);
  }
}
/** Huế's two old schools on Lê Lợi, French-built: two floors of bays between pilasters, a pedimented middle
 *  bay over the door, a red tiled roof. Quốc Học is red with arched windows; Hai Bà Trưng rose, over an
 *  open arcade, its shutters green. */
// Their colours run past white: a front faces the viewer with its back to the sun, lit by the sky alone,
// and painted its true colour it bakes to mud.
const lit = (hex, k) => C(hex).multiplyScalar(k);
const SCHOOLS = {
  quocHoc: { wall: lit('#e8503c', 1.9), trim: lit('#fff2d8', 1.5), shutter: lit('#8a4128', 1.5), arcade: false },
  haiBaTrung: { wall: lit('#f4a094', 1.8), trim: lit('#fff6e6', 1.5), shutter: lit('#4f8a68', 1.6), arcade: true },
};
const TILE_RED = C('#d9482c'), HOLE = C('#3d2222');
function schoolB(b) {
  const { wall, trim, shutter, arcade } = SCHOOLS[b.kind];
  const { d, tall } = size(b), { e, z0, z1 } = stand(b, d), x = b.x + 0.2, w = b.w - 0.4, cx = x + w / 2;
  const rh = Math.min(1, tall * 0.32), wh = tall - rh - 0.15, fh = wh / 2, y0 = e + 0.15;
  box(x - 0.1, e, z0 - 0.1, w + 0.2, 0.15, d + 0.35, STONE_C);
  box(x, y0, z0, w, wh, d, wall);
  roof(cx, y0 + wh, (z0 + z1) / 2, w + 0.4, d + 0.4, rh, TILE_RED);
  box(x - 0.04, y0 + wh - 0.09, z1, w + 0.08, 0.09, 0.07, trim);
  box(x - 0.03, y0 + fh - 0.04, z1, w + 0.06, 0.07, 0.06, trim);
  // One bay: shutters above; below, an arch — open to the arcade, or a window in its surround.
  const bay = (bx, zf) => {
    box(bx - 0.15, y0 + fh + fh * 0.2, zf, 0.3, fh * 0.55, 0.03, shutter);
    box(bx - 0.19, y0 + fh + fh * 0.2 - 0.04, zf, 0.38, 0.04, 0.05, trim);
    const aw = arcade ? 0.52 : 0.34, ah = fh * (arcade ? 0.6 : 0.5), ay = y0 + (arcade ? 0 : fh * 0.16);
    if (!arcade) { box(bx - aw / 2 - 0.04, ay - 0.03, zf, aw + 0.08, ah + 0.03, 0.02, trim); box(bx - aw * 0.36 - 0.04, ay + ah, zf, aw * 0.72 + 0.08, aw * 0.3, 0.02, trim); }
    box(bx - aw / 2, ay, zf, aw, ah, 0.04, HOLE);
    box(bx - aw * 0.36, ay + ah, zf, aw * 0.72, aw * 0.22, 0.04, HOLE);
  };
  const bw = Math.min(2.4, w * 0.22), side = (w - bw) / 2, n = Math.max(3, Math.round(side / 0.82));
  for (const sx of [x, cx + bw / 2]) for (let k = 0; k <= n; k++) {
    const px = sx + (k / n) * side;
    if (k > 0 && k < n) box(px - 0.035, y0, z1, 0.07, wh - 0.09, 0.035, trim);
    if (k < n) bay(px + side / n / 2, z1);
  }
  // The middle bay, stepped out, its pediment above the eaves.
  const bx = cx - bw / 2, zf = z1 + 0.4, py = y0 + wh + 0.12, ph = bw * 0.34, zb = z1 - 0.5;
  box(bx, y0, z1, bw, wh + 0.12, 0.4, wall);
  for (const px of [bx, bx + bw - 0.1]) box(px, y0, zf, 0.1, wh + 0.12, 0.03, trim);
  box(bx - 0.06, py - 0.09, zb, bw + 0.12, 0.09, zf - zb + 0.07, trim);
  box(bx - 0.02, y0 + fh - 0.04, zf, bw + 0.04, 0.07, 0.05, trim);
  tri3([bx, py, zf], [bx + bw, py, zf], [cx, py + ph, zf], wall);
  box(cx - 0.16, py + ph * 0.22, zf, 0.32, 0.26, 0.02, trim); box(cx - 0.09, py + ph * 0.22 + 0.06, zf, 0.18, 0.14, 0.03, HOLE);
  const A = [bx - 0.1, py - 0.03, zf + 0.08], B = [bx + bw + 0.1, py - 0.03, zf + 0.08], P = [cx, py + ph + 0.06, zf + 0.08];
  const back = ([px, y]) => [px, y, zb];
  quad(back(A), A, P, back(P), TILE_RED); quad(back(P), P, B, back(B), TILE_RED.clone().lerp(C('#4a2410'), 0.22));
  for (const k of [-1, 0, 1]) { box(cx + k * bw * 0.27 - 0.13, y0 + fh + fh * 0.2, zf, 0.26, fh * 0.55, 0.03, shutter); box(cx + k * bw * 0.27 - 0.16, y0 + fh + fh * 0.2 - 0.04, zf, 0.32, 0.04, 0.05, trim); }
  box(cx - 0.34, y0, zf, 0.68, fh * 0.8, 0.02, trim); box(cx - 0.27, y0, zf, 0.54, fh * 0.72, 0.04, DOOR);
  for (let k = 0; k < 3; k++) box(cx - 0.6, e, zf + 0.05 + k * 0.1, 1.2, 0.15 - k * 0.05, 0.1, STONE_C);
}
/** A school's front on the street: a low wall under a white coping, posts along it, and in the middle the
 *  gate — two piers, the name board across them, a small tiled roof. The way through is two tiles wide. */
function schoolGateB(b) {
  const { wall, trim } = SCHOOLS[b.x + b.w / 2 < 34 ? 'haiBaTrung' : 'quocHoc'];
  const { e, z1 } = stand(b, 0.4), cx = b.x + b.w / 2, zw = z1 - 0.32;
  for (const [xa, xb] of [[b.x + 0.12, cx - 1.75], [cx + 1.75, b.x + b.w - 0.12]]) {
    box(xa, e, zw, xb - xa, 0.5, 0.2, wall); box(xa - 0.02, e + 0.5, zw - 0.03, xb - xa + 0.04, 0.07, 0.26, trim);
    const n = Math.round((xb - xa) / 1.5);
    for (let k = 0; k <= n; k++) { const px = xa + (k / n) * (xb - xa - 0.26); box(px, e, zw - 0.04, 0.26, 0.72, 0.28, wall); box(px - 0.03, e + 0.72, zw - 0.07, 0.32, 0.07, 0.34, trim); }
  }
  for (const s of [-1, 1]) {
    box(cx + s * 1.4 - 0.36, e, zw - 0.16, 0.72, 1.75, 0.52, wall);
    box(cx + s * 1.4 - 0.3, e + 0.2, zw + 0.36, 0.6, 1.2, 0.02, trim); box(cx + s * 1.4 - 0.24, e + 0.26, zw + 0.36, 0.48, 1.08, 0.03, wall);
  }
  box(cx - 1.76, e + 1.45, zw - 0.16, 3.52, 0.5, 0.52, wall);
  box(cx - 0.85, e + 1.53, zw + 0.36, 1.7, 0.34, 0.03, C('#ffd75e'));
  box(cx - 1.82, e + 1.95, zw - 0.2, 3.64, 0.07, 0.6, trim);
  roof(cx, e + 2.1, zw + 0.1, 4, 1, 0.5, TILE_RED);
  box(cx - 0.8, e + 2.3, zw - 0.1, 1.6, 0.45, 0.4, wall);
  roof(cx, e + 2.75, zw + 0.1, 2.2, 0.8, 0.42, TILE_RED);
}
/** An open timber hall: plinth and steps, red columns, tiled roofs, `tiers` high. */
function pavilionB(b, { tiers = null, gable = false, body = null, panel = null, bell = false, crest = false } = {}) {
  const { d, tall } = size(b), { e, z0, z1 } = stand(b, d), tile = rgb(b.roof), x = b.x + 0.25, w = b.w - 0.5;
  const n = tiers ?? (tall > 3.2 ? 3 : tall > 2 ? 2 : 1);
  // Tall in the body and tight in the eaves, so its front shows under them.
  let y = e + (b.lift ?? 0), h = (tall - 0.22) / [0, 1.55, 2.16, 2.54][n], rh = h * 0.55, ins = 0;
  if (!b.lift) {
    box(x - 0.2, y, z0 - 0.1, w + 0.4, 0.22, d + 0.4, STONE_C);
    for (let k = 0; k < 3; k++) box(x + w / 2 - 0.55, y, z1 + 0.3 + k * 0.1, 1.1, 0.2 - k * 0.07, 0.1, STONE_C);
    y += 0.22;
  }
  for (let t = 0; t < n; t++) {
    const ww = w - ins * 2, dd = d - ins * 2, cols = Math.max(2, Math.round(ww / 0.9) + 1);
    for (let k = 0; k < cols; k++) prism(x + ins + 0.1 + (k / (cols - 1)) * (ww - 0.2), y, z0 + ins + dd - 0.1, 0.075, h, LACQUER, 6);
    if (bell && !t) {
      // Open on every side, the great bronze bell hung in the middle.
      const bx = x + w / 2, bz = z0 + d / 2;
      prism(bx, y + h * 0.18, bz, 0.34, h * 0.5, lit('#9a7a42', 1.5), 8, 0.24); prism(bx, y + h * 0.68, bz, 0.24, h * 0.12, lit('#9a7a42', 1.5), 8, 0.06);
      prism(bx, y + h * 0.12, bz, 0.37, h * 0.07, lit('#6e5630', 1.5), 8);
    } else {
      box(x + ins + 0.14, y, z0 + ins + 0.1, ww - 0.28, h, dd - 0.3, body ?? (t ? C('#c9482f') : C('#8f2f24')));
      for (let k = 0; k < cols - 1; k++) box(x + ins + 0.1 + ((k + 0.5) / (cols - 1)) * (ww - 0.2) - 0.14, y + h * 0.25, z0 + ins + dd - 0.2, 0.28, h * 0.5, 0.03, panel ?? (t ? C('#e8d9a8') : C('#5a2a20')));
    }
    box(x + ins + 0.1, y + h - 0.16, z0 + ins + dd - 0.16, ww - 0.2, 0.16, 0.06, C('#2f7a6a'));
    roof(x + w / 2, y + h, z0 + ins + dd / 2, ww + 0.55, dd + 0.55, rh, tile, { gable: gable && t === n - 1 });
    if (crest && t === n - 1) {
      // Gilt at the ridge: a flame-jewel in the middle, a finial at each end.
      const cx = x + w / 2, cz = z0 + ins + dd / 2, ry = y + h + rh + 0.06;
      box(cx - 0.1, ry, cz - 0.08, 0.2, 0.26, 0.16, C('#e0452c')); box(cx - 0.16, ry, cz - 0.1, 0.32, 0.08, 0.2, C('#f2c040'));
      for (const sx of [-1, 1]) box(cx + sx * ww * 0.2 - 0.07, ry, cz - 0.07, 0.14, 0.2, 0.14, C('#f2c040'));
    }
    y += h + rh * 0.36; h *= 0.62; rh = h * 0.55; ins += Math.min(ww, dd) * 0.17;
  }
}
// ── What every gate is made of ──
const TRIM = lit('#f4ecd8', 1.5), PAVED = C('#cfc6b4'), GILT = lit('#e6b43c', 1.5);
/** A block of a gate's base, from its north face z0 to its front zf: a plinth, the wall with its courses,
 *  a coping, a parapet along the front. */
function stoneBlock(bx, bw, z0, zf, e, bh, stone) {
  const course = stone.clone().multiplyScalar(0.72);
  box(bx, e, z0, bw, bh, zf - z0, stone);
  box(bx - 0.03, e, zf, bw + 0.06, 0.14, 0.04, course);
  for (let k = 1; k < 5; k++) box(bx, e + 0.14 + k * (bh - 0.14) / 5, zf, bw, 0.025, 0.012, course);
  box(bx - 0.05, e + bh, z0 - 0.05, bw + 0.1, 0.08, zf - z0 + 0.1, PAVED);
  box(bx, e + bh + 0.08, zf - 0.08, bw, 0.16, 0.08, TRIM);
  for (let px = bx + 0.04; px < bx + bw; px += 0.52) box(px, e + bh + 0.08, zf - 0.1, 0.1, 0.24, 0.1, TRIM);
}
/** A passage in a front at zf: a pale surround, the dark way through, rounded at the crown. */
function passage(ax, e, zf, aw, ah) {
  for (const [g, col, out] of [[0.09, TRIM, 0.03], [0, HOLE, 0.05]]) {
    box(ax - aw / 2 - g, e, zf, aw + g * 2, ah, out, col);
    for (let k = 0; k < 6; k++) { const r = aw / 2 + g, hw = r * Math.cos(Math.asin((k + 0.5) / 6)); box(ax - hw, e + ah + (k / 6) * r, zf, hw * 2, r / 6 + 0.005, out, col); }
  }
}
/** A storey of a gate's pavilion: red columns across the front, the wall and its gilt panels behind them. */
function storey(sx, y, zf, sw, sd, h) {
  const n = Math.max(2, Math.round(sw / 0.62) + 1);
  box(sx + 0.08, y, zf - sd, sw - 0.16, h, sd - 0.14, lit('#9c3226', 1.5));
  for (let k = 0; k < n; k++) prism(sx + 0.07 + (k / (n - 1)) * (sw - 0.14), y, zf - 0.07, 0.06, h, lit('#c8402c', 1.5), 6);
  for (let k = 0; k < n - 1; k++) box(sx + 0.07 + ((k + 0.5) / (n - 1)) * (sw - 0.14) - 0.12, y + h * 0.28, zf - 0.13, 0.24, h * 0.44, 0.02, GILT);
  box(sx + 0.04, y + h - 0.12, zf - 0.1, sw - 0.08, 0.12, 0.05, C('#2f7a6a'));
}
/** A gate: a base of pale brick with its rounded passages and a name board over the middle one, a watch
 *  pavilion on top — two storeys where there is the height for it. A gate in a side wall is passed through
 *  east to west, so its front is blank. */
function gateB(b) {
  const { d, tall } = size(b), { e, z0, z1 } = stand(b, d), x = b.x, w = b.w, cx = x + w / 2;
  const bh = Math.min(1.7, Math.max(0.9, tall * 0.48)), y0 = e + bh + 0.08, avail = tall - bh;
  stoneBlock(x, w, z0, z1, e, bh, rgb(b.wall).lerp(C('#ecd6ae'), 0.7).multiplyScalar(2.3));
  const arches = w >= 9 ? 5 : w >= 6 ? 3 : 1;
  for (let k = 0; k < arches; k++) {
    const big = k === (arches - 1) / 2, aw = Math.min(1.3, (w / arches) * 0.6) * (big ? 1 : 0.72), ah = Math.max(0.25, (big ? bh - 0.55 : bh - 0.75) - aw / 2);
    passage(x + ((k + 0.5) / arches) * w, e, z1, aw, ah);
    if (big && bh - ah - aw / 2 > 0.4) box(cx - aw * 0.32, e + ah + aw / 2 + 0.14, z1, aw * 0.64, 0.15, 0.05, GILT);
  }
  // A low gate's pavilion is shallow and tight in the eaves, or its roof is all there is to see of it.
  const low = avail < 1.2, tile = rgb(b.roof), pw = Math.min(w - 0.7, Math.max(w * 0.74, 2)), pd = Math.max(0.6, d - (low ? 0.55 : 0.4)), zf = z1 - 0.2, two = avail > 1.9;
  const h1 = Math.min(0.95, avail * (two ? 0.34 : low ? 0.72 : 0.55)), r1 = Math.min(0.55, avail * (two ? 0.2 : low ? 0.4 : 0.36)), over = low ? 0.3 : 0.5;
  storey(cx - pw / 2, y0, zf, pw, pd, h1);
  roof(cx, y0 + h1, zf - pd / 2, pw + over, pd + over, r1, tile);
  let ry = y0 + h1 + r1, rz = zf - pd / 2, rw = pw;
  if (two) {
    const h2 = Math.min(0.6, avail * 0.2), r2 = Math.min(0.55, avail * 0.2), y2 = y0 + h1 + r1 * 0.38;
    rw = pw * 0.62;
    storey(cx - rw / 2, y2, zf - 0.15, rw, Math.max(0.5, pd - 0.3), h2);
    roof(cx, y2 + h2, rz, rw + 0.45, pd + 0.15, r2, tile);
    ry = y2 + h2 + r2;
  }
  box(cx - 0.09, ry + 0.06, rz - 0.07, 0.18, 0.24, 0.14, C('#e0452c')); box(cx - 0.15, ry + 0.06, rz - 0.09, 0.3, 0.08, 0.18, C('#f2c040'));
}
/** A gate in the Citadel's west or east wall, passed through east to west: its passage is in the faces this
 *  camera never sees, so it shows as a blank block of brick across the road, the watch pavilion on it. */
function sideGateB(b) {
  // The ground is the road's, not the wall the tower stands astride.
  const e = heightAt(b.x + 0.2, b.z - 2), x = b.x + 0.4, w = b.w - 0.8, cx = b.x + b.w / 2, z1 = b.z - 0.6 + K * e, z0 = z1 - 2.7, bh = 1.3, y0 = e + bh + 0.08;
  stoneBlock(x, w, z0, z1, e, bh, rgb(b.wall).lerp(C('#ecd6ae'), 0.7).multiplyScalar(2.3));
  box(cx - 0.4, e + bh - 0.5, z1, 0.8, 0.16, 0.05, GILT);
  storey(cx - 0.85, y0, z1 - 0.3, 1.7, 2.1, 0.7);
  roof(cx, y0 + 0.7, z1 - 1.35, 2.15, 2.5, 0.55, rgb(b.roof));
  box(cx - 0.08, y0 + 1.3, z1 - 1.42, 0.16, 0.22, 0.14, C('#f2c040'));
}
/** Ngọ Môn, the Imperial City's south gate: a stone base in a U, its arms reaching out toward whoever
 *  comes — three passages through the middle (the emperor's the tallest; the other two open in the arms'
 *  inner faces, which this camera never sees) — and Lầu Ngũ Phụng on top: a two-storey hall roofed in
 *  imperial yellow over the middle, green-glazed galleries and pavilions out along the arms. */
function ngoMonB(b) {
  const { e, z1: zs } = stand(b, 1), x = b.x, w = b.w, cx = x + w / 2, arm = 2.7, bh = 1.55;
  const zm = zs - 0.95, zn = zs - 2.6, y0 = e + bh + 0.08;
  const stone = lit('#ecd6ae', 2.4), floor = PAVED, gold = GILT;
  const yellow = C('#f0bc3c'), green = C('#52a47e');
  // The forecourt between the arms, paved.
  box(x + arm, e, zm, w - arm * 2, 0.02, 0.95, floor);
  const block = (bx, bw, z0, zf) => stoneBlock(bx, bw, z0, zf, e, bh, stone);
  block(x + arm, w - arm * 2, zn, zm);
  for (const bx of [x, x + w - arm]) block(bx, arm, zn, zs);
  const arch = (ax, zf, aw, ah) => passage(ax, e, zf, aw, ah);
  arch(cx, zm, 1.3, 0.62); box(cx - 0.4, e + 1.3, zm, 0.8, 0.16, 0.05, gold);
  for (const s of [-1, 1]) arch(cx + s * 2.05, zm, 0.8, 0.5);
  // The galleries that join the middle hall to the arms.
  for (const s of [-1, 1]) {
    const gx = s < 0 ? x + 2.35 : cx + 2.75, gw = cx - 2.75 - (x + 2.35);
    storey(gx, y0, zm - 0.4, gw, 0.8, 0.8);
    roof(gx + gw / 2, y0 + 0.8, zm - 0.8, gw + 0.5, 1.1, 0.36, green, { gable: true });
  }
  // The arms: a long pavilion under one green roof, a second roof raised over its south end.
  for (const ax of [x + 0.3, x + w - arm + 0.3]) {
    const aw = arm - 0.6, zf = zs - 0.3, ad = zf - (zn + 0.45), mx = ax + aw / 2;
    storey(ax, y0, zf, aw, ad, 0.9);
    roof(mx, y0 + 0.9, zf - ad / 2, aw + 0.4, ad + 0.4, 0.45, green);
    storey(mx - 0.65, y0 + 1.06, zf - 0.3, 1.3, 0.9, 0.55);
    roof(mx, y0 + 1.61, zf - 0.75, 1.7, 1.3, 0.45, green);
    box(mx - 0.07, y0 + 2.08, zf - 0.82, 0.14, 0.2, 0.14, gold);
  }
  // The middle hall, two storeys under yellow tile, gilt along its ridge.
  const hw = 5.4, zf = zm - 0.22;
  storey(cx - hw / 2, y0, zf, hw, 1.1, 1.0);
  roof(cx, y0 + 1.0, zf - 0.55, hw + 0.5, 1.5, 0.5, yellow);
  storey(cx - 1.8, y0 + 1.18, zf - 0.2, 3.6, 0.7, 0.62);
  roof(cx, y0 + 1.8, zf - 0.55, 4.2, 1.25, 0.55, yellow);
  const ry = y0 + 1.8 + 0.61;
  box(cx - 0.1, ry, zf - 0.65, 0.2, 0.28, 0.16, C('#e0452c')); box(cx - 0.17, ry, zf - 0.67, 0.34, 0.08, 0.2, C('#f2c040'));
  for (const s of [-1, 1]) box(cx + s * 1.1 - 0.07, ry, zf - 0.64, 0.14, 0.2, 0.14, C('#f2c040'));
}
/** Phước Duyên, Thiên Mụ's tower: seven eight-sided storeys of rose brick, each a little narrower, a flared
 *  grey-tiled eave over every one and a lit niche in its south face; a balustraded stone terrace under it
 *  and a gilt finial on top. */
function towerB(b) {
  const { e, z1 } = stand(b, 1), cx = b.x + b.w / 2, cz = z1 - Math.min(1.35, b.w / 2), n = 7, sh = (b.h - 2.1) / n;
  const brick = lit('#f2a590', 1.7), trim = lit('#fff4e4', 1.5), tile = C('#7c7a8a'), tileDark = C('#55535f'), gold = C('#f6c544');
  let r = Math.min(1.05, b.w * 0.45), y = e;
  prism(cx, y, cz, r + 0.62, 0.3, STONE_C);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + Math.PI / 8; box(cx + Math.sin(a) * (r + 0.55) - 0.07, y + 0.3, cz + Math.cos(a) * (r + 0.55) - 0.07, 0.14, 0.26, 0.14, WHITE); }
  for (let k = 0; k < 3; k++) box(cx - 0.45, e, cz + (r + 0.62) * 0.92 + k * 0.1, 0.9, 0.3 - k * 0.1, 0.1, STONE_C);
  y += 0.3;
  for (let k = 0; k < n; k++) {
    const wh = sh * 0.76, face = cz + r * Math.cos(Math.PI / 8);
    prism(cx, y, cz, r, wh, brick);
    prism(cx, y + wh - 0.07, cz, r + 0.03, 0.07, trim);
    box(cx - 0.15, y + wh * 0.16, face, 0.3, wh * 0.52, 0.03, trim); box(cx - 0.11, y + wh * 0.16, face, 0.22, wh * 0.46, 0.04, HOLE);
    box(cx - 0.05, y + wh * 0.2, face, 0.1, wh * 0.22, 0.05, gold);
    prism(cx, y + wh, cz, r + 0.24, 0.05, tileDark);
    prism(cx, y + wh + 0.05, cz, r + 0.22, sh * 0.24 - 0.05, tile, 8, r * 0.9);
    y += sh; r *= 0.92;
  }
  prism(cx, y, cz, r * 0.45, 0.14, gold); prism(cx, y + 0.14, cz, r * 0.3, 0.3, gold, 8, r * 0.34); prism(cx, y + 0.44, cz, r * 0.34, 0.2, gold, 8, 0.1);
  prism(cx, y + 0.64, cz, 0.07, 0.5, gold, 6, 0.02);
}
// ── The tombs ──
// Minh Mạng's in lacquer red and imperial yellow, Tự Đức's in weathered brick under dark tile, Khải Định's
// all dark concrete — each read off the art's own colours.
const SLATE = C('#5d5c66'), CONC = lit('#a9a8a2', 1.8), CONC_PALE = lit('#d6d4cc', 1.7), OLD = lit('#dccfb4', 1.9), BRICK_OLD = lit('#d0a888', 1.9);
// Khải Định's hill is the dark one, whatever colour a thing's art happens to average to.
const isDark = (b) => b.x > 25 && b.x < 44;
// A wall's top is in the sun, where a colour run past white (`lit`) burns out.
const COPING = C('#d6ccb8');
/** A trụ biểu, the tall pillar that marks a tomb's honour court: a base, a tapering shaft, a lotus and its
 *  bud on top. */
function obeliskB(b) {
  const { e, z1 } = stand(b, 0.5), cx = b.x + b.w / 2, cz = z1 - 0.45, c = isDark(b) ? CONC : OLD, pale = isDark(b) ? CONC_PALE : TRIM, h = Math.max(1.5, b.h - 1.0);
  box(cx - 0.34, e, cz - 0.3, 0.68, 0.14, 0.6, c); box(cx - 0.26, e + 0.14, cz - 0.23, 0.52, 0.2, 0.46, pale);
  frustum(cx, e + 0.34, cz, 0.38, 0.34, 0.24, 0.22, h, c);
  for (const t of [0.3, 0.62]) box(cx - 0.2, e + 0.34 + h * t, cz + 0.12, 0.4, 0.05, 0.05, pale);
  frustum(cx, e + 0.34 + h, cz, 0.22, 0.2, 0.42, 0.36, 0.1, pale);
  prism(cx, e + 0.44 + h, cz, 0.15, 0.3, pale, 8, 0.02);
}
/** A stele pavilion (bi đình). Minh Mạng's and Tự Đức's are square, heavy-walled, an arch in each face with
 *  the stele standing inside, under two roofs; Khải Định's is eight-sided, concrete columns round the stele. */
function biDinhB(b) {
  const { e, z1 } = stand(b, 1), cx = b.x + b.w / 2, tile = rgb(b.roof);
  if (b.kind === 'biDinhKhaiDinh') {
    const cz = z1 - 1.15, r = 1.0;
    box(b.x, e, z1 - 2.0, b.w, 0.02, 2.0, C('#8a8a86'));                                // the terrace's own stone under it
    prism(cx, e, cz, r + 0.3, 0.2, CONC);
    for (let k = 0; k < 3; k++) box(cx - 0.45, e, cz + (r + 0.3) * 0.92 + k * 0.09, 0.9, 0.2 - k * 0.07, 0.09, CONC_PALE);
    box(cx - 0.22, e + 0.2, cz + r * 0.5, 0.44, 0.75, 0.1, CONC_PALE);                  // the stele
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + Math.PI / 8; prism(cx + Math.sin(a) * r * 0.92, e + 0.2, cz + Math.cos(a) * r * 0.92, 0.1, 0.95, CONC, 6); }
    prism(cx, e + 0.2, cz, r * 0.5, 0.95, HOLE);
    prism(cx, e + 1.15, cz, r + 0.05, 0.1, CONC);
    prism(cx, e + 1.25, cz, r + 0.25, 0.3, SLATE, 8, r * 0.62);
    prism(cx, e + 1.55, cz, r * 0.6, 0.32, CONC_PALE);
    prism(cx, e + 1.87, cz, r * 0.8, 0.4, SLATE, 8, 0.08);
    prism(cx, e + 2.27, cz, 0.1, 0.3, CONC_PALE, 6, 0.02);
    return;
  }
  const hw = Math.min(b.w / 2 - 0.3, 1.25), hd = 0.62, cz = z1 - 0.95, wall = isDark(b) ? CONC : b.kind === 'biDinhMinhMang' ? lit('#e8b078', 1.9) : BRICK_OLD, zf = cz + hd;
  box(cx - hw - 0.3, e, cz - hd - 0.2, hw * 2 + 0.6, 0.2, hd * 2 + 0.5, PAVED);
  for (let k = 0; k < 3; k++) box(cx - 0.5, e, zf + 0.3 + k * 0.09, 1, 0.2 - k * 0.07, 0.09, PAVED);
  box(cx - hw, e + 0.2, cz - hd, hw * 2, 1.0, hd * 2, wall);
  passage(cx, e + 0.2, zf, 0.8, 0.42);
  box(cx - 0.2, e + 0.2, zf + 0.05, 0.4, 0.62, 0.03, TRIM); box(cx - 0.26, e + 0.2, zf + 0.05, 0.52, 0.1, 0.05, PAVED);   // the stele in its arch
  for (const s of [-1, 1]) box(cx + s * (hw - 0.09) - 0.09, e + 0.2, zf, 0.18, 1.0, 0.05, TRIM);
  box(cx - hw - 0.04, e + 1.12, zf - 0.02, hw * 2 + 0.08, 0.08, 0.08, TRIM);
  roof(cx, e + 1.2, cz, hw * 2 + 0.6, hd * 2 + 0.55, 0.42, tile);
  box(cx - hw * 0.55, e + 1.36, cz - hd * 0.5, hw * 1.1, 0.42, hd * 1.1, lit('#9c3226', 1.5));
  for (let k = -1; k <= 1; k++) box(cx + k * hw * 0.34 - 0.1, e + 1.45, cz + hd * 0.6, 0.2, 0.2, 0.03, GILT);
  roof(cx, e + 1.78, cz, hw * 1.1 + 0.55, hd * 1.1 + 0.5, 0.45, tile);
  prism(cx, e + 2.25, cz, 0.09, 0.26, C('#f2c040'), 6, 0.02);
}
/** A tomb's temple — Sùng Ân, Hòa Khiêm — the Huế way: two halls one behind the other under two roofs that
 *  meet in a gutter, on a stone terrace, the front all red columns and gilt panels. */
function templeB(b) {
  const { e, z1 } = stand(b, 1), x = b.x + 0.3, w = b.w - 0.6, cx = b.x + b.w / 2, tile = rgb(b.roof), zf = z1 - 0.4, y = e + 0.22;
  box(x - 0.2, e, zf - 1.6, w + 0.4, 0.22, 1.9, PAVED);
  for (let k = 0; k < 3; k++) box(cx - 0.55, e, zf + 0.3 + k * 0.09, 1.1, 0.2 - k * 0.07, 0.09, PAVED);
  for (let px = x - 0.16; px < x + w + 0.2; px += 0.5) if (Math.abs(px + 0.05 - cx) > 0.6) box(px, y, zf + 0.2, 0.1, 0.2, 0.08, TRIM);
  storey(x, y + 0.2, zf - 0.75, w, 0.75, 0.95);
  roof(cx, y + 1.15, zf - 1.15, w + 0.45, 1.0, 0.5, tile, { gable: true });
  storey(x, y, zf, w, 0.75, 0.8);
  roof(cx, y + 0.8, zf - 0.38, w + 0.5, 1.1, 0.45, tile, { gable: true });
  box(cx - 0.4, y + 0.82, zf + 0.12, 0.8, 0.2, 0.04, lit('#3a5a9a', 1.5)); box(cx - 0.3, y + 0.87, zf + 0.13, 0.6, 0.1, 0.04, GILT);   // its name board
}
/** Minh Lâu, the pavilion of light: square, two storeys and two roofs on a stepped terrace. */
function minhLauB(b) {
  const { e, z1 } = stand(b, 1), cx = b.x + b.w / 2, tile = rgb(b.roof), zf = z1 - 0.5;
  box(cx - 1.75, e, zf - 1.3, 3.5, 0.16, 1.75, PAVED); box(cx - 1.5, e + 0.16, zf - 1.2, 3.0, 0.16, 1.5, PAVED);
  for (let k = 0; k < 4; k++) box(cx - 0.5, e, zf + 0.3 + k * 0.08, 1, 0.32 - k * 0.08, 0.08, TRIM);
  storey(cx - 1.25, e + 0.32, zf, 2.5, 1.0, 0.75);
  roof(cx, e + 1.07, zf - 0.5, 3.0, 1.5, 0.42, tile);
  storey(cx - 0.8, e + 1.23, zf - 0.2, 1.6, 0.6, 0.5);
  roof(cx, e + 1.73, zf - 0.5, 2.1, 1.1, 0.5, tile);
  prism(cx, e + 2.25, zf - 0.5, 0.1, 0.3, C('#f2c040'), 6, 0.02);
}
/** Xung Khiêm Tạ, where Tự Đức sat over the lake to write: an open pavilion out on piles over the water,
 *  a low rail round its deck, dark tile over red columns. */
function xungKhiemB(b) {
  const cx = b.x + b.w / 2, e = heightAt(cx, b.z - 2.2), zb = b.z + K * e, x = b.x + 0.25, w = b.w - 0.5, wood = lit('#b07848', 1.6), z0 = zb - 1.45, z1 = zb - 0.35;
  for (const px of [x + 0.1, cx, x + w - 0.1]) for (const pz of [z0 + 0.5, z1 - 0.08]) prism(px, e - 0.7, pz, 0.07, 0.7, C('#6a4a32'), 6);
  box(x, e, z0, w, 0.12, z1 - z0, wood);
  box(x, e + 0.12, z1 - 0.05, w, 0.05, 0.05, wood); box(x, e + 0.3, z1 - 0.05, w, 0.04, 0.05, wood);
  for (let px = x; px <= x + w; px += w / 6) box(px - 0.025, e + 0.12, z1 - 0.05, 0.05, 0.2, 0.05, wood);
  for (let k = 0; k < 4; k++) for (const pz of [z0 + 0.25, z1 - 0.22]) prism(x + 0.15 + (k / 3) * (w - 0.3), e + 0.12, pz, 0.06, 0.85, lit('#c8402c', 1.5), 6);
  box(x + 0.1, e + 0.85, z1 - 0.28, w - 0.2, 0.12, 0.05, C('#2f7a6a'));
  roof(cx, e + 0.97, (z0 + z1) / 2 - 0.1, w + 0.4, z1 - z0 + 0.1, 0.5, rgb(b.roof), { gable: true });
}
/** Tự Đức's grave: a plain stone house of a tomb on its plinth inside a brick wall, the way in through a
 *  small gate with a bronze door. */
function graveB(b) {
  const { e, z1: zs } = stand(b, 1), x = b.x + 0.35, w = b.w - 0.7, cx = b.x + b.w / 2, z1 = zs - 0.15, z0 = z1 - 1.85, h = 0.6, t = 0.16;
  const wall = (bx, bz, bw, bd) => { box(bx, e, bz, bw, h, bd, BRICK_OLD); box(bx - 0.03, e + h, bz - 0.03, bw + 0.06, 0.07, bd + 0.06, COPING); };
  wall(x, z0, w, t); wall(x, z0, t, z1 - z0); wall(x + w - t, z0, t, z1 - z0);
  wall(x, z1 - t, w / 2 - 0.5, t); wall(cx + 0.5, z1 - t, w / 2 - 0.5, t);
  for (const s of [-1, 1]) { box(cx + s * 0.5 - 0.11, e, z1 - t - 0.03, 0.22, 0.95, t + 0.06, BRICK_OLD); frustum(cx + s * 0.5, e + 0.95, z1 - t / 2, 0.3, 0.3, 0.06, 0.06, 0.16, TRIM); }
  box(cx - 0.39, e, z1 - t, 0.78, 0.7, 0.05, lit('#5c5a48', 1.5)); box(cx - 0.02, e, z1 - t, 0.04, 0.7, 0.06, GILT);
  box(x + t, e, z0 + t, w - t * 2, 0.03, z1 - z0 - t * 2, PAVED);
  const gz = (z0 + z1) / 2 - 0.1;
  box(cx - 1.0, e, gz - 0.5, 2.0, 0.14, 1.0, OLD); box(cx - 0.85, e + 0.14, gz - 0.4, 1.7, 0.12, 0.8, OLD);
  box(cx - 0.7, e + 0.26, gz - 0.3, 1.4, 0.34, 0.6, TRIM);
  frustum(cx, e + 0.6, gz, 1.5, 0.7, 1.3, 0.06, 0.28, OLD);
}
/** Đại Hồng Môn, Minh Mạng's great red gate: a wall of three arches, the middle one the emperor's and shut
 *  since his coffin passed, small yellow roofs stepped over it. */
function daiHongMonB(b) {
  const { e, z1 } = stand(b, 1), x = b.x, w = b.w, cx = x + w / 2, z0 = z1 - 0.9, zc = z1 - 0.45, wall = lit('#f2c478', 2.0), red = lit('#c8402c', 1.6), tile = rgb(b.roof);
  box(x, e, z0, w, 1.2, 0.9, wall); box(cx - 1.35, e, z0, 2.7, 1.7, 0.9, wall);
  box(x - 0.03, e, z1, w + 0.06, 0.12, 0.04, TRIM);
  for (const px of [x, cx - 1.35, cx + 1.17, x + w - 0.18]) box(px, e, z1, 0.18, px > x && px < x + w - 0.2 ? 1.7 : 1.2, 0.05, red);
  passage(cx, e, z1, 1.2, 0.62);
  for (const s of [-1, 1]) passage(cx + s * 2.1, e, z1, 0.75, 0.42);
  box(cx - 0.5, e + 1.3, z1, 1.0, 0.2, 0.05, red); box(cx - 0.4, e + 1.34, z1, 0.8, 0.12, 0.06, GILT);
  for (const s of [-1, 1]) roof(cx + s * 2.15, e + 1.2, zc, 1.9, 1.2, 0.36, tile);
  roof(cx, e + 1.7, zc, 3.1, 1.25, 0.4, tile);
  box(cx - 0.7, e + 1.86, zc - 0.3, 1.4, 0.32, 0.6, red);
  roof(cx, e + 2.18, zc, 1.9, 0.95, 0.36, tile);
  box(cx - 0.08, e + 2.56, zc - 0.07, 0.16, 0.22, 0.14, C('#f2c040'));
}
/** Cung Thiên Định, Khải Định's palace at the top of the climb: dark concrete, five arched bays between
 *  pilasters, a raised middle, slate roofs and a spire at every corner. */
function thienDinhB(b) {
  const { e, z1 } = stand(b, 1), x = b.x + 0.25, w = b.w - 0.5, cx = b.x + b.w / 2, zf = z1 - 0.45, y = e + 0.24;
  box(x - 0.15, e, zf - 1.5, w + 0.3, 0.24, 1.85, CONC);
  for (let k = 0; k < 3; k++) box(cx - 0.7, e, zf + 0.35 + k * 0.09, 1.4, 0.22 - k * 0.07, 0.09, CONC_PALE);
  box(x, y, zf - 1.4, w, 1.15, 1.4, CONC);
  for (let k = 0; k < 5; k++) passage(x + ((k + 0.5) / 5) * w, y, zf, 0.72, 0.42);
  box(cx - 0.13, y + 0.08, zf + 0.05, 0.26, 0.34, 0.02, GILT);                          // a glint of the gilded hall inside
  for (let k = 0; k <= 5; k++) box(x + (k / 5) * (w - 0.14), y, zf, 0.14, 1.15, 0.06, CONC_PALE);
  box(x - 0.06, y + 1.15, zf - 1.46, w + 0.12, 0.1, 1.54, CONC_PALE);
  roof(cx, y + 1.25, zf - 0.7, w + 0.3, 1.7, 0.36, SLATE);
  box(cx - 1.6, y + 1.38, zf - 1.15, 3.2, 0.62, 0.95, CONC);
  for (let k = -1; k <= 1; k++) { box(cx + k * 0.95 - 0.2, y + 1.5, zf - 0.2, 0.4, 0.38, 0.03, CONC_PALE); box(cx + k * 0.95 - 0.13, y + 1.52, zf - 0.2, 0.26, 0.3, 0.04, HOLE); }
  roof(cx, y + 2.0, zf - 0.68, 3.6, 1.35, 0.45, SLATE);
  for (const px of [x + 0.07, cx - 1.55, cx + 1.55, x + w - 0.07]) prism(px, y + 1.25, zf - 0.08, 0.09, 0.55, CONC_PALE, 6, 0.02);
  prism(cx, y + 2.48, zf - 0.68, 0.1, 0.34, CONC_PALE, 6, 0.02);
}
/** Bửu Thành, Minh Mạng's own tomb: a round brick wall about a wooded mound, a locked bronze door facing the
 *  bridge. (Its mound and pines are planted with the trees.) */
function buuThanhB() {
  const B = S.buuThanh, cy = B.cy + 0.1, e = heightAt(B.cx, cy + B.ry + 0.3), rx = B.rx - 0.1, rz = B.ry - 0.15, n = 56;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * Math.PI * 2, px = B.cx + Math.cos(a) * rx, pz = cy + Math.sin(a) * rz + K * e;
    box(px - 0.17, e, pz - 0.09, 0.34, 0.62, 0.18, BRICK_OLD); box(px - 0.19, e + 0.62, pz - 0.11, 0.38, 0.07, 0.22, COPING);
  }
  const zd = cy + rz + K * e + 0.09;
  for (const s of [-1, 1]) { box(B.cx + s * 0.5 - 0.12, e, zd - 0.2, 0.24, 1.0, 0.24, BRICK_OLD); frustum(B.cx + s * 0.5, e + 1.0, zd - 0.08, 0.32, 0.32, 0.06, 0.06, 0.16, TRIM); }
  box(B.cx - 0.38, e, zd - 0.04, 0.76, 0.75, 0.05, lit('#5c5a48', 1.5)); box(B.cx - 0.02, e, zd - 0.04, 0.04, 0.75, 0.06, GILT);
  box(B.cx - 0.5, e + 0.78, zd - 0.14, 1.0, 0.1, 0.18, TRIM);
}
/** What rails the tombs' stonework: a low balustrade along each terrace's front, open where steps come up;
 *  and down Khải Định's stairs a dragon each side, its body rippling to the head at the foot. */
function stoneworkB() {
  for (const t of S.stonework) {
    const c = t.dark ? CONC : OLD, pale = t.dark ? CONC_PALE : TRIM;
    if (t.type === 'terrace') {
      const zr = t.y + t.h - 0.42, e = heightAt(t.x + 0.5, zr - 0.5), z = zr + K * e;
      for (let tx = t.x; tx < t.x + t.w; tx++) {
        if (t.open.includes(tx)) continue;
        box(tx, e + 0.2, z - 0.05, 1, 0.06, 0.07, pale);
        for (const px of [tx, tx + 0.5]) box(px + 0.02, e, z - 0.06, 0.1, 0.3, 0.1, c);
        if (t.open.includes(tx + 1) || tx === t.x + t.w - 1) box(tx + 0.86, e, z - 0.08, 0.14, 0.4, 0.14, pale);
        if (t.open.includes(tx - 1) || tx === t.x) box(tx, e, z - 0.08, 0.14, 0.4, 0.14, pale);
      }
    } else if (t.type === 'rail') {
      // A lookout's balustrade along its north edge: posts, a rail, the city beyond.
      const e = heightAt(t.x + 0.5, t.y + 0.3), z = t.y + 0.04 + K * e;
      for (let px = t.x; px < t.x + t.w - 0.05; px += 0.46) box(px, e, z - 0.05, 0.1, 0.34, 0.1, c);
      box(t.x, e + 0.3, z - 0.06, t.w, 0.07, 0.12, pale); box(t.x, e + 0.14, z - 0.03, t.w, 0.04, 0.06, pale);
      for (const px of [t.x - 0.04, t.x + t.w - 0.12]) box(px, e, z - 0.08, 0.16, 0.44, 0.16, pale);
    } else if (t.dragons) {
      const e = heightAt(t.x + t.w / 2, t.y + 0.5);
      for (const px of [t.x + 0.02, t.x + t.w - 0.2]) {
        for (let z = t.y; z < t.y + t.h - 0.3; z += 0.16) { const up = 0.2 + 0.07 * Math.sin((z - t.y) * 5); box(px, e, z + K * e, 0.18, up, 0.17, Math.round((z - t.y) / 0.16) % 2 ? CONC : CONC_PALE); }
        const zh = t.y + t.h - 0.3 + K * e;
        box(px - 0.04, e, zh, 0.26, 0.36, 0.28, CONC); box(px - 0.01, e + 0.36, zh + 0.02, 0.06, 0.12, 0.06, CONC_PALE); box(px + 0.13, e + 0.36, zh + 0.02, 0.06, 0.12, 0.06, CONC_PALE);
        box(px + 0.02, e + 0.2, zh + 0.28, 0.05, 0.06, 0.02, GILT); box(px + 0.11, e + 0.2, zh + 0.28, 0.05, 0.06, 0.02, GILT);
      }
    }
  }
}
/** Stonework: a stele — a block, a cap. */
function stoneB(b) {
  const { e, z1 } = stand(b, 0.5), w = Math.min(b.w * 0.6, 0.9), cx = b.x + b.w / 2, c = rgb(b.wall).lerp(STONE_C, 0.5);
  box(cx - w / 2 - 0.1, e, z1 - 0.6, w + 0.2, 0.2, 0.5, STONE_C);
  box(cx - w / 2, e + 0.2, z1 - 0.5, w, Math.max(0.5, b.h - 0.9), 0.3, c);
  frustum(cx, e + 0.2 + Math.max(0.5, b.h - 0.9), z1 - 0.35, w + 0.1, 0.4, w * 0.3, 0.1, 0.25, c);
}
/** Market stalls under awnings, striped by turns. */
function stallsB(b) {
  const { e, z1 } = stand(b, 1), n = Math.max(1, Math.round(b.w / 2)), w = b.w / n, awning = rgb(b.roof);
  for (let k = 0; k < n; k++) {
    const x = b.x + k * w + 0.15, z = z1 - 0.95;
    box(x, e, z + 0.35, w - 0.3, 0.5, 0.5, C('#b98a57')); box(x - 0.03, e + 0.5, z + 0.32, w - 0.24, 0.05, 0.56, C('#e9d7b0'));
    for (const px of [x + 0.04, x + w - 0.38]) for (const pz of [z + 0.04, z + 0.86]) box(px - 0.03, e, pz - 0.03, 0.06, 1.2, 0.06, C('#6a4a34'));
    const a = k % 2 ? WHITE : awning;
    quad([x - 0.08, e + 1.36, z - 0.1], [x - 0.08, e + 1.1, z + 1.1], [x + w - 0.22, e + 1.1, z + 1.1], [x + w - 0.22, e + 1.36, z - 0.1], a);
    quad([x - 0.08, e + 1.1, z + 1.1], [x - 0.08, e + 0.98, z + 1.1], [x + w - 0.22, e + 0.98, z + 1.1], [x + w - 0.22, e + 1.1, z + 1.1], a);
    for (let s = 0; s < 3; s++) box(x + 0.2 + s * 0.3, e + 0.55, z + 0.5, 0.16, 0.12, 0.16, [C('#e8553e'), C('#f2c14e'), C('#7fbf5a')][s]);
  }
}
/** A window of the colonial houses: shutters in a pale surround, a round head over it. */
function archWindow(wx, y, zf, ww, wh, shutter, trim) {
  box(wx - ww / 2 - 0.04, y - 0.04, zf, ww + 0.08, wh + 0.06, 0.03, trim);
  box(wx - ww / 2, y, zf, ww, wh, 0.045, shutter);
  box(wx - 0.008, y, zf, 0.016, wh, 0.05, trim);
  for (let k = 0; k < 3; k++) { const hw = (ww / 2 + 0.04) * Math.cos(Math.asin((k + 0.5) / 3)); box(wx - hw, y + wh + 0.02 + k * 0.04, zf, hw * 2, 0.045, 0.03, k ? trim : shutter); }
}
/** Cung An Định, Khải Định's palace on the An Cựu canal: Khải Tường Lâu, three ochre storeys picked out in
 *  cream — arched windows behind green shutters, a balcony and a stepped pediment over the door, a crowned
 *  tower at each end, a balustrade round the roof — and before it Trung Lập, the eight-sided pavilion. */
const AD_WALL = lit('#f0b040', 1.8), AD_TRIM = lit('#fff3d8', 1.5), AD_SHUT = lit('#3f8078', 1.5), AD_ROOF = C('#b8563c'), AD_PAV = lit('#e87e38', 1.7);
function anDinhB(b) {
  const { e, z1 } = stand(b, 1), cx = b.x + b.w / 2, x = b.x + 0.55, w = b.w - 1.1, zf = z1 - 1.55, d = 1.3;
  const y0 = e + 0.18, fh = 0.78, wh = fh * 3, tw = 1.15, cw = 2.0, out = 0.2;
  box(x - 0.3, e, zf - d - 0.1, w + 0.6, 0.18, d + 0.5, STONE_C);
  for (let k = 0; k < 2; k++) box(cx - 0.8, e, zf + 0.4 + k * 0.09, 1.6, 0.16 - k * 0.07, 0.09, AD_TRIM);
  box(x, y0, zf - d, w, wh, d, AD_WALL);
  roof(cx, y0 + wh + 0.02, zf - d / 2, w - 0.5, d - 0.1, 0.5, AD_ROOF);
  // The balustrade round the roof, and a cornice under each floor.
  box(x - 0.03, y0 + wh - 0.03, zf, w + 0.06, 0.07, 0.07, AD_TRIM);
  box(x, y0 + wh + 0.04, zf - 0.05, w, 0.05, 0.05, AD_TRIM); box(x, y0 + wh + 0.2, zf - 0.05, w, 0.04, 0.05, AD_TRIM);
  for (let px = x + 0.05; px < x + w; px += 0.17) box(px, y0 + wh + 0.09, zf - 0.04, 0.05, 0.11, 0.03, AD_TRIM);
  for (let f = 1; f < 3; f++) box(x - 0.02, y0 + f * fh - 0.03, zf, w + 0.04, 0.055, 0.05, AD_TRIM);
  const floor = (wx, f, zz, ww = 0.26) => archWindow(wx, y0 + f * fh + 0.2, zz, ww, 0.34, AD_SHUT, AD_TRIM);
  // The fronts between the towers and the middle bay: two windows a floor, a pilaster between.
  for (const s of [-1, 1]) {
    const a = cx + s * (cw / 2), c = cx + s * (w / 2 - tw), span = c - a;
    for (let f = 0; f < 3; f++) for (const t of [0.27, 0.73]) floor(a + span * t, f, zf);
    box(a + span * 0.5 - 0.04, y0, zf, 0.08, wh, 0.04, AD_TRIM);
  }
  // The end towers: a step out from the front and a floor's head taller, each under a small tiled crown.
  for (const tx of [x, x + w - tw]) {
    const tc = tx + tw / 2, top = y0 + wh + 0.36;
    box(tx, y0, zf - 0.75, tw, wh + 0.36, 0.75 + out, AD_WALL);
    for (const px of [tx, tx + tw - 0.08]) box(px, y0, zf + out, 0.08, wh + 0.36, 0.03, AD_TRIM);
    for (let f = 1; f < 3; f++) box(tx - 0.02, y0 + f * fh - 0.03, zf + out, tw + 0.04, 0.055, 0.05, AD_TRIM);
    for (let f = 0; f < 3; f++) floor(tc, f, zf + out, 0.34);
    box(tx - 0.05, top - 0.02, zf - 0.8, tw + 0.1, 0.09, 0.85 + out + 0.05, AD_TRIM);
    box(tc - 0.13, wh + y0 + 0.02, zf + out, 0.26, 0.22, 0.03, AD_TRIM);
    frustum(tc, top + 0.07, zf - 0.28, tw - 0.1, 0.8, 0.5, 0.36, 0.3, AD_ROOF);
    frustum(tc, top + 0.37, zf - 0.28, 0.5, 0.36, 0.06, 0.06, 0.55, AD_ROOF.clone().lerp(C('#4a2410'), 0.22));
    prism(tc, top + 0.9, zf - 0.28, 0.045, 0.26, GILT, 6, 0.01);
  }
  // The middle bay: the arched door, a balcony over it, a stepped pediment with a gilt crest.
  box(cx - cw / 2, y0, zf - 0.3, cw, wh + 0.12, 0.3 + out, AD_WALL);
  for (const px of [cx - cw / 2, cx - cw / 6 - 0.04, cx + cw / 6 - 0.04, cx + cw / 2 - 0.08]) box(px, y0, zf + out, 0.08, wh + 0.12, 0.035, AD_TRIM);
  passage(cx, y0, zf + out, 0.4, 0.34);
  for (const s of [-1, 1]) { floor(cx + s * cw / 3, 0, zf + out, 0.24); for (let f = 1; f < 3; f++) floor(cx + s * cw / 3, f, zf + out, 0.24); }
  for (let f = 1; f < 3; f++) floor(cx, f, zf + out, 0.3);
  box(cx - cw / 2 - 0.05, y0 + fh - 0.05, zf + out, cw + 0.1, 0.06, 0.16, AD_TRIM);
  box(cx - cw / 2 - 0.05, y0 + fh + 0.13, zf + out + 0.13, cw + 0.1, 0.035, 0.03, AD_TRIM);
  for (let px = cx - cw / 2; px < cx + cw / 2; px += 0.14) box(px, y0 + fh + 0.01, zf + out + 0.135, 0.04, 0.12, 0.02, AD_TRIM);
  box(cx - cw / 2 - 0.04, y0 + 2 * fh - 0.03, zf + out, cw + 0.08, 0.055, 0.05, AD_TRIM);
  for (let k = 0; k < 4; k++) box(cx - (cw / 2 + 0.05) * (1 - k * 0.22), y0 + wh + 0.12 + k * 0.11, zf + out - 0.12, (cw + 0.1) * (1 - k * 0.22), 0.11, 0.14, AD_TRIM);
  box(cx - 0.14, y0 + wh + 0.2, zf + out + 0.02, 0.28, 0.2, 0.02, GILT);
  prism(cx, y0 + wh + 0.56, zf + out - 0.05, 0.05, 0.22, GILT, 6, 0.01);
  // Trung Lập: eight columns on a stone base, a lattice frieze, a dark roof in two lifts.
  const cz = z1 - 0.62, py = e + 0.16;
  prism(cx, e, cz, 0.78, 0.16, STONE_C, 8);
  prism(cx, py, cz, 0.42, 0.5, HOLE, 8);
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + Math.PI / 8; prism(cx + Math.sin(a) * 0.52, py, cz + Math.cos(a) * 0.52, 0.055, 0.56, AD_PAV, 6); }
  prism(cx, py + 0.56, cz, 0.6, 0.12, AD_PAV, 8); prism(cx, py + 0.6, cz, 0.61, 0.04, AD_TRIM, 8);
  prism(cx, py + 0.68, cz, 0.86, 0.2, SLATE, 8, 0.44); prism(cx, py + 0.88, cz, 0.36, 0.1, AD_PAV, 8);
  prism(cx, py + 0.98, cz, 0.5, 0.26, SLATE, 8, 0.05); prism(cx, py + 1.24, cz, 0.05, 0.16, GILT, 6, 0.01);
}
/** Chợ Đông Ba: the market round its bell tower — a long hall behind, a wing down each side, the yard
 *  between them full of stalls under awnings and umbrellas, and the gate with the market's name on the road. */
const DB_WALL = lit('#f4e2b4', 1.75), DB_TILE = C('#cc5238'), DB_TOWER = C('#8f8478'), DB_SIGN = lit('#2a6cb4', 1.6);
const AWNINGS = [C('#d8503e'), C('#3f9a8c'), C('#eab83c'), C('#7c62b0'), C('#3d7ec8')];
function dongBaB(b) {
  const { e, z1 } = stand(b, 1), x = b.x + 0.25, w = b.w - 0.5, cx = b.x + b.w / 2, y0 = e + 0.08;
  const zb = z1 - 4.5, ww = 1.9, wl = 3.5, zw = zb + wl;
  box(x, e, zb - 1.2, w, 0.08, 5.6, PAVED);
  // The hall behind: two floors of shuttered bays.
  box(x, y0, zb - 1.2, w, 1.35, 1.2, DB_WALL);
  roof(cx, y0 + 1.35, zb - 0.6, w + 0.35, 1.55, 0.6, DB_TILE);
  box(x - 0.02, y0 + 0.66, zb, w + 0.04, 0.05, 0.04, AD_TRIM);
  for (let k = 0; k < 9; k++) for (let f = 0; f < 2; f++) {
    const wx = x + ww + ((k + 0.5) / 9) * (w - 2 * ww);
    if (f) archWindow(wx, y0 + 0.84, zb, 0.22, 0.26, AD_SHUT, AD_TRIM); else passage(wx, y0, zb, 0.3, 0.3);
  }
  // The wings: lower, a door in each end, a row of shop bays facing the yard.
  for (const wx of [x, x + w - ww]) {
    box(wx, y0, zb, ww, 0.9, wl, DB_WALL);
    roof(wx + ww / 2, y0 + 0.9, zb + wl / 2, ww + 0.3, wl + 0.3, 0.55, DB_TILE);
    box(wx - 0.02, y0 + 0.82, zw, ww + 0.04, 0.08, 0.05, AD_TRIM);
    for (const t of [0.25, 0.75]) passage(wx + ww * t, y0, zw, 0.36, 0.3);
  }
  // The bell tower in the middle of the yard: three storeys stepping in, an eave round each, a clock.
  const cz = z1 - 2.5;
  let ty = y0;
  for (const [tw, th, rw, rh] of [[1.25, 1.2, 1.62, 0.22], [0.95, 1.0, 1.28, 0.2], [0.68, 0.8, 1.0, 0.5]]) {
    box(cx - tw / 2, ty, cz - tw / 2, tw, th, tw, DB_WALL);
    for (const px of [cx - tw / 2, cx + tw / 2 - 0.07]) box(px, ty, cz + tw / 2, 0.07, th, 0.03, AD_TRIM);
    passage(cx, ty + (ty === y0 ? 0 : 0.14), cz + tw / 2, tw * 0.34, th * 0.36);
    box(cx - tw / 2 - 0.03, ty + th - 0.07, cz + tw / 2, tw + 0.06, 0.07, 0.04, AD_TRIM);
    roof(cx, ty + th, cz, rw, rw, rh, DB_TOWER);
    ty += th + rh * 0.36;
  }
  prism(cx, ty + 0.3, cz, 0.05, 0.3, GILT, 6, 0.01);
  // The clock, on the second storey's front.
  box(cx - 0.17, y0 + 1.2 + 0.22 * 0.36 + 0.58, cz + 0.475, 0.34, 0.34, 0.03, HOLE); box(cx - 0.13, y0 + 1.2 + 0.22 * 0.36 + 0.62, cz + 0.48, 0.26, 0.26, 0.04, WHITE);
  // The yard's stalls: a counter of goods under a striped awning, two rows either side of the tower.
  let n = 0;
  for (const zs of [zb + 0.9, zb + 2.2]) for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
    const sx = cx + s * (1.25 + k * 1.2) - 0.5, a = AWNINGS[n++ % AWNINGS.length];
    box(sx, y0, zs, 1.0, 0.32, 0.4, C('#b98a57'));
    for (let g = 0; g < 3; g++) box(sx + 0.1 + g * 0.3, y0 + 0.32, zs + 0.1, 0.2, 0.1, 0.2, [C('#e8553e'), C('#f2c14e'), C('#7fbf5a')][(g + n) % 3]);
    for (const px of [sx + 0.03, sx + 0.93]) box(px, y0, zs - 0.08, 0.04, 0.8, 0.04, C('#6a4a34'));
    for (let q = 0; q < 4; q++) quad([sx - 0.06 + q * 0.28, y0 + 0.92, zs - 0.14], [sx - 0.06 + q * 0.28, y0 + 0.68, zs + 0.6], [sx + 0.22 + q * 0.28, y0 + 0.68, zs + 0.6], [sx + 0.22 + q * 0.28, y0 + 0.92, zs - 0.14], q % 2 ? WHITE : a);
  }
  // Out front: the gate with its blue name board, and umbrella sellers along the road.
  for (const s of [-1, 1]) { box(cx + s * 1.25 - 0.13, y0, z1 - 0.62, 0.26, 1.05, 0.26, DB_WALL); box(cx + s * 1.25 - 0.17, y0 + 1.05, z1 - 0.66, 0.34, 0.07, 0.34, DB_TILE); }
  box(cx - 1.3, y0 + 0.78, z1 - 0.56, 2.6, 0.36, 0.12, DB_SIGN);
  box(cx - 1.34, y0 + 1.14, z1 - 0.6, 2.68, 0.06, 0.2, DB_TILE);
  for (let k = 0; k < 9; k++) if (k !== 3) box(cx - 1.08 + k * 0.25, y0 + 0.88, z1 - 0.44, 0.15, 0.17, 0.01, WHITE);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const ux = cx + s * (2.1 + k * 0.95), uz = z1 - 0.5, a = AWNINGS[(k * 2 + (s > 0 ? 1 : 0)) % AWNINGS.length];
    box(ux - 0.02, y0, uz - 0.02, 0.04, 0.7, 0.04, C('#6a4a34'));
    prism(ux, y0 + 0.62, uz, 0.42, 0.2, a, 8, 0.03);
    box(ux - 0.28, y0, uz + 0.1, 0.56, 0.2, 0.28, C('#b98a57')); box(ux - 0.2, y0 + 0.2, uz + 0.14, 0.4, 0.08, 0.2, [C('#f2c14e'), C('#7fbf5a'), C('#e8553e')][k]);
  }
}
/** Kỳ Đài: three brick terraces on the arrowhead bastion, and the flag. */
function kyDaiB() {
  const B = S.bastion, e = heightAt(B.x0 + 1, B.y0 + 0.5), z = (v) => v + K * e, tiers = [BRICK, C('#ab9684'), C('#b5a08e')];
  const p = B.poly.map(([px, pz]) => [px, z(pz)]), top = e + 1.2;
  for (let k = 1; k < p.length - 1; k++) tri3([p[0][0], top, p[0][1]], [p[k + 1][0], top, p[k + 1][1]], [p[k][0], top, p[k][1]], tiers[0]);
  for (let k = 0; k < p.length; k++) { const a = p[k], c = p[(k + 1) % p.length]; quad([c[0], top, c[1]], [c[0], e, c[1]], [a[0], e, a[1]], [a[0], top, a[1]], tiers[0]); }
  box(B.x0, e, z(B.y0 + 1), B.x1 - B.x0, 1.2, 1, tiers[0]);
  box(51.4, top, z(44.1), 7.2, 0.9, 2.3, tiers[1]); box(51.3, top + 0.9, z(44.0), 7.4, 0.1, 2.5, STONE_C);
  box(53, top + 1.0, z(44.4), 4, 0.9, 1.5, tiers[2]); box(52.9, top + 1.9, z(44.3), 4.2, 0.1, 1.7, STONE_C);
  for (let k = 0; k < 20; k++) box(50.1 + k * 0.5, top, z(45.0) - 0.14, 0.3, 0.16, 0.14, STONE_C);
  for (let k = 0; k < 6; k++) box(54.4, top + k * 0.15, z(46.4) - k * 0.16, 1.2, 0.15, 0.16, STONE_C);
  // The pole only: the game flies the flag itself, waving, from the map's `flag` point — so the pole is
  // as tall as puts its top there on screen.
  box(S.flag.x - 0.05, top + 2.0, z(45.1), 0.1, (z(45.1) - S.flag.y) / K - top - 2.0 + 0.1, 0.1, C('#e8e4da'));
}

/** A square bar from one point to another — an arch's rib, a hanger, a cable. */
function beam(a, b, r, col) {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
  const u = new THREE.Vector3().crossVectors(d, Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0)).normalize().multiplyScalar(r);
  const v = new THREE.Vector3().crossVectors(d, u).normalize().multiplyScalar(r);
  const c = (p, su, sv) => [p[0] + u.x * su + v.x * sv, p[1] + u.y * su + v.y * sv, p[2] + u.z * su + v.z * sv];
  const s = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  for (let k = 0; k < 4; k++) {
    const [a1, b1] = s[k], [a2, b2] = s[(k + 1) % 4], q = [c(a, a1, b1), c(a, a2, b2), c(b, a2, b2), c(b, a1, b1)];
    quad(q[0], q[1], q[2], q[3], col); quad(q[3], q[2], q[1], q[0], col);
  }
}
/** The river's bridges. Each stands on stone piers and has a parapet over the water; Trường Tiền carries its
 *  six steel spans down both sides and Nguyễn Hoàng its one golden arch. Seen from this high an arch upright
 *  beside the deck is a line, so both lean out over the river, as the painted ones lay. */
function bridgeB(B) {
  const wet = (x, z) => kindAt(x, z) === ch('w');
  let n0 = B.y1, n1 = B.y0;
  for (let z = B.y0; z < B.y1; z += 0.25) if (wet(B.a - 0.3, z) && wet(B.b + 0.3, z)) { n0 = Math.min(n0, z); n1 = Math.max(n1, z + 0.25); }
  if (n1 <= n0) return;
  const tt = B.name === 'truongTien', nh = B.name === 'nguyenHoang';
  const rail = nh ? lit('#f2b233', 1.3) : tt ? lit('#dfe6ee', 1.3) : STONE_C, post = nh ? lit('#f6c04a', 1.3) : WHITE;
  for (const s of [-1, 1]) {
    const xe = s < 0 ? B.a : B.b, x = s < 0 ? xe - 0.02 : xe - 0.14;
    box(x, 0, n0, 0.16, 0.3, n1 - n0, rail);
    for (let z = n0; z <= n1 - 0.2; z += 1) box(x - 0.03, 0, z, 0.22, 0.42, 0.22, post);
  }
  const spans = tt ? 6 : nh ? 3 : 4, L = (n1 - n0) / spans;
  // Trường Tiền's spans run bank to bank and past, as they were painted: six of them, the bridge's whole length.
  const t0 = tt ? B.y0 + 0.05 : n0, TL = tt ? (B.y1 - B.y0 - 0.1) / spans : L;
  for (let k = tt ? 0 : 1; k < spans + (tt ? 1 : 0); k++) {
    const z = t0 + k * TL;
    if (!wet(B.a - 0.3, z) || !wet(B.b + 0.3, z)) continue;
    box(B.a - 0.55, -0.3, z - 0.3, B.b - B.a + 1.1, 0.27, 0.6, lit('#cfc8b8', 1.3));
    for (const s of [-1, 1]) { const px = s < 0 ? B.a - 0.5 : B.b + 0.06; box(px, -0.3, z - 0.26, 0.44, tt ? 0.62 : 0.2, 0.52, lit('#d8d0c0', 1.3)); }
  }
  if (tt) {
    const steel = lit('#d4dde8', 1.35), dim = lit('#aebccc', 1.35);
    for (const s of [-1, 1]) for (let k = 0; k < spans; k++) {
      const xe = s < 0 ? B.a - 0.1 : B.b + 0.1, z0 = t0 + k * TL + 0.12, len = TL - 0.24, bow = (t) => Math.sin(Math.PI * t) ** 0.75;
      const at = (t, f) => [xe + s * 0.95 * f * bow(t), 0.32 + 0.3 * f * bow(t), z0 + t * len];
      // Kept simple: one rib a span, three hangers down to the deck.
      const M = 14;
      for (let i = 0; i < M; i++) beam(at(i / M, 1), at((i + 1) / M, 1), 0.07, steel);
      for (const t of [0.25, 0.5, 0.75]) beam(at(t, 1), [xe, 0.32, z0 + t * len], 0.03, dim);
      beam([xe, 0.32, z0], [xe, 0.32, z0 + len], 0.04, steel);
    }
  }
  if (nh) {
    const gold = lit('#f5b62e', 1.3), x = B.a + 1.9, z0 = B.y0 + 0.7, len = B.y1 - 0.6 - z0, M = 18;
    const at = (t) => [x - 4 * Math.sin(Math.PI * t), 0.3 + 2.4 * Math.sin(Math.PI * t), z0 + t * len];
    for (let i = 0; i < M; i++) beam(at(i / M), at((i + 1) / M), 0.14, gold);
    for (let i = 3; i <= M - 3; i += 2) beam(at(i / M), [B.a + 0.1, 0.3, z0 + len * (0.2 + 0.6 * (i / M))], 0.035, lit('#ffffff', 1.5));
    box(x - 0.08, 0, z0, 0.16, 0.36, len, gold);
  }
}
ZN = 0;
for (const B of S.bridges) bridgeB(B);

/** Cầu bán nguyệt, the half-moon bridge: a wooden walk out over the river in a half circle and back. Its
 *  deck is the land's (paved in the ground texture); here the balustrade down both edges, the steps up to
 *  the bank at each end, and the piers it stands on. */
function halfMoonB() {
  const { cx, cy, r, half } = S.halfMoon, stone = lit('#8a5a38', 1.5), cap = lit('#a8713f', 1.3), n = 26;
  const pt = (k, rr, y) => { const a = Math.PI * (k / n); return [cx - Math.cos(a) * rr, y, cy + Math.sin(a) * rr]; };
  for (const rr of [r - half + 0.04, r + half - 0.04]) for (let k = 0; k <= n; k++) {
    const [x, , z] = pt(k, rr, 0);
    box(x - 0.06, 0, z - 0.06, 0.12, 0.34, 0.12, cap);
    if (k < n) { beam(pt(k, rr, 0.28), pt(k + 1, rr, 0.28), 0.03, cap); beam(pt(k, rr, 0.14), pt(k + 1, rr, 0.14), 0.02, stone); }
  }
  for (const rr of [r - half + 0.1, r + half - 0.1]) for (let k = 1; k < n; k += 3) { const [x, , z] = pt(k, rr, 0); prism(x, -0.3, z, 0.12, 0.28, lit('#6e4a30', 1.4)); }
  for (const sx of [-1, 1]) for (let k = 0; k < 2; k++) box(cx + sx * r - half, 0, cy - 0.12 - k * 0.14, half * 2, 0.1 + k * 0.1, 0.16, stone);
}
ZN = 0; halfMoonB();

/** Cầu đi bộ gỗ lim, the ironwood boardwalk along the south bank. Its planks are the land's; here what
 *  makes it a walk over water: a post-and-rail fence down both sides (open where the steps come up), a
 *  fascia board along each edge, piles in pairs under it, and a lantern post every few tiles. */
function boardwalkB() {
  const { y, runs } = S.boardwalk, post = lit('#7a4a2c', 1.5), rail = lit('#b47a45', 1.3), pile = lit('#5e3d26', 1.4), glass = lit('#ffd77a', 1.6);
  const fence = (x0, x1, z) => {
    const n = Math.max(1, Math.round((x1 - x0) / 0.5));
    for (let k = 0; k <= n; k++) box(x0 + (k / n) * (x1 - x0) - 0.04, 0, z - 0.04, 0.08, 0.36, 0.08, post);
    box(x0, 0.3, z - 0.035, x1 - x0, 0.06, 0.07, rail); box(x0, 0.15, z - 0.02, x1 - x0, 0.04, 0.04, rail);
  };
  for (const [a, b, step] of runs) {
    const x0 = a + 0.04, x1 = b + 1 - 0.04, zn = y + 0.06, zs = y + 1 - 0.06;
    fence(x0, x1, zn);
    if (step > a) fence(x0, step - 0.02, zs);
    if (step < b) fence(step + 1.02, x1, zs);
    // The steps down to the bank, a rail each side.
    for (const sx of [step + 0.04, step + 0.96]) { for (let k = 0; k <= 4; k++) box(sx - 0.04, 0, zs + k * 0.5 - 0.04, 0.08, 0.36, 0.08, post); box(sx - 0.035, 0.3, zs, 0.07, 0.06, 2, rail); }
    box(a, -0.14, y - 0.03, b + 1 - a, 0.14, 0.06, post); box(a, -0.14, y + 0.97, b + 1 - a, 0.14, 0.06, post);
    for (let x = a + 0.5; x < b + 1; x += 2) for (const z of [y + 0.12, y + 0.88]) if (kindAt(x, y + 1.3) === ch('w') || z < y + 0.5) prism(x, -0.3, z, 0.09, 0.3, pile, 6);
    for (let x = a + 1.5; x < b + 1; x += 4) {
      box(x - 0.035, 0, zn - 0.035, 0.07, 0.95, 0.07, post);
      box(x - 0.1, 0.95, zn - 0.1, 0.2, 0.2, 0.2, glass); box(x - 0.13, 1.15, zn - 0.13, 0.26, 0.05, 0.26, post);
    }
  }
}
/** The dragon boat's wharf, built like the boardwalk it stands beside: a rail down each side — the west one
 *  open where the boat lies alongside — piles under it, mooring posts at the gap, and a lantern at each
 *  corner of its head. */
function wharfB() {
  const { x, y, w, h } = S.wharf, post = lit('#7a4a2c', 1.5), rail = lit('#b47a45', 1.3), pile = lit('#5e3d26', 1.4), glass = lit('#ffd77a', 1.6);
  const xw = x + 0.06, xe = x + w - 0.06, zn = y + 0.06, zs = y + h - 0.7, gap = [y + 0.5, y + 1.5];
  const fence = (px, z0, z1) => {
    const n = Math.max(1, Math.round((z1 - z0) / 0.5));
    for (let k = 0; k <= n; k++) box(px - 0.04, 0, z0 + (k / n) * (z1 - z0) - 0.04, 0.08, 0.36, 0.08, post);
    box(px - 0.035, 0.3, z0, 0.07, 0.06, z1 - z0, rail); box(px - 0.02, 0.15, z0, 0.04, 0.04, z1 - z0, rail);
  };
  fence(xe, zn, zs); fence(xw, gap[1], zs); fence(xw, zn, gap[0]);
  for (let k = 0; k <= 4; k++) box(xw + (k / 4) * (xe - xw) - 0.04, 0, zn - 0.04, 0.08, 0.36, 0.08, post);
  box(xw, 0.3, zn - 0.035, xe - xw, 0.06, 0.07, rail); box(xw, 0.15, zn - 0.02, xe - xw, 0.04, 0.04, rail);
  box(x - 0.03, -0.14, y, 0.06, 0.14, h - 0.6, post); box(x + w - 0.03, -0.14, y, 0.06, 0.14, h - 0.6, post);
  for (let z = y + 0.3; z < y + h - 0.8; z += 1.5) for (const px of [x + 0.12, x + w - 0.12]) if (kindAt(px, z) !== ch('g')) prism(px, -0.3, z, 0.09, 0.3, pile, 6);
  for (const z of gap) { prism(xw, 0, z, 0.08, 0.5, pile, 6); prism(xw, 0.5, z, 0.11, 0.06, rail, 6); }
  for (const px of [xw, xe]) {
    box(px - 0.035, 0, zn - 0.035, 0.07, 0.95, 0.07, post);
    box(px - 0.1, 0.95, zn - 0.1, 0.2, 0.2, 0.2, glass); box(px - 0.13, 1.15, zn - 0.13, 0.26, 0.05, 0.26, post);
  }
}
ZN = 0; boardwalkB(); wharfB();

const GATES = ['gateTower', 'tombGate', 'daiCungMon'];
const PAVILIONS = ['thaiHoa', 'hienLam', 'theMieu', 'thaiMieu', 'dienTho', 'truongSanh', 'canChanh', 'sideHall', 'duyetThiDuong', 'tinhTamPavilion', 'phuVanLau',
  'nghenhLuong', 'tangThuLau', 'vanMieu'];
const TOMBS = { obelisk: obeliskB, biDinh: biDinhB, biDinhKhaiDinh: biDinhB, biDinhMinhMang: biDinhB, tombHall: templeB, minhLau: minhLauB, xungKhiem: xungKhiemB,
  grave: graveB, daiHongMon: daiHongMonB, thienDinh: thienDinhB };
const COLONIAL = ['saigonMorin', 'gaHue'];
const STONES = ['stele'];
for (const b of S.builds) {
  ZN = b.zn;
  if (b.kind === 'kyDai') kyDaiB();
  else if (b.kind === 'ngoMon') ngoMonB(b);
  else if (TOMBS[b.kind]) TOMBS[b.kind](b);
  else if (b.kind === 'sideGateTower') sideGateB(b);
  else if (GATES.includes(b.kind)) gateB(b);
  else if (PAVILIONS.includes(b.kind)) pavilionB(b, { gable: b.kind === 'nghenhLuong' });
  // Ngự Bình's: two tiers, gilt at the ridge — it's the summit's crown, seen from across the river.
  else if (b.kind === 'nguBinhDinh') pavilionB(b, { tiers: 2, crest: true });
  else if (SCHOOLS[b.kind]) schoolB(b);
  else if (b.kind === 'quocHocGate') schoolGateB(b);
  // Thiên Mụ's hall and bell pavilion in the pagoda's own colours: grey tile, cream walls, gilt lattice.
  else if (b.kind === 'thienMuHall') pavilionB({ ...b, roof: [112, 110, 126] }, { tiers: 1, body: lit('#f0e2c0', 1.5), panel: lit('#e0b040', 1.5), crest: true });
  else if (b.kind === 'thienMuBell') pavilionB({ ...b, roof: [112, 110, 126] }, { tiers: 2, bell: true, crest: true });
  else if (b.kind === 'anDinh') anDinhB(b);
  else if (b.kind === 'market') dongBaB(b);
  else if (COLONIAL.includes(b.kind)) hallB(b, { wings: true });
  else if (b.kind === 'thienMuTower') towerB(b);
  else if (STONES.includes(b.kind)) stoneB(b);
  else if (b.kind === 'foodStall' || b.kind === 'cheStall') stallsB(b);
  else if (b.kind === 'fountain') {
    const { e, z1 } = stand(b, 1), cx = b.x + b.w / 2, cz = z1 - 0.9;
    prism(cx, e, cz, 0.85, 0.24, STONE_C, 12); prism(cx, e + 0.2, cz, 0.72, 0.06, C('#6cc6ee'), 12);
    prism(cx, e, cz, 0.16, 0.6, STONE_C); prism(cx, e + 0.6, cz, 0.34, 0.07, STONE_C, 12); prism(cx, e + 0.67, cz, 0.1, 0.4, C('#e6f7ff'), 8, 0.01);
  } else if (b.kind === 'planterTree') {
    const { e, z1 } = stand(b, 1), cx = b.x + 0.5, cz = z1 - 0.5;
    box(cx - 0.36, e, cz - 0.36, 0.72, 0.26, 0.72, STONE_C); prism(cx, e + 0.2, cz, 0.07, 0.6, C('#8a5f3c'), 6);
    prism(cx, e + 0.7, cz, 0.42, 0.3, C('#4a9f45'), 8, 0.5); prism(cx, e + 1.0, cz, 0.5, 0.35, C('#63b84f'), 8, 0.1);
  } else hallB(b);
}
ZN = S.buuThanh.cy; buuThanhB();
ZN = 0; stoneworkB();
// Street lamps and benches.
for (const l of S.lamps) {
  const e = heightAt(l.x, l.z), z = l.z + K * e;
  box(l.x - 0.025, e, z - 0.025, 0.05, l.h, 0.05, C('#6a727c'));
  box(l.x - 0.09, e + l.h, z - 0.09, 0.18, 0.18, 0.18, C('#fff0b8')); box(l.x - 0.11, e + l.h + 0.18, z - 0.11, 0.22, 0.04, 0.22, C('#6a727c'));
}
for (const q of S.benches) {
  const e = heightAt(q.x + 0.4, q.z), z = q.z + K * e;
  box(q.x, e + 0.18, z - 0.3, 0.85, 0.06, 0.28, C('#a8713f')); box(q.x, e + 0.24, z - 0.3, 0.85, 0.24, 0.05, C('#96643a'));
  box(q.x + 0.05, e, z - 0.26, 0.06, 0.18, 0.2, C('#4a4f58')); box(q.x + 0.74, e, z - 0.26, 0.06, 0.18, 0.2, C('#4a4f58'));
}
{
  const geo = new THREE.BufferGeometry(), ids = new THREE.BufferGeometry(), pos = new THREE.Float32BufferAttribute(sol.pos, 3);
  geo.setAttribute('position', pos); geo.setAttribute('color', new THREE.Float32BufferAttribute(sol.col, 3)); geo.computeVertexNormals();
  ids.setAttribute('position', pos); ids.setAttribute('color', new THREE.Float32BufferAttribute(sol.idc, 3));
  const m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }));
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
  m.userData.lit = geo; m.userData.ids = ids;
  scene.add(m);
}

// ── The few things kept as cut-outs of their painted art: a bicycle, a cyclo ──
const idOf = (zn) => new THREE.Color().setRGB(zn / 256, 1, 0);
{
  const loader = new THREE.TextureLoader(), texes = new Map(), idMats = new Map();
  await Promise.all([...new Set(S.sprites.map((s) => s.id))].map(async (id) => {
    const t = await loader.loadAsync(`/art/${id}.png`);
    t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
    texes.set(id, new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide }));
  }));
  const card = new THREE.PlaneGeometry(1, 1);
  card.translate(0.5, 0.5, 0);
  card.attributes.normal.array.set([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0]);
  for (const s of S.sprites) {
    const e = heightAt(s.x + s.w / 2, s.z - 0.02);
    const m = new THREE.Mesh(card, texes.get(s.id));
    m.position.set(s.x, e, s.z + K * e); m.scale.set(s.w, s.h, 1);
    m.castShadow = m.receiveShadow = true;
    const key = `${s.id}:${s.zn}`;
    if (!idMats.has(key)) {
      const im = new THREE.MeshBasicMaterial({ map: texes.get(s.id).map, alphaTest: 0.5, side: THREE.DoubleSide, color: idOf(s.zn) });
      im.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.a *= texture2D( map, vMapUv ).a;'); };
      idMats.set(key, im);
    }
    m.userData.idMat = idMats.get(key);
    scene.add(m);
  }
}

// ── Trees and planting: trunks, and crowns of soft lumps ──
class Batch {
  constructor(geo) { this.geo = geo; this.m = []; this.c = []; this.id = []; }
  add(x, y, z, sx, sy, sz, color, zn) {
    this.m.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(sx, sy, sz)));
    this.c.push(color); this.id.push(zn);
  }
  build(cast = true) {
    if (!this.m.length) return;
    const mesh = new THREE.InstancedMesh(this.geo, new THREE.MeshLambertMaterial(), this.m.length);
    const ids = new Float32Array(this.m.length * 3);
    this.m.forEach((mx, i) => { mesh.setMatrixAt(i, mx); mesh.setColorAt(i, this.c[i]); ids.set([this.id[i] / 256, 1, 0], i * 3); });
    mesh.castShadow = cast; mesh.receiveShadow = true; mesh.frustumCulled = false;
    mesh.userData.lit = mesh.instanceColor; mesh.userData.ids = new THREE.InstancedBufferAttribute(ids, 3);
    scene.add(mesh);
  }
}
const lumps = new Batch(new THREE.IcosahedronGeometry(1, 2)), trunks = new Batch(new THREE.CylinderGeometry(1, 1, 1, 10)), cones = new Batch(new THREE.ConeGeometry(1, 1, 10));
const dots = new Batch(new THREE.IcosahedronGeometry(1, 0));
const CROWN = {
  deep: ['#2f7d43', '#3f9450'], leaf: ['#4a9f45', '#63b84f'], bang: ['#3f9a4a', '#58b356'], bangRed: ['#c8553a', '#e07a45'],
  flame: ['#d9472f', '#ef6a3a'], lilac: ['#9a6cc4', '#b78ad8'], willow: ['#7fb85a', '#98cc68'], pine: ['#2f7350', '#3d8a5e'],
  palm: ['#4fa552', '#6cc061'],
};
function tree(t) {
  const [dark, light] = (CROWN[t.kind] ?? CROWN.leaf).map(C);
  const zm = t.z - 0.15, e = heightAt(t.x, zm), x = t.x, z = zm + K * e, zn = t.zn;
  const s = Math.min((t.h * 0.95) / 2.1, t.w / 1.7), r = hash(t.x * 31, t.z * 17);
  const vary = (c, k) => c.clone().offsetHSL((hash(t.x * 7 + k, t.z * 3) - 0.5) * 0.03, 0, (hash(t.z * 11, t.x + k) - 0.5) * 0.07);
  trunks.add(x, e + 0.48 * s, z, 0.13 * s, 0.96 * s, 0.13 * s, C('#8a5f3c'), zn);
  if (t.kind === 'pine') {
    for (let k = 0; k < 3; k++) cones.add(x, e + (1.0 + k * 0.44) * s, z, (0.66 - k * 0.15) * s, 0.8 * s, (0.66 - k * 0.15) * s, vary(k ? light : dark, k), zn);
    return;
  }
  const d2 = dark.clone().lerp(C('#16402a'), 0.25), l2 = light.clone().lerp(C('#e6f5a0'), 0.22);
  lumps.add(x, e + 1.15 * s, z, 0.8 * s, 0.55 * s, 0.76 * s, vary(d2, 0), zn);
  lumps.add(x + 0.05 * s, e + 1.45 * s, z - 0.04 * s, 0.68 * s, 0.55 * s, 0.64 * s, vary(dark, 1), zn);
  lumps.add(x - 0.2 * s, e + 1.72 * s, z - 0.12 * s, 0.48 * s, 0.4 * s, 0.46 * s, vary(light, 2), zn);
  lumps.add(x - 0.3 * s, e + 1.9 * s, z - 0.2 * s, 0.26 * s, 0.2 * s, 0.25 * s, vary(l2, 3), zn);
  lumps.add(x + (0.42 + r * 0.1) * s, e + 1.25 * s, z + 0.2 * s, 0.44 * s, 0.38 * s, 0.42 * s, vary(dark, 4), zn);
  lumps.add(x - 0.46 * s, e + 1.2 * s, z + 0.24 * s, 0.36 * s, 0.3 * s, 0.34 * s, vary(light, 5), zn);
}
for (const t of S.trees) tree(t);
// Bửu Thành's mound inside its wall, and the pines that have the emperor's grave to themselves.
{
  const B = S.buuThanh, cy = B.cy + 0.1, e = heightAt(B.cx, cy + B.ry + 0.3), zn = B.cy;
  lumps.add(B.cx, e + 0.05, cy + K * e, B.rx - 0.45, 0.6, B.ry - 0.4, C('#5fae52'), zn);
  lumps.add(B.cx - 0.3, e + 0.3, cy - 0.1 + K * e, B.rx - 1.1, 0.5, B.ry - 0.75, C('#74c05c'), zn);
  for (const [dx, dz, h] of [[-1.3, 0.1, 1.5], [-0.5, -0.35, 1.9], [0.4, 0.15, 1.7], [1.2, -0.2, 1.5], [0, 0.5, 1.3]]) tree({ x: B.cx + dx, z: cy + dz - 0.25, w: 1.3, h, kind: 'pine', zn });
}
// The forest: a tree to every tile of it, crowding — its tiles block the way already.
for (const [tx, ty] of S.forest) {
  const kinds = ['deep', 'leaf', 'deep', 'pine', 'bang', 'deep'];
  tree({ x: tx + 0.3 + hash(tx * 3, ty) * 0.4, z: ty + 0.55 + hash(ty * 5, tx) * 0.4, w: 2 + hash(tx, ty * 7) * 0.5, h: 2.4 + hash(ty, tx * 3) * 0.9, kind: kinds[Math.floor(hash(tx * 5, ty * 3) * kinds.length)], zn: ty });
}
// On open grass: flowers, the odd shrub. Low, and nothing the buddy can't walk through.
{
  const G = ch('g'), PETALS = ['#ffffff', '#ffd95e', '#f58fb0', '#f26b5b', '#c9a0f0'].map(C);
  // Not under a building either: its floor is grass on the map, and a shrub would grow through it.
  const built = (x, z) => S.builds.some((b) => x > b.x - 0.2 && x < b.x + b.w + 0.2 && z < b.z + 0.2 && z > b.z - Math.max(b.solid, 1) - 0.2);
  // Nor on a court paved over the grass: a terrace's flagstones, a plaza.
  const paved = (x, z) => !PAINTED_GREEN[at(Math.floor(x * N), Math.floor(z * N))];
  const open = (x, z) => kindAt(x, z) === G && kindAt(x, z + 0.2) === G && kindAt(x, z - 0.2) === G && !built(x, z) && !paved(x, z) && !paved(x + 0.25, z + 0.2) && !paved(x - 0.25, z - 0.2);
  for (let ty = 0; ty < MH; ty++) for (let tx = 0; tx < MW; tx++) {
    if (hash(tx * 5, ty * 9) < 0.3) for (let k = 0; k < 3; k++) {
      const x = tx + hash(tx + k * 7, ty * 23), z = ty + hash(tx * 29, ty + k * 3);
      if (!open(x, z)) continue;
      const e = heightAt(x, z);
      dots.add(x, e + 0.06, z + K * e, 0.055, 0.055, 0.055, PETALS[Math.floor(hash(x * 97, z * 61) * PETALS.length)], 0);
    }
    if (hash(tx * 7 + 3, ty * 13 + 5) < 0.08) {
      const x = tx + 0.3 + hash(tx, ty) * 0.4, z = ty + 0.3 + hash(ty, tx) * 0.4, s = 0.8 + hash(tx * 3, ty) * 0.5;
      if (!open(x, z) || !open(x - 0.3, z) || !open(x + 0.3, z)) continue;
      const e = heightAt(x, z);
      lumps.add(x, e + 0.16 * s, z + K * e, 0.3 * s, 0.24 * s, 0.28 * s, C('#3f8f47'), 0);
      lumps.add(x + 0.2 * s, e + 0.13 * s, z + K * e + 0.08 * s, 0.22 * s, 0.18 * s, 0.2 * s, C('#63ad55'), 0);
    }
  }
}
lumps.build(); trunks.build(); cones.build(); dots.build(false);

// ── Camera and light ──
const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const sun = new THREE.DirectionalLight(0xffffff, Math.PI);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
const ambient = new THREE.AmbientLight(0xffffff, 0);
scene.add(sun, sun.target, ambient);
const BLACK = new THREE.MeshBasicMaterial({ color: 0x000000 }), ID_INST = new THREE.MeshBasicMaterial(), ID_SOLID = new THREE.MeshBasicMaterial({ vertexColors: true });

// The sun, from the north-west and high, smeared over a small disc; the sky, lights spread evenly over the dome.
const SUN = new THREE.Vector3(-0.5, 1.15, -0.62).normalize(), SUN_N = 28, SKY_N = 72, AMB_N = 4;
const SUN_C = [1.12, 1.03, 0.86], SKY_C = [0.84, 0.95, 1.12], BOUNCE = [0.13, 0.14, 0.11], EXPOSURE = 0.8;
const oetf = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);

/** One view of the map (tiles x0..x1, y0..y1), lit: its ground and over layers as PNG blobs. */
async function bake(V) {
  const TW = V.x1 - V.x0, TH = V.y1 - V.y0, OW = TW * PX, OH = TH * PX;
  const cx = (V.x0 + V.x1) / 2, cz = (V.y0 + V.y1) / 2, CAM_Y = 100;
  const cam = new THREE.OrthographicCamera(-TW / 2, TW / 2, TH / 2, -TH / 2, 1, 300);
  cam.up.set(0, 0, -1); cam.position.set(cx, CAM_Y, cz); cam.lookAt(cx, 0, cz);
  cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const base = cam.projectionMatrix.clone();
  const shear = new THREE.Matrix4().set(1, 0, 0, 0, 0, 1, K, K * CAM_Y, 0, 0, 1, 0, 0, 0, 0, 1);
  const jitter = (jx, jy) => {
    cam.projectionMatrix.copy(new THREE.Matrix4().makeTranslation((jx * 2) / OW, (jy * 2) / OH, 0)).multiply(base).multiply(shear);
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  };
  renderer.setSize(OW, OH, false);
  const rt = new THREE.WebGLRenderTarget(OW, OH, { type: THREE.FloatType, colorSpace: THREE.LinearSRGBColorSpace });
  const R = Math.hypot(TW, TH) / 2 + 8;
  Object.assign(sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 300 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.target.position.set(cx, 0, cz); sun.target.updateMatrixWorld();

  const buf = new Float32Array(OW * OH * 4);
  const shoot = (acc, dir) => {
    if (dir) { sun.intensity = Math.PI; ambient.intensity = 0; sun.position.set(cx + dir.x * 140, dir.y * 140, cz + dir.z * 140); }
    else { sun.intensity = 0; ambient.intensity = 1; }
    jitter((Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5);
    renderer.setRenderTarget(rt);
    renderer.render(scene, cam);
    renderer.readRenderTargetPixels(rt, 0, 0, OW, OH, buf);
    for (let i = 0; i < buf.length; i++) acc[i] += buf[i];
  };
  const sunAcc = new Float32Array(buf.length), skyAcc = new Float32Array(buf.length), ambAcc = new Float32Array(buf.length);
  for (let k = 0; k < SUN_N; k++) {
    const a = k * 2.399963, r = 0.055 * Math.sqrt((k + 0.5) / SUN_N);
    shoot(sunAcc, new THREE.Vector3(SUN.x + Math.cos(a) * r, SUN.y, SUN.z + Math.sin(a) * r).normalize());
  }
  for (let k = 0; k < SKY_N; k++) {
    const y = 0.06 + 0.94 * ((k + 0.5) / SKY_N), a = k * 2.399963, r = Math.sqrt(1 - y * y);
    shoot(skyAcc, new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  for (let k = 0; k < AMB_N; k++) shoot(ambAcc, null);

  // Which pixels stand in front of the buddy: each standing thing drawn in the colour of its row.
  const swapped = [];
  scene.traverse((m) => {
    if (!m.isMesh) return;
    swapped.push([m, m.material]);
    if (m.userData.land) m.material = BLACK;
    else if (m.isInstancedMesh) { m.material = ID_INST; m.instanceColor = m.userData.ids; }
    else if (m.userData.ids) { m.material = ID_SOLID; m.geometry = m.userData.ids; }
    else m.material = m.userData.idMat;
  });
  sun.intensity = 0; ambient.intensity = 0; jitter(0, 0);
  renderer.shadowMap.autoUpdate = false;
  renderer.setRenderTarget(rt); renderer.render(scene, cam);
  renderer.readRenderTargetPixels(rt, 0, 0, OW, OH, buf);
  renderer.shadowMap.autoUpdate = true;
  for (const [m, mat] of swapped) { m.material = mat; if (m.isInstancedMesh) m.instanceColor = m.userData.lit; else if (m.userData.lit) m.geometry = m.userData.lit; }
  rt.dispose();

  // Develop: warm sun, cool sky, a little bounce; then to sRGB.
  const g = new ImageData(OW, OH), o = new ImageData(OW, OH);
  for (let y = 0; y < OH; y++) for (let x = 0; x < OW; x++) {
    const s = ((OH - 1 - y) * OW + x) * 4, d = (y * OW + x) * 4;
    for (let c = 0; c < 3; c++) {
      const v = EXPOSURE * ((sunAcc[s + c] / SUN_N) * SUN_C[c] + (skyAcc[s + c] / SKY_N) * SKY_C[c] + (ambAcc[s + c] / AMB_N) * BOUNCE[c]);
      g.data[d + c] = Math.round(255 * Math.min(1, oetf(Math.max(0, v))));
    }
    g.data[d + 3] = 255;
    if (buf[s + 1] > 0.5 && V.y0 + (y + 0.5) / PX < buf[s] * 256) { o.data[d] = g.data[d]; o.data[d + 1] = g.data[d + 1]; o.data[d + 2] = g.data[d + 2]; o.data[d + 3] = 255; }
  }
  const blob = (img) => { const cv = new OffscreenCanvas(OW, OH); cv.getContext('2d').putImageData(img, 0, 0); return cv.convertToBlob({ type: 'image/png' }); };
  return { ground: await blob(g), over: await blob(o) };
}

for (const V of S.views) {
  const { ground, over } = await bake(V);
  await post(`/out?key=${V.key}&layer=ground`, ground);
  await post(`/out?key=${V.key}&layer=over`, over);
}
await post('/done', '');
