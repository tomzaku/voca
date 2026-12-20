// High-detail patches: parts of the map drawn a second time at twice the
// resolution, which the game lays over the ordinary map in the same place —
// the walls and paths are the map's own, only the drawing is finer.
//
// A patch starts from the map's pixels, enlarged. Then the ground — grass,
// roads, water — is shaded afresh at the finer size, and the things that
// have detailed art (./art.mjs: houses, the market, trees, lamps, parked
// bikes) are lifted out and drawn again in detail. Anything without its own
// art yet stays as the enlarged map shows it.

import { Canvas, hash, mix, noise } from '../core/canvas.mjs';
import { P, STREET } from '../core/palette.mjs';
import { drawn, ground, over } from '../core/world.mjs';
import { cliff as cliffAt } from '../hills.mjs';
import { H as MAP_H, RIVER_BRIDGES, T, W as MAP_W, isWater } from '../layout.mjs';
import { grassColor, tinted } from '../paint/terrain.mjs';
import { mountainRoad, shade } from '../paint/roads.mjs';
import { WATER, waterColor } from '../paint/water.mjs';
import { ROADS, roadHit } from '../roads.mjs';
import { K, pathLantern, bench, bicycle, boardwalk, cyclo, flowerBed, fountain, dragonBoat, forestCanopy, halfMoon, house, kyDai, ladder, lamp, market, paddy, parkLamp, sampan, tree, truongTienDeck, wallTile } from './art.mjs';
import { anDinh, cheStall, foodStallGroup, gaHue, planterTree, gardenHouse, gateTower, haiBaTrung, hienLam, ngoMon, nghenhLuong, phuVanLau, quocHoc, quocHocGate, saigonMorin, sideGateTower, stele, tangThuLau, thaiHoa, thienMuBell, thienMuHall, thienMuTower, vanMieu } from './landmarks.mjs';
import { biDinh, biDinhKhaiDinh, biDinhMinhMang, daiHongMon, grave, minhLau, obelisk, thienDinh, tombGate, tombHall, xungKhiem } from './tombs.mjs';
import { drawnArt, drawnVariant, hasDrawn } from './drawn.mjs';
import { canChanh, causeway, daiCungMon, dienTho, duyetThiDuong, lotus, sideHall, thaiMieu, theMieu, tinhTamPavilion, truongSanh } from './imperial.mjs';

/** The buildings with detailed art of their own, by the name their canvas
 *  carries (cv.spec.kind); other halls with windows are drawn as houses. */
/** A ladder's repeating rows (one rung's worth). */
const LADDER = ladder(6);

const BUILDINGS = {
  ngoMon, thaiHoa, hienLam, thienMuTower, thienMuBell, thienMuHall, vanMieu, stele, tangThuLau,
  gaHue, haiBaTrung, quocHoc, quocHocGate, saigonMorin, anDinh, gateTower, sideGateTower, phuVanLau, nghenhLuong, cheStall,
  biDinh, biDinhKhaiDinh, biDinhMinhMang, daiHongMon, grave, minhLau, thienDinh, tombGate, xungKhiem,
  market, planterTree, kyDai, fountain, halfMoon, theMieu, thaiMieu, dienTho, truongSanh, canChanh, sideHall, daiCungMon, duyetThiDuong, tinhTamPavilion };

/** The patches, in tiles: the whole map, in pieces small enough for any
 *  GPU's largest texture (40 × 41 tiles is 1280 × 1312 px). */
const PATCH_W = 40, PATCH_H = 41;
export const DETAIL = [];
for (let y0 = 0; y0 < MAP_H; y0 += PATCH_H) {
  for (let x0 = 0; x0 < MAP_W; x0 += PATCH_W) {
    DETAIL.push({ key: `${x0 / PATCH_W}-${y0 / PATCH_H}`, x0, y0, x1: Math.min(MAP_W, x0 + PATCH_W), y1: Math.min(MAP_H, y0 + PATCH_H) });
  }
}

const same = (d, i, c) => d[i] === c[0] && d[i + 1] === c[1] && d[i + 2] === c[2];

