// The Citadel (Kinh Thành): walls and moats, the ten gates, Ngọ Môn and Kỳ
// Đài, Phu Văn Lâu on the river — and, inside the walls, the library on its
// island, Tịnh Tâm and the houses.

import { Canvas, mix } from '../core/canvas.mjs';
import { P, ROOF } from '../core/palette.mjs';
import { drawn, glow, ground, mark, night, nightOver, place, used } from '../core/world.mjs';
import { HOUSE, archBridge, citadelGate, palace, plankDeck, roof, stoneSpan, wallRing } from '../draw/buildings.mjs';
import { lightFlagTower, lightPavilion } from '../paint/lights.mjs';
import { BASTION, CITADEL, EAST_GATE_Y, GATES, IMPERIAL, LIBRARY, NGO_MON, SOUTH_GATES, T, gatesOn, inPoly } from '../layout.mjs';

/** Name a building's canvas, so the detailed renders (../hd) draw it as itself. */
const named = (cv, kind) => { cv.spec = { ...cv.spec, kind }; return cv; };

/** The searchlights behind Ngọ Môn on a festival night: where each stands (in
 *  tiles) and the way it leans from straight up, in degrees — a fan of
 *  beams the scene sweeps slowly across the sky. */
export const SEARCHLIGHTS = [[51, 36.6, -50], [53.4, 36.4, -24], [55, 36.3, 0], [56.6, 36.4, 24], [59, 36.6, 50]];

/** Where the flag flies on Kỳ Đài, worked out as it's drawn. */
/** Its names on the map (see meta.mjs). */
export const LABELS = [
  { text: 'Ngọ Môn', x: 55, y: 34.5, place: 'ngoMon' },
  { text: 'Kỳ Đài', x: 55, y: 44, place: 'kyDai' },
  { text: 'Phu Văn Lâu', x: 55, y: 48.8, place: 'phuVanLau' },
  { text: 'Nghênh Lương Đình', x: 55, y: 58.3, place: 'nghenhLuong' },
  { text: 'Tàng Thư Lâu', x: 36, y: 21, place: 'tangThuLau' },
  { text: 'Hồ Tịnh Tâm', x: 55, y: 7.5, place: 'tinhTam' },
  // The gates, named just outside the wall.
  ...GATES.map((g) => ({
    text: g.label,
    place: g.place,
    ...(g.side === 'south' ? { x: g.at + 1, y: CITADEL.moat.y1 - 0.2 }
      : g.side === 'north' ? { x: g.at + 1, y: CITADEL.moat.y0 - 0.4 }
      : g.side === 'west' ? { x: CITADEL.moat.x0 - 2.5, y: g.at + 0.4 }
      : { x: CITADEL.moat.x1 + 2.5, y: g.at + 0.4 }),
  })),
];

export const FLAG = { x: 0, y: 0 };

