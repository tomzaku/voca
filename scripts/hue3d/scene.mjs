// The 3D bake's view of the map, as plain data for page.js. Called once the
// generator's steps have run (it reads their results, runs none itself):
//
//   - the bare land in detail — the map's own painted ground, with only
//     flat things on it — which the bake lays over the 3D ground;
//   - what the land is, cell by cell (how high it stands follows from that);
//   - everything that stands up — buildings, trees, lamps — each with its
//     own painted art, to stand as a cut-out in the light.

import { createHash } from 'node:crypto';
import { Canvas } from '../hue/core/canvas.mjs';
import { drawn } from '../hue/core/world.mjs';
import { T, W, H, PW, PH, HILLS_Y, BASTION, RIVER_BRIDGES, HALF_MOON, BOARDWALK_RUNS, BOARDWALK_Y, WHARF, isWater, onHalfMoon } from '../hue/layout.mjs';
import { level } from '../hue/hills.mjs';
import { ROADS, roadHit, roadRank } from '../hue/roads.mjs';
import { K } from '../hue/hd/art.mjs';
import { DETAIL, renderDetail } from '../hue/hd/render.mjs';
import { drawnArt } from '../hue/hd/drawn.mjs';
import { FLAG } from '../hue/places/citadel.mjs';
import { BUU_THANH } from '../hue/places/tombs.mjs';
import { STONEWORK } from '../hue/draw/tomb.mjs';

/** Cells per tile: the land is classified on a grid this fine (2 map px). */
export const N = 8;

/** A building's two colours, read off its painted art: the roof's from the
 *  upper part (the more vivid half of what's there — tile, not shadow), the
 *  wall's from the lower (the lighter part — wall, not doors and windows). */
function colours(cv) {
  const band = (y0, y1, rank, keep) => {
    const px = [];
    for (let y = Math.floor(cv.h * y0); y < cv.h * y1; y++) for (let x = 0; x < cv.w; x++) {
      const i = (y * cv.w + x) * 4;
      if (cv.d[i + 3] > 200) px.push([cv.d[i], cv.d[i + 1], cv.d[i + 2]]);
    }
    if (!px.length) return [200, 190, 170];
    px.sort((a, b) => rank(b) - rank(a));
    const top = px.slice(0, Math.max(1, Math.floor(px.length * keep)));
    return [0, 1, 2].map((k) => Math.round(top.reduce((s, p) => s + p[k], 0) / top.length));
  };
  const vivid = (p) => Math.max(...p) - Math.min(...p), light = (p) => p[0] + p[1] + p[2];
  return { roof: band(0.05, 0.45, vivid, 0.5), wall: band(0.6, 0.92, light, 0.5) };
}

/** Each road with the box it could reach, so a cell tests only the few near it. */
const REACH = ROADS.map((r) => {
  const xs = r.points.map((p) => p[0] * T), ys = r.points.map((p) => p[1] * T), half = (r.width * T) / 2 + 1;
  return { r, x0: Math.min(...xs) - half, x1: Math.max(...xs) + half, y0: Math.min(...ys) - half, y1: Math.max(...ys) + half };
});

/** What the land is at (mx, my) px: w water · a asphalt · p pavement ·
 *  s stone · f footpath · l lane · g grass (and, from what's drawn on it,
 *  r a rice paddy · b a deck · W a wall · F forest). A road wins over water —
 *  that's a causeway, and the bake drops its sides to the water. */
function landAt(mx, my) {
  let best = null;
  for (const b of REACH) {
    if (mx < b.x0 || mx > b.x1 || my < b.y0 || my > b.y1) continue;
    const hit = roadHit(b.r, mx, my);
    if (!hit) continue;
    const e = (b.r.width * T) / 2 - Math.abs(hit.o);
    const rank = roadRank(b.r), bestRank = best ? roadRank(best.r) : -1;
    if (rank > bestRank || (rank === bestRank && e > best.e)) best = { r: b.r, e };
  }
  const water = isWater(mx, my);
  if (best) {
    const k = best.r.kind;
    if (k === 'street') return best.e < 4 ? 'p' : 'a';
    if (k === 'stone') return 's';
    if (!water) return k === 'path' ? 'f' : 'l';
  }
  return water ? 'w' : 'g';
}

/**
 * The whole map as scene data, and the images it refers to:
 * `{ scene, ground, art }` — `ground` the bare land (a Canvas at detail
 * size), `art` a Map of id → Canvas for the cut-outs.
 */