/** Grass at detail size: three greens, blades, the odd flower; the hills'
 *  tint over it below the city. */
export function grassAt(X, Y, mx, my) {
  const c = flatGrassAt(X, Y);
  return tinted(c, mx, my);
}
function flatGrassAt(X, Y) {
  const n = noise(X, Y, 22) * 0.6 + noise(X, Y, 7) * 0.4;
  let c = n < 0.4 ? [102, 162, 72] : n > 0.62 ? [122, 182, 84] : [112, 172, 78];
  const h = hash(X, Y);
  if (h < 0.03) c = [86, 144, 62];
  else if (h < 0.045) c = [146, 198, 104];
  if (hash(X * 3 + 1, Y * 7 + 2) < 0.0025) c = [[250, 250, 240], [250, 214, 110], [236, 160, 190]][Math.floor(hash(X, Y * 5) * 3)];
  return c;
}

/** Water at detail size: the map's own bands (paint/water.mjs), the grain
 *  and flecks finer. */
export function waterAt(X, Y, mx, my) {
  return waterColor(X, Y, mx, my, K);
}
const WATER_TONES = Object.values(WATER);

/** A road at detail size: finer pavement slabs, asphalt grain, a crisp kerb. */
function roadAt(X, Y, mx, my, roads) {
  let best = null;
  for (const r of roads) {
    const hit = roadHit(r, mx, my);
    if (!hit) continue;
    const e = (r.width * T) / 2 - Math.abs(hit.o);
    // A footpath gives way to any road or paved way it meets.
    const path = r.kind === 'path', bestPath = best?.r.kind === 'path';
    if (!best || (bestPath && !path) || (path === bestPath && e > best.e)) best = { r, e, o: hit.o, s: hit.s };
  }
  if (!best) return null;
  const { r, e, o, s } = best;
  if (r.kind === 'street') {
    if (e < 1) return STREET.kerbShadow;
    if (e < 4) {
      const tile = hash(Math.floor(X / 6), Math.floor(Y / 6));
      return (X % 6 === 0 || Y % 6 === 0) ? STREET.pavementJoint : mix(STREET.pavement, STREET.pavementJoint, tile * 0.35);
    }
    if (e < 5) return e < 4.5 ? [242, 238, 230] : STREET.kerb;
    let c = mix(STREET.asphalt, STREET.asphaltDark, noise(X, Y, 9));
    if (hash(X, Y) < 0.06) c = STREET.asphaltSpeck;
    if (r.main && Math.abs(o) < 1 && s % 18 < 10) c = STREET.centreLine;
    return c;
  }
  if (r.kind === 'mountain') return mountainRoad(X, Y, e, o, s, (r.width * T) / 2, K) ?? grassAt(X, Y, mx, my);
  if (r.kind === 'path') {
    if (e < 1) return [184, 168, 136];
    const h = hash(X, Y);
    return h < 0.16 ? [200, 186, 156] : h < 0.22 ? [244, 236, 220] : mix([222, 210, 182], [212, 198, 168], noise(X, Y, 6));
  }
  if (r.kind === 'stone') {
    if (e < 1) return [118, 110, 98];
    if (e < 2) return [226, 220, 208];
    if (e < 3) return P.stoneEdge;
    if (r.stairs) {
      const t = Y % 10;
      return t < 2 ? [104, 96, 86] : t < 3 ? [236, 230, 218] : mix(P.stone, P.stoneJoint, hash(Math.floor(X / 12), Math.floor(Y / 10)) * 0.4 + hash(X, Y) * 0.1 + (t > 7 ? 0.15 : 0));
    }
    const row = Math.floor(Y / 16), col = Math.floor((X + (row % 2) * 8) / 16);
    if (Y % 16 === 0 || (X + (row % 2) * 8) % 16 === 0) return P.stoneJoint;
    return mix(P.stone, P.stoneJoint, hash(col, row) * 0.4 + hash(X, Y) * 0.1);
  }
  // A lane: packed earth, pebbles, soft ruts, grass growing in at the edges.
  const half = (r.width * T) / 2;
  if (e < 2.5 && noise(X, Y, 6) * (2.5 - e) > 0.9) return grassAt(X, Y, mx, my);
  let c = mix(P.dirt, P.dirtSpeck, noise(X, Y, 12) * 0.6);
  const rut = Math.abs(Math.abs(o) - half * 0.4);
  if (rut < 2) c = mix(c, [166, 142, 104], 0.35 * (1 - rut / 2));
  const h = hash(X, Y);
  if (h < 0.025) c = [226, 210, 180];
  else if (h < 0.04) c = [160, 136, 100];
  if (e < 2.5 && noise(X, Y, 6) * (2.5 - e) > 0.45) c = mix(c, [102, 162, 72], 0.5);
  return c;
}