export function drawCitadel() {
  const CW = { x0: CITADEL.wall.x0, y0: CITADEL.wall.y0, x1: CITADEL.wall.x1, y1: CITADEL.wall.y1 };
  const inGate = (side, v) => gatesOn(side).some((g) => v === g || v === g + 1);
  wallRing(CW, (tx, ty) =>
    (ty === CW.y1 - 1 && (inGate('south', tx) || (tx >= BASTION.x0 && tx < BASTION.x1)))
    || (ty === CW.y0 && inGate('north', tx))
    || (tx === CW.x0 && inGate('west', ty))
    || (tx === CW.x1 - 1 && inGate('east', ty)));
  const IW = IMPERIAL.wall;
  wallRing(IW, (tx, ty) => ty === IW.y1 - 1 && tx >= NGO_MON.x && tx < NGO_MON.x + NGO_MON.w);

  // Causeways over the moats at every gate.
  for (const g of SOUTH_GATES) archBridge(g, CITADEL.wall.y1, 2, CITADEL.moat.y1 - CITADEL.wall.y1, 'ns');
  for (const g of gatesOn('north')) archBridge(g, CITADEL.moat.y0, 2, 2, 'ns');
  for (const g of gatesOn('west')) archBridge(CITADEL.moat.x0, g, 2, 2, 'ew');
  for (const g of gatesOn('east')) archBridge(CITADEL.wall.x1, g, 2, 2, 'ew');
  // Kẻ Trài's lane on over the Đông Ba canal into Gia Hội.
  // In detail, the same old stone bridge as at Đông Ba's gate (river.mjs).
  for (const g of gatesOn('east')) if (g !== EAST_GATE_Y) {
    plankDeck(80, g, 5, 2, true);
    drawn.push({ type: 'painted', art: 'bridge-dongBaGate', x: 80 * T, y: (g - 0.5) * T, w: 5 * T, h: 3 * T });
    for (const [dx, dy] of [[3, 7], [77, 7], [3, 34], [77, 34]]) glow(80 * T + dx, (g - 0.5) * T + dy, [255, 206, 130], 2);
    mark(used, 80, g + 2, 5, 2);                        // no tree's crown over it from just below
  }
  archBridge(54, IMPERIAL.wall.y1, 2, 1, 'ns');          // Trung Đạo, in front of Ngọ Môn

  // Gate houses on the front and back walls, their faces to the outside.
  for (const g of SOUTH_GATES) place(named(citadelGate(), 'gateTower'), g - 1, CITADEL.wall.y1 - 4, 1, { gaps: [g, g + 1], shadow: false });
  for (const g of gatesOn('north')) place(named(citadelGate(), 'gateTower'), g - 1, CITADEL.wall.y0 - 3, 1, { gaps: [g, g + 1], shadow: false });
  // On the side walls, where the passage runs across the view: a tower
  // standing on the wall itself, seen from above — a hipped roof with its ridge
  // along the wall, the tower's south face under the eaves. The road runs
  // through beneath it, so all of it is drawn over the buddy.
  for (const side of ['west', 'east']) {
    const wx = side === 'west' ? CITADEL.wall.x0 : CITADEL.wall.x1 - 1;
    for (const g of gatesOn(side)) {
      const cv = new Canvas(3 * T, 4 * T);
      const x0 = 10, x1 = 38, mid = 24, pal = ROOF.imperial;
      // The tower's south face below the eaves, weathered brick like the
      // front gates', red columns under the roof.
      for (let y = 47; y < 60; y++) for (let x = x0 + 2; x < x1 - 2; x++) cv.set(x, y, (y % 4 === 0 || (x + (Math.floor(y / 4) % 2) * 3) % 6 === 0) ? [118, 84, 68] : [146, 108, 88]);
      cv.rect(x0 + 2, 44, x1 - x0 - 4, 3, [150, 46, 38]);
      for (let x = x0 + 4; x < x1 - 3; x += 6) cv.rect(x, 44, 2, 3, [196, 64, 48]);
      // The roof: tiles running down either side from the ridge.
      for (let y = 6; y < 44; y++) for (let x = x0; x < x1; x++) {
        const d = Math.abs(x + 0.5 - mid);
        cv.set(x, y, d < 2 ? pal.ridge : x === x0 || x === x1 - 1 ? pal.eave : (x - x0) % 3 === 0 ? pal.line : x < mid ? mix(pal.base, pal.light, 0.25) : pal.base);
      }
      cv.rect(x0, 42, x1 - x0, 2, pal.eave);                       // the front eave
      cv.rect(x0 + 2, 6, x1 - x0 - 4, 2, pal.light);               // the back eave, catching the light
      for (const [x, y] of [[x0 - 2, 4], [x1, 4], [x0 - 2, 42], [x1, 42]]) cv.rect(x, y, 2, 2, pal.ridge); // upturned corners
      cv.rect(mid - 3, 2, 6, 4, pal.ridge);                        // ridge ends
      cv.rect(mid - 3, 42, 6, 3, pal.ridge);
      place(named(cv, 'sideGateTower'), wx - 1, g - 1, 0, { shadow: false });
    }
  }

  // Ngọ Môn: a stone base with three arches under the Five Phoenix pavilion.
  {
    const { w, h } = NGO_MON;
    const cv = new Canvas(w * T, h * T);
    const pw = w * T, ph = h * T;
    const baseY = ph - 40;
    const stone = [170, 162, 150], stoneLine = [146, 138, 128];
    cv.rect(0, baseY, pw, 40, stone);
    for (let y = baseY + 4; y < ph; y += 5) for (let x = 0; x < pw; x++) if ((x + (y % 10 < 5 ? 0 : 6)) % 12 === 0) cv.set(x, y, stoneLine);
    for (let y = baseY + 4; y < ph; y += 5) for (let x = 0; x < pw; x++) cv.set(x, y, stoneLine, 0.35);
    cv.rect(0, baseY, pw, 3, [190, 182, 170]);
    // Arches: the centre one is the passage the buddy walks through.
    const archAt = (cx, aw, ah) => {
      cv.rect(cx - aw / 2, ph - ah, aw, ah, [44, 36, 32]);
      cv.rect(cx - aw / 2 + 2, ph - ah - 2, aw - 4, 2, [44, 36, 32]);
    };
    archAt(pw / 2, 18, 22);
    archAt(pw / 2 - 40, 10, 16);
    archAt(pw / 2 + 40, 10, 16);
    // Lầu Ngũ Phụng: a long pavilion with red columns and a two-tier roof
    // (yellow in the middle, glazed green on the wings, as on the real gate).
    const pavY = baseY - 12;
    cv.rect(10, pavY, pw - 20, 12, [150, 46, 38]);
    for (let x = 12; x < pw - 12; x += 6) cv.rect(x, pavY, 2, 12, [196, 64, 50]);
    roof(cv, 6, pavY - 14, 52, 14, ROOF.glazed, 4);
    roof(cv, pw - 58, pavY - 14, 52, 14, ROOF.glazed, 4);
    roof(cv, 58, pavY - 18, pw - 116, 18, ROOF.imperial, 5);
    cv.rect(70, pavY - 26, pw - 140, 8, [150, 46, 38]);
    roof(cv, 64, 8, pw - 128, pavY - 34, ROOF.imperial, 5);
    place(named(cv, 'ngoMon'), NGO_MON.x, NGO_MON.y, 3, { gaps: [54, 55] });

    // By night Ngọ Môn is lit as the real one is: the stone base in cool
    // white light from below, its passages glowing warm, Lầu Ngũ Phụng's
    // columns ablaze under roofs with every eave picked out. Drawn by hand
    // over the gate as the 3D bake builds it (ngoMonB in hue3d/page.js — keep
    // the two in step): a U of stone, its arms a tile nearer than the middle.
    // Everything here is in tiles, a point `up` above the ground showing that
    // many rows higher. The searchlights behind it are the scene's
    // (SEARCHLIGHTS).
    {
      const cx = NGO_MON.x + w / 2, zs = NGO_MON.y + h, zm = zs - 0.95, top = 1.63;
      const cool = [205, 222, 255], warm = [255, 214, 120], amber = [255, 168, 64], eave = [255, 196, 96];
      // Above the row the buddy can stand behind, the light is over him too.
      const fill = (x0, y0, x1, y1, c, a) => {
        for (let y = Math.round(y0 * T); y < Math.round(y1 * T); y++) for (let x = Math.round(x0 * T); x < Math.round(x1 * T); x++) (y < (NGO_MON.y + 3) * T ? nightOver : night).set(x, y, c, a);
      };
      const line = (x0, x1, y) => {
        fill(x0, y, x1, y + 1 / T, eave, 0.95);
        for (let x = x0 + 0.15; x < x1; x += 0.4) glow(x * T, y * T, eave, 1, nightOver);
      };
      // The base, brighter toward the ground, and a lamp at the foot of each stretch.
      for (const [x0, x1, z] of [[NGO_MON.x, NGO_MON.x + 2.7, zs], [cx - 3.3, cx + 3.3, zm], [NGO_MON.x + w - 2.7, NGO_MON.x + w, zs]]) {
        for (let k = 0; k < 8; k++) fill(x0, z - 1.55 + k * 0.19, x1, z - 1.55 + (k + 1) * 0.19, cool, 0.1 + 0.05 * k);
        for (let x = x0 + 0.35; x < x1; x += 0.8) glow(x * T, z * T - 2, [232, 240, 255], 3);
      }
      for (const [dx, aw, ah] of [[0, 1.3, 0.62], [-2.05, 0.8, 0.5], [2.05, 0.8, 0.5]]) {
        fill(cx + dx - aw / 2, zm - ah, cx + dx + aw / 2, zm, warm, dx ? 0.75 : 0.9);
        for (let k = 0; k < 8; k++) { const hw = (aw / 2) * Math.cos(Math.asin((k + 0.5) / 8)); fill(cx + dx - hw, zm - ah - ((k + 1) / 8) * (aw / 2), cx + dx + hw, zm - ah - (k / 8) * (aw / 2), warm, dx ? 0.75 : 0.9); }
      }
      // A roof catching the light: narrower toward its ridge.
      const slope = (mx, w0, y0, w1, y1, a) => {
        for (let k = 0; k < 8; k++) { const hw = w0 + (w1 - w0) * ((k + 0.5) / 8); fill(mx - hw, y0 + (y1 - y0) * ((k + 1) / 8), mx + hw, y0 + (y1 - y0) * (k / 8), amber, a); }
      };
      // The middle hall: both storeys' columns, the two yellow roofs, their eaves and the ridge.
      const zf = zm - 0.22;
      fill(cx - 2.7, zf - top - 0.8, cx + 2.7, zf - top, amber, 0.55);
      fill(cx - 1.8, zf - 0.2 - top - 1.8, cx + 1.8, zf - 0.2 - top - 1.35, amber, 0.55);
      slope(cx, 2.95, zf + 0.2 - top - 1.0, 2.3, zf - top - 1.75, 0.2);
      slope(cx, 2.1, zf + 0.07 - top - 1.8, 1.2, zf - 0.55 - top - 2.4, 0.2);
      line(cx - 2.95, cx + 2.95, zf + 0.2 - top - 1.0);
      line(cx - 2.1, cx + 2.1, zf + 0.07 - top - 1.8);
      line(cx - 1.2, cx + 1.2, zf - 0.55 - top - 2.4);
      for (let x = cx - 2.5; x < cx + 2.6; x += 0.62) glow(x * T, (zf - top - 0.35) * T, [255, 240, 196], 2, nightOver);
      // Each arm: its long pavilion and the roof raised over the south end.
      for (const mx of [NGO_MON.x + 1.35, NGO_MON.x + w - 1.35]) {
        const af = zs - 0.3;
        fill(mx - 1.05, af - top - 0.72, mx + 1.05, af - top, amber, 0.55);
        fill(mx - 0.65, af - 0.3 - top - 1.6, mx + 0.65, af - 0.3 - top - 1.25, amber, 0.55);
        slope(mx, 1.25, af + 0.2 - top - 0.9, 0.9, af - top - 1.5, 0.18);
        slope(mx, 0.85, af - 0.1 - top - 1.61, 0.15, af - 0.75 - top - 2.06, 0.18);
        line(mx - 1.25, mx + 1.25, af + 0.2 - top - 0.9);
        line(mx - 0.85, mx + 0.85, af - 0.1 - top - 1.61);
        for (let x = mx - 0.8; x < mx + 0.9; x += 0.55) glow(x * T, (af - top - 0.3) * T, [255, 240, 196], 2, nightOver);
      }
    }
  }

  // Kỳ Đài: the brick bastion out from the front wall — an arrowhead, its two
  // faces showing where they meet in the point — and on it two more tiers
  // stepping up to the tall flagpole. Drawn after Ngọ Môn because it stands
  // in front of it.
  {
    const POLE = 7;                                      // rows of pole above the bastion's box
    const bw = (BASTION.x1 - BASTION.x0) * T;
    const baseRows = BASTION.y1 - BASTION.y0;
    const cv = new Canvas(bw, (POLE + baseRows) * T);
    const baseY = POLE * T;
    // The footprint in canvas pixels, where it meets the water…
    const at = ([x, y]) => [(x - BASTION.x0) * T, baseY + (y - BASTION.y0) * T];
    const [bl, br, fr, tip, fl] = BASTION.poly.map(at);
    const wallTop = baseY + (CITADEL.wall.y1 - 1 - BASTION.y0) * T;   // the wall row's top edge
    const rise = 10;                                     // a little taller than the wall
    const brick = [148, 90, 72], brickTop = [176, 116, 92], brickLine = [120, 70, 56];
    const brickSide = [128, 76, 60], paving = [164, 118, 96], pavingLine = [142, 100, 80];
    const fillPoly = (pts, color) => {
      const ys = pts.map((p) => p[1]), xs = pts.map((p) => p[0]);
      for (let y = Math.floor(Math.min(...ys)); y < Math.ceil(Math.max(...ys)); y++) {
        for (let x = Math.floor(Math.min(...xs)); x < Math.ceil(Math.max(...xs)); x++) {
          if (inPoly(x + 0.5, y + 0.5, pts)) cv.set(x, y, color(x, y));
        }
      }
    };
    const up = ([x, y]) => [x, y - rise];
    const coursed = (base) => (x, y) => (y % 4 === 0 || (x + (y % 8 < 4 ? 0 : 3)) % 7 === 0) ? brickLine : base;
    // …its two faces (the west catching the light), then its top, paved,
    // running back into the wall's. The flanks run straight out from the
    // wall, so from the front they're only an edge.
    fillPoly([up(fl), fl, tip, up(tip)], coursed(brick));
    fillPoly([up(tip), tip, fr, up(fr)], coursed(brickSide));
    fillPoly([[bl[0], wallTop], [br[0], wallTop], up(br), up(fr), up(tip), up(fl), up(bl)],
      (x, y) => (y % 6 === 0 || x % 10 === 0) ? pavingLine : paving);
    const edgeY = (x) => up(fl)[1] + ((up(tip)[1] - up(fl)[1]) * (x < tip[0] ? x : bw - x)) / tip[0];
    for (let x = 1; x < bw - 3; x += 6) cv.rect(x, Math.round(edgeY(x + 1.5)) - 2, 3, 2, brickTop);   // the parapet
    // The two tiers on top, each a box: its top, then its face.
    const tier = (w, front, h, depth) => {
      const x0 = bw / 2 - w / 2;
      cv.rect(x0, front - h - depth, w, depth, brickTop);
      cv.rect(x0, front - h, w, h, brick);
      for (let y = front - h + 3; y < front; y += 4) for (let x = x0; x < x0 + w; x++) if (x % 7 === (y % 8 < 4 ? 0 : 3)) cv.set(x, y, brickLine);
      cv.rect(x0 + w, front - h + 2, 2, h - 2, [0, 0, 0], 0.25);
    };
    // (The detailed art's tiers, at half its size.) The lower one stands
    // just behind the parapet where its corners meet it.
    const front = Math.floor(edgeY(bw / 2 - 42)) - 2;
    tier(84, front, 20, 20);
    tier(48, front - 23, 16, 14);
    cv.rect(bw / 2 - 5, front - 11, 10, 11, [44, 32, 28]);     // the door in the middle tier
    const poleX = bw / 2 - 1;
    const poleFoot = front - 45;
    cv.rect(poleX, 4, 2, poleFoot - 4, [214, 214, 210]);
    cv.set(poleX, 3, [236, 200, 90]); cv.set(poleX + 1, 3, [236, 200, 90]);
    cv.spec = { kind: 'kyDai' };
    place(cv, BASTION.x0, BASTION.y0 - POLE, baseRows - 1);   // the point's last sliver is in the water
    // Floodlit gold at night, as the real one is.
    lightFlagTower(BASTION.x0 * T, BASTION.y0 * T, T, {
      terraces: [{ x0: 48, x1: 112, y0: -3, y1: 11 }, { x0: 23, x1: 137, y0: 21, y1: 35 }],
      point: { x0: 0, x1: 160, y0: 35, tip: 64, h: 15 },
      pole: { x: 80, y0: -108, y1: -16 },
    });
    // The flag itself isn't painted: WorldScene flies it, waving, at the top
    // of this pole (the `flag` meta point).
    const top = (BASTION.y0 - POLE) * T + 6;
    FLAG.x = BASTION.x0 + (poleX + 2) / T;
    FLAG.y = top / T;
  }

  // Across the road from Kỳ Đài, on a stone landing out over the river: Phu Văn
  // Lâu, the two-storey pavilion where royal edicts and exam results were
  // posted, in the park before Kỳ Đài; and across Lê Duẩn, Nghênh Lương Đình,
  // the little pavilion at the water's edge where the court took the cool
  // air — one behind the other on the axis that runs from the throne hall
  // through Ngọ Môn and Kỳ Đài down to the water.
  stoneSpan(52, 50, 6, 2, { paved: true });                // shallow: the moat's V comes down behind it
  {
    // As wide as its landing: a railed stone terrace, the open ground floor
    // of red columns, the upper storey's lattice under two yellow roofs.
    const cv = new Canvas(6 * T, 4 * T);
    const W = 6 * T, H = 4 * T;
    const red = [150, 46, 38], col = [196, 70, 52];
    cv.rect(0, H - 10, W, 10, [184, 176, 164]);
    cv.rect(0, H - 10, W, 2, [206, 198, 186]);
    for (let x = 2; x < W - 2; x += 4) cv.rect(x, H - 14, 2, 4, [206, 198, 186]);
    cv.rect(2, H - 15, W - 4, 1, [206, 198, 186]);
    for (let x = 12; x < W - 10; x += 12) cv.rect(x, H - 30, 3, 20, col);
    cv.rect(10, H - 31, W - 20, 2, red);
    roof(cv, 4, H - 40, W - 8, 10, ROOF.imperial, 4);
    cv.rect(22, H - 50, W - 44, 10, red);
    for (let x = 24; x < W - 24; x += 5) cv.rect(x, H - 49, 2, 8, [226, 178, 64]);
    roof(cv, 16, H - 60, W - 32, 10, ROOF.imperial, 5);
    // Open on all sides, as the real one is: the park's path runs through under it.
    place(named(cv, 'phuVanLau'), 52, 47, 1, { gaps: [52, 53, 54, 55, 56, 57] });
    // Lit over the river at night, as the real one is.
    lightPavilion(52 * T, 47 * T, 3 * T, {
      roofs: [
        { ridge: [20, 76, 9], eave: [4, 92, 25] },
        { ridge: [12, 84, 32], eave: [-1, 97, 45] },
      ],
      lamps: [[21, 29], [34, 29], [47, 29], [60, 29], [73, 29]],
      hall: { x0: 5, x1: 91, y0: 46, y1: 57, columns: [5, 19, 33, 47, 61, 75, 89] },
      terrace: { x0: 1, x1: 95, y0: 57, y1: 78 },
    });
  }
  stoneSpan(52, 54, 6, 3);
  {
    const cv = new Canvas(2 * T, 2 * T);
    cv.rect(2, 24, 28, 8, [184, 176, 164]);
    cv.rect(2, 24, 28, 2, [206, 198, 186]);
    for (const x of [5, 15, 25]) cv.rect(x, 13, 2, 11, [196, 70, 52]);
    roof(cv, 1, 4, 30, 10, ROOF.imperial, 4);
    place(named(cv, 'nghenhLuong'), 54, 55, 1);
    lightPavilion(54 * T, 55 * T, T, {
      roofs: [{ ridge: [4, 28, 6], eave: [0, 32, 23] }],
      hall: { x0: 4, x1: 28, y0: 24, y1: 27, columns: [4, 15, 26] },
      terrace: { x0: 1, x1: 31, y0: 27, y1: 33 },
    });
    // Steps down into the river from its landing.
    for (let i = 0; i < 3; i++) ground.rect(55 * T - 6 + i * 2, 57 * T + i * 3, 14 - i * 4, 3, i % 2 ? P.stoneEdge : P.stone);
  }
}