export function describe({ trees3d = true } = {}) {
  // The bare land, and what stands on it.
  const ground = new Canvas(PW * K, PH * K);
  const stood = new Map();
  renderDetail((key, g) => {
    const p = DETAIL.find((d) => d.key === key), ox = p.x0 * T * K, oy = p.y0 * T * K;
    for (let y = 0; y < g.h; y++) ground.d.set(g.d.subarray(y * g.w * 4, (y + 1) * g.w * 4), ((oy + y) * ground.w + ox) * 4);
  }, { stand: (e, art, x, y, overTo) => { if (!stood.has(e)) stood.set(e, { e, art, x, y, overTo }); } });

  const art = new Map(), sprites = [], trees = [], builds = [], lamps = [], benches = [];
  for (const { e, art: cv, x, y, overTo } of stood.values()) {
    // Above this row (tiles) a thing is drawn over the buddy: it stands in front of whoever is there.
    const zn = (y + overTo) / T;
    const box = { x: x / T, z: (y + cv.h / K) / T, w: cv.w / K / T, h: cv.h / K / T, zn };
    if (e.type === 'tree') trees.push({ ...box, x: box.x + box.w / 2, kind: e.kind });
    else if (e.type === 'structure') builds.push({ ...box, kind: e.cv.spec?.kind ?? 'hall', solid: e.solidRows, ...colours(cv) });
    else if (e.type === 'lamp' || e.type === 'parkLamp' || e.type === 'lantern') lamps.push({ x: (e.x + 1) / T, z: (e.y + 1.5) / T, h: e.type === 'lamp' ? 1.3 : 0.95 });
    else if (e.type === 'bench') benches.push({ x: e.x / T, z: (e.y + 3) / T });
    else {
      // Too small and particular to model (a bicycle, a cyclo): its painted art, stood up as a cut-out.
      const id = createHash('md5').update(cv.d).digest('hex').slice(0, 12);
      art.set(id, cv);
      sprites.push({ id, ...box });
    }
  }
  const forest = drawn.filter((d) => d.type === 'forest').map((d) => [d.tx, d.ty]);

  // What stands on a cell beyond the land itself: a deck over water, a wall, forest.
  const CW = W * N, CH = H * N, u = T / N;
  const special = new Uint8Array(CW * CH);
  const bridges = [];
  const fill = (x0, y0, x1, y1, c, test) => {
    for (let j = Math.max(0, Math.floor(y0 / u)); j < Math.min(CH, Math.ceil(y1 / u)); j++) {
      for (let i = Math.max(0, Math.floor(x0 / u)); i < Math.min(CW, Math.ceil(x1 / u)); i++) {
        if (!test || test((i + 0.5) * u, (j + 0.5) * u)) special[j * CW + i] = c;
      }
    }
  };
  const DECK = 'b'.charCodeAt(0), WALL = 'W'.charCodeAt(0), FOREST = 'F'.charCodeAt(0), PADDY = 'r'.charCodeAt(0);
  for (const d of drawn) {
    if (d.type === 'forest') fill(d.x, d.y, d.x + T, d.y + T, FOREST);
    else if (d.type === 'paddy') fill(d.x, d.y, d.x + d.w, d.y + d.h, PADDY);
    else if (d.type === 'halfMoon') fill((d.cx - d.r - 1) * T, d.cy * T, (d.cx + d.r + 1) * T, (d.cy + d.r + 1) * T, DECK, (mx, my) => onHalfMoon(mx / T, my / T));
    else if (d.type === 'wall') fill(d.x, d.y, d.x + T, d.y + T, WALL);
    else if (d.type === 'boardwalk' || d.type === 'ttDeck') fill(d.x, d.y, d.x + d.w, d.y + d.h, DECK);
    else if (d.type === 'painted' && String(d.art).startsWith('bridge-')) {
      const cv = drawnArt(d.art, d.w * K, d.h * K);
      // A river bridge's deck is its road's columns alone: the arches painted lying flat beside it are
      // built standing up in the bake, and what they were painted on is water again.
      const road = RIVER_BRIDGES.find(([a, b]) => a * T >= d.x - 1 && b * T <= d.x + d.w + 1);
      if (cv && road) {
        bridges.push({ name: d.art.slice(7), x0: d.x / T, x1: (d.x + d.w) / T, y0: d.y / T, y1: (d.y + d.h) / T, a: road[0], b: road[1] });
        fill(road[0] * T, d.y, road[1] * T, d.y + d.h, DECK, (mx, my) => cv.alpha(Math.floor((mx - d.x) * K), Math.floor((my - d.y) * K)) > 128);
      } else if (cv) fill(d.x, d.y, d.x + d.w, d.y + d.h, DECK, (mx, my) => cv.alpha(Math.floor((mx - d.x) * K), Math.floor((my - d.y) * K)) > 128);
    }
  }
  const cells = [], levels = [];
  for (let j = 0; j < CH; j++) {
    let row = '', lv = '';
    for (let i = 0; i < CW; i++) {
      const mx = (i + 0.5) * u, my = (j + 0.5) * u, s = special[j * CW + i];
      const land = landAt(mx, my);
      const c = s === DECK ? 'b' : s === WALL ? 'W' : s === FOREST && land === 'g' ? 'F' : s === PADDY && (land === 'g' || land === 'l') ? 'r' : land;
      row += c;
      lv += Math.min(35, level(mx, my)).toString(36);
    }
    cells.push(row); levels.push(lv);
  }
  const views = DETAIL.map(({ key, x0, y0, x1, y1 }) => ({ key, x0, y0, x1, y1 }));
  return {
    scene: { w: W, h: H, n: N, px: T * K, hillsY: HILLS_Y, cells, levels, sprites, trees, builds, lamps, benches, forest, bastion: BASTION, flag: { ...FLAG }, halfMoon: HALF_MOON, boardwalk: { y: BOARDWALK_Y, runs: BOARDWALK_RUNS }, wharf: WHARF, bridges, buuThanh: BUU_THANH, stonework: STONEWORK, views },
    ground, art,
  };
}