/** Paving in detail, the walking street's slabs (`w, h` detail px; `X0, Y0`
 *  where it starts on the map, so its joints line up with the street's). */
function paving(w, h, X0, Y0) {
  const cv = new Canvas(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const X = X0 + x, Y = Y0 + y;
    const row = Math.floor(Y / 16), col = Math.floor((X + (row % 2) * 8) / 16);
    let c = (Y % 16 === 0 || (X + (row % 2) * 8) % 16 === 0) ? P.stoneJoint : mix(P.stone, P.stoneJoint, hash(col, row) * 0.4 + hash(X, Y) * 0.1);
    const e = Math.min(x, y, w - 1 - x, h - 1 - y);
    if (e < 2) c = [118, 110, 98];
    else if (e < 4) c = [226, 220, 208];
    else if (e < 6) c = P.stoneEdge;
    cv.set(x, y, c);
  }
  return cv;
}

/** Lift a thing out: wherever its old pixels were, mark the patch to be
 *  shaded afresh as ground. */
function liftOut(clear, overD, W, H, ox, oy, e) {
  const { cv } = e;
  for (let j = 0; j < cv.h; j++) for (let i = 0; i < cv.w; i++) {
    if (!cv.alpha(i, j)) continue;
    for (let dy = 0; dy < K; dy++) for (let dx = 0; dx < K; dx++) {
      const X = (e.x + i - ox) * K + dx, Y = (e.y + j - oy) * K + dy;
      if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      clear[Y * W + X] = 1;
      if (j < e.overTo) overD[(Y * W + X) * 4 + 3] = 0;
    }
  }
}

/** A map-resolution canvas at detail resolution, pixel for pixel. */
function enlarge(cv) {
  const out = new Canvas(cv.w * K, cv.h * K);
  for (let Y = 0; Y < out.h; Y++) for (let X = 0; X < out.w; X++) {
    const s = (Math.floor(Y / K) * cv.w + Math.floor(X / K)) * 4, d = (Y * out.w + X) * 4;
    for (let k = 0; k < 4; k++) out.d[d + k] = cv.d[s + k];
  }
  return out;
}

/** An ordinary house in detail: one of the painted ones for its size where
 *  there are (the neighbourhoods' small and larger houses, the Kim Long
 *  garden houses),
 *  picked by where it stands; else the code's. */
function houseArt(e) {
  const spec = e.cv.spec, seed = e.tx * 131 + e.ty * 17;
  if (spec.windows) return drawnVariant(`house${spec.w}`, spec.w * 32, spec.h * 32, seed) || house(spec);
  if (spec.w === 4 && spec.h === 4) return drawnVariant('garden4', 128, 128, seed) || gardenHouse(spec);
  return null;
}

/** The small things drawn straight onto a patch: each one's box about its
 *  point (width, height, how far up and left it reaches, map px). */