export function drawCitadelGrounds() {
  // Tàng Thư Lâu: two storeys on a raised stone base, glazed green roofs, on
  // its island in Học Hải lake; a plank bridge crosses to it from the south.
  {
    plankDeck(LIBRARY.bridgeX, LIBRARY.lake.y + LIBRARY.lake.h - 2, 2, 2);
    const cv = palace({ w: 6, h: 5, roofPal: ROOF.glazed, wall: [134, 56, 42], pillar: [190, 152, 92] });
    const pw = cv.w, ph = cv.h;
    cv.rect(1, ph - 7, pw - 2, 7, [172, 164, 152]);
    cv.rect(1, ph - 7, pw - 2, 2, [196, 188, 176]);
    for (let x = 4; x < pw - 4; x += 6) cv.rect(x, ph - 4, 3, 2, [150, 142, 132]);
    for (const wx of [12, pw - 24]) {
      cv.rect(wx, ph - 26, 12, 12, [214, 186, 120]);
      for (let k = 0; k < 12; k += 3) { cv.rect(wx + k, ph - 26, 1, 12, [120, 84, 52]); cv.rect(wx, ph - 26 + k, 12, 1, [120, 84, 52]); }
    }
    place(named(cv, 'tangThuLau'), LIBRARY.island.x + 1, LIBRARY.island.y, 3);
  }

  // A small pavilion on Tịnh Tâm lake, a stone causeway out to it from the
  // south shore.
  stoneSpan(55, 10, 1, 3);
  {
    const cv = new Canvas(3 * T, 3 * T);
    cv.rect(4, 36, 40, 12, [184, 176, 164]);
    for (let x = 8; x < 42; x += 8) cv.rect(x, 26, 2, 10, [160, 50, 40]);
    roof(cv, 6, 12, 36, 14, ROOF.imperial, 4);
    cv.spec = { kind: 'tinhTamPavilion' };
    place(cv, 54, 7, 2, { shadow: false });
  }

  // Kinh Thành neighbourhoods inside the walls.
  for (const [x, y, pal] of [[33, 7, ROOF.dark], [38, 7, ROOF.terra], [67, 7, ROOF.moss], [72, 7, ROOF.dark], [31, 33, ROOF.terra], [38, 33, ROOF.plum]]) {
    place(HOUSE(pal), x, y, 2);
  }

}