const SMALL = {
  lamp: [3, 13, 11, 1], lantern: [7, 14, 13, 1], bike: [13, 10, 9, 1], lotus: [9, 7, 4, 4], cyclo: [19, 15, 14, 1],
  bed: [20, 10, 5, 10], bench: [13, 8, 5, 6], parkLamp: [3, 11, 9, 1],
  sampan: [32, 13, 2, 3], dragonBoat: [50, 14, 2, 5],
};
/** Those of them that stand up from the ground, and what draws each. */
const STANDING = {
  lamp, lantern: pathLantern, bike: (g, X, Y, e) => bicycle(g, X, Y, e.frame), cyclo, bench, parkLamp,
};
/** What stands up from the ground — a building, a tree, a lamp — rather
 *  than lying on it: the 3D bake (../../hue3d) stands these up as cut-outs. */
// A side-wall gate tower blocks nothing — the road runs under it — but it is a building all the same.
const stands = (e) => e.type === 'tree' || (e.type === 'structure' && (e.solidRows > 0 || e.cv.spec?.kind === 'sideGateTower')) || e.type in STANDING;
/** A small standing thing on a canvas of its own, with a margin: the art,
 *  and where its top-left is on the map. */
function smallArt(e) {
  const [w, h, top, left] = SMALL[e.type], M = 2;
  const cv = new Canvas((w + M * 2) * K, (h + M * 2) * K);
  STANDING[e.type](cv, (left + M) * K, (top + M) * K, e);
  return { art: cv, x: e.x - left - M, y: e.y - top - M };
}

/**
 * Draw the patches, handing each to `write(key, ground, over)`.
 *
 * With `split`, what stands up is left off the patch and handed to
 * `split.stand(e, art, x, y, overTo)` instead (map px; once per patch it
 * shows in), so `ground` comes out as the bare land with only flat things
 * on it.
 */
export function renderDetail(write, split = null) {
  return DETAIL.map(({ key, x0, y0, x1, y1 }) => {
    const ox = x0 * T, oy = y0 * T;
    const W = (x1 - x0) * T * K, H = (y1 - y0) * T * K;
    const g = new Canvas(W, H), o = new Canvas(W, H);
    // The map's own pixels, enlarged.
    for (let Y = 0; Y < H; Y++) for (let X = 0; X < W; X++) {
      const s = ((oy + (Y >> 1)) * ground.w + ox + (X >> 1)) * 4, d = (Y * W + X) * 4;
      for (let k = 0; k < 4; k++) { g.d[d + k] = ground.d[s + k]; o.d[d + k] = over.d[s + k]; }
    }
    const inside = (e, w, h) => e.x + w > ox && e.x < ox + (x1 - x0) * T && e.y + h > oy && e.y < oy + (y1 - y0) * T;

    // What gets drawn again in detail.
    const redraw = [];
    const forest = [];
    const ladderTiles = [];
    for (const e of drawn) {
      if (e.type === 'structure') {
        if (!inside(e, e.cv.w, e.cv.h)) continue;
        const spec = e.cv.spec;
        const art = drawnArt(spec?.kind, e.cv.w * K, e.cv.h * K) ?? (spec?.kind === 'tombHall' ? tombHall(e.cv.spec) : spec?.kind === 'obelisk' ? obelisk(spec) : spec?.kind === 'foodStall' ? foodStallGroup(spec.counters, spec.awning) : spec?.kind === 'quocHocGate' ? quocHocGate(spec) : BUILDINGS[spec?.kind]?.() ?? (spec?.kind === 'hall' ? houseArt(e) : null));
        if (art) redraw.push({ e, art, bottom: e.y + e.cv.h, overTo: e.overTo });
      } else if (e.type === 'tree') {
        if (!inside(e, e.cv.w, e.cv.h)) continue;
        const seed = e.tx * 131 + e.ty * 17;
        const art = drawnVariant(e.kind, e.cv.w * K, e.cv.h * K, seed) ?? tree(e.kind, e.cv.w, e.cv.h, seed);
        if (art) redraw.push({ e, art, bottom: e.y + e.cv.h, overTo: e.overTo });
      } else if (e.type === 'busShelter') {
        continue;                                   // drawn as the map has it
      } else if (e.type === 'paddy') {
        if (!inside(e, e.w, e.h)) continue;
        redraw.push({ e, art: paddy(e.w * K, e.h * K, e.stage), bottom: e.y - 1500, overTo: 0 });
      } else if (e.type === 'parterre') {
        if (!inside(e, e.w, e.h)) continue;
        redraw.push({ e, art: e.art, bottom: e.y - 1500, overTo: 0 });
      } else if (e.type === 'ladder') {
        if (!inside(e, 16, 24)) continue;
        ladderTiles.push(e);
      } else if (e.type === 'wall') {
        if (!inside(e, 16, 16)) continue;
        redraw.push({ e, art: wallTile(e.horizontal, e.tx * 7 + e.ty), bottom: e.y - 2000, overTo: 0 });
      } else if (e.type === 'forest') {
        if (inside(e, 16, 16) || inside({ x: e.x - 16, y: e.y - 16 }, 48, 48)) forest.push(e);
      } else if (e.type === 'ttDeck') {
        if (!inside(e, e.w, e.h) || hasDrawn('bridge-truongTien')) continue;   // painted whole instead
        redraw.push({ e, art: truongTienDeck(e.w * K, e.h * K), bottom: e.y - 1000, overTo: 0 });
      } else if (e.type === 'ttSteel') {
        // Trường Tiền's arches and piers, enlarged, laid back over the
        // boardwalk that passes under them.
        if (!inside(e, e.art.w, e.art.h) || hasDrawn('bridge-truongTien')) continue;
        redraw.push({ e, art: enlarge(e.art), bottom: e.y + e.art.h, overTo: 0 });
      } else if (e.type === 'boardwalk') {
        if (!inside(e, e.w, e.h)) continue;
        redraw.push({ e, art: boardwalk(e.w * K, e.h * K), bottom: e.y, overTo: 0 });
      } else if (e.type === 'span') {
        if (!inside(e, e.w, e.h)) continue;
        // A wide landing is paved like the walking street; a narrow one is a causeway.
        redraw.push({ e, art: e.paved ? paving(e.w * K, e.h * K, e.x * K, e.y * K) : causeway(e.w * K, e.h * K), bottom: e.y - 1500, overTo: 0 });
      } else if (e.type === 'halfMoon') {
        continue;   // the 3D bake's alone: its deck is the land there, its rails are built
      } else if (e.type === 'painted') {
        let art = drawnArt(e.art, e.w * K, e.h * K);
        // For the 3D bake a river bridge is its deck alone: the arches and piers painted lying beside it
        // are built standing up there, and left in they show a second time on the banks.
        const road = split && art && RIVER_BRIDGES.find(([a, b]) => a * 16 >= e.x - 1 && b * 16 <= e.x + e.w + 1);
        if (road) {
          const cut = new Canvas(art.w, art.h), X0 = (road[0] * 16 - e.x) * K, X1 = (road[1] * 16 - e.x) * K;
          for (let Y = 0; Y < art.h; Y++) for (let X = X0; X < X1; X++) { const i = (Y * art.w + X) * 4; cut.d.set(art.d.subarray(i, i + 4), i); }
          art = cut;
        }
        if (art && inside(e, e.w, e.h)) redraw.push({ e, art, bottom: e.y + e.h, overTo: 0 });
      } else if (inside(e, 1, 1)) {
        redraw.push({ e, bottom: e.y });
      }
    }

    // Lift the old pixels out, then shade the ground afresh: everywhere it
    // was lifted, and every untouched pixel of plain grass, road or water.
    // The roads that reach this patch.
    const roads = ROADS.filter((r) => {
      const xs = r.points.map((p) => p[0]), ys = r.points.map((p) => p[1]), half = r.width / 2;
      return Math.max(...xs) + half >= x0 && Math.min(...xs) - half <= x1 && Math.max(...ys) + half >= y0 && Math.min(...ys) - half <= y1;
    });
    const clear = new Uint8Array(W * H);
    for (const { e, art } of redraw) {
      if (art && e.cv) liftOut(clear, o.d, W, H, ox, oy, e);
      else if (e.type === 'painted') {
        // Under a painted bridge or boat the code's deck, arches and steel come out:
        // the water, banks and roads are shaded afresh, the picture laid on top.
        for (let Y = Math.max(0, (e.y - oy) * K); Y < Math.min(H, (e.y + e.h - oy) * K); Y++) {
          for (let X = Math.max(0, (e.x - ox) * K); X < Math.min(W, (e.x + e.w - ox) * K); X++) clear[Y * W + X] = 1;
        }
      }
      else if (!art) {
        // Its box about (x, y): width, height, how far up and left it reaches.
        const [w, h, top, left] = SMALL[e.type];
        for (let Y = (e.y - top - oy) * K; Y < (e.y - top + h - oy) * K; Y++) for (let X = (e.x - left - ox) * K; X < (e.x - left + w - ox) * K; X++) {
          if (X >= 0 && Y >= 0 && X < W && Y < H) clear[Y * W + X] = 1;
        }
      }
    }
    for (let Y = 0; Y < H; Y++) {
      for (let X = 0; X < W; X++) {
        const mx = ox + (X + 0.5) / K, my = oy + (Y + 0.5) / K;
        const i = Y * W + X, d = g.d, p = i * 4;
        const fx = Math.floor(mx), fy = Math.floor(my);
        let c = null;
        if (isWater(mx, my)) {
          if (clear[i] || (d[p + 2] > d[p] + 40 && d[p + 2] > d[p + 1]) || WATER_TONES.some((t) => same(d, p, t))) c = waterAt(X, Y, mx, my);
        } else {
          const road = roadAt(X, Y, mx, my, roads);
          const grass = same(d, p, grassColor(fx, fy));
          if (road) {
            const plain = shade(fx, fy);
            // Lanes fray into the grass, so their edge pixels count as plain too.
            if (clear[i] || (plain && same(d, p, plain)) || (!plain && grass)) c = road;
          } else if (clear[i] || grass) c = grassAt(X, Y, mx, my);
        }
        if (c) g.set(X, Y, c);
      }
    }

    // The forest's canopy, in passes over the whole patch, before the rest.
    if (forest.length) forestCanopy(g, forest, ox, oy);

    // Ladders over the cliff faces, after the ground is shaded afresh.
    for (const e of ladderTiles) {
      for (let Y = (e.y - oy) * K; Y < (e.y + 24 - oy) * K; Y++) {
        const my = oy + Y / K;
        if (cliffAt(e.tx * T + 8, my)?.face === undefined) continue;
        const X = (e.tx * T + 3 - ox) * K - 2, r = Y % 6;
        g.blit(LADDER, X, Y - r, [r, r + 1]);
      }
    }

    // The things, in detail, back to front.
    redraw.sort((a, b) => a.bottom - b.bottom);
    for (const { e, art, overTo } of redraw) {
      const X = (e.x - ox) * K, Y = (e.y - oy) * K;
      if (split && stands(e)) {
        if (art) split.stand(e, art, e.x, e.y, overTo ?? 0);
        else { const s = smallArt(e); split.stand(e, s.art, s.x, s.y, 0); }
        continue;
      }
      if (art) {
        g.blit(art, X, Y);
        o.blit(art, X, Y, [0, overTo * K]);
      } else if (e.type === 'lamp') lamp(g, X, Y);
      else if (e.type === 'lantern') pathLantern(g, X, Y);
      else if (e.type === 'bike') bicycle(g, X, Y, e.frame);
      else if (e.type === 'cyclo') cyclo(g, X, Y);
      else if (e.type === 'lotus') lotus(g, X, Y, e.flower);
      else if (e.type === 'sampan') sampan(g, X, Y, e.flip);
      else if (e.type === 'dragonBoat') dragonBoat(g, X, Y);
      else if (e.type === 'bed') flowerBed(g, X, Y);
      else if (e.type === 'bench') bench(g, X, Y);
      else if (e.type === 'parkLamp') parkLamp(g, X, Y);
    }
    write(key, g, o);
    return { key, x: ox, y: oy, ground: `hue-detail-${key}-ground.png`, over: `hue-detail-${key}-over.png` };
  });
}
