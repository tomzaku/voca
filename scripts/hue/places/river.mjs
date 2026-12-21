// The river: its islets, the four bridges, Cồn Hến's footbridge, the
// dragon-boat wharf and its boat, and the crossings over the canals.

import { Canvas, hash, mix, noise } from '../core/canvas.mjs';
import { P, ROOF, STREET } from '../core/palette.mjs';
import { deck, drawn, glow, ground, mark, night, used } from '../core/world.mjs';
import { bridgeDeck, lamps, plankDeck } from '../draw/buildings.mjs';
import { BANK_N, BANK_S, BRIDGE_Y0, BRIDGE_Y1, EAST_GATE_Y, ISLETS, T, WHARF, isletE, onBoardwalk } from '../layout.mjs';
import { streetBridge } from '../paint/roads.mjs';

/** Trường Tiền's own deck, not a street's: a paved walkway with its
 *  railing along each edge, then the trusses' riveted steel chords, and
 *  between them a narrow steel roadway — cross-girder seams, a dashed white
 *  line — for the motorbikes. Its shadow on the water to the east. */
function truongTienDeck(tx, tw, y0, y1) {
  const x0 = tx * T, x1 = (tx + tw) * T, w = x1 - x0;
  for (let y = Math.floor(y0); y < y1; y++) {
    ground.set(x1, y + 2, P.shadow, 0.35);
    ground.set(x1 + 1, y + 2, P.shadow, 0.2);
    for (let x = x0; x < x1; x++) {
      const e = Math.min(x - x0, x1 - 1 - x);
      let c;
      if (e < 1) c = y % 4 < 1 ? [236, 240, 244] : [150, 158, 168];                      // railing
      else if (e < 8) c = (y % 6 === 0 || e === 4) ? [190, 182, 170] : mix([218, 210, 198], [206, 198, 186], hash(x, Math.floor(y / 6)) * 0.5);   // walkway
      else if (e < 10) c = (y % 4 === 0 && e === 8) ? [120, 130, 140] : e === 8 ? [214, 222, 230] : [176, 186, 196];   // chord, riveted
      else {
        c = mix([146, 152, 160], [136, 142, 150], noise(x, y, 4));
        if (y % 12 === 0) c = [168, 174, 182];                                          // cross-girder seams
        if (Math.abs(x + 0.5 - (x0 + w / 2)) < 1 && y % 10 < 5) c = [236, 236, 230];   // the dashed line
      }
      ground.set(x, y, c);
    }
  }
  mark(deck, tx, Math.floor(y0 / T), tw, Math.ceil(y1 / T) - Math.floor(y0 / T));
  drawn.push({ type: 'ttDeck', x: x0, y: Math.floor(y0), w, h: Math.ceil(y1) - Math.floor(y0) });
}

/** Its names on the map (see meta.mjs). */
export const LABELS = [
  { text: 'Sông Hương', x: 4, y: 59.3, place: 'songHuong', theme: 'forest', anchor: 'left' },
  { text: 'Cầu Nguyễn Hoàng', x: 23.4, y: 61.4, place: 'nguyenHoang', theme: 'desert', anchor: 'left' },
  { text: 'Cầu Dã Viên', x: 35.4, y: 55, place: 'daVien', theme: 'desert', anchor: 'left' },
  { text: 'Cầu Phú Xuân', x: 69.4, y: 55, place: 'phuXuan', theme: 'desert', anchor: 'left' },
  { text: 'Cầu Trường Tiền', x: 78.4, y: 55, place: 'truongTien', theme: 'desert', anchor: 'left' },
  // Named here since their keepers moved on (to Đông Ba and the royal
  // theatre): the islet, and the dragon boat at its landing.
  { text: 'Cồn Hến', x: 111, y: 39.4, place: 'conHen', theme: 'forest' },
  { text: 'Thuyền rồng', x: 45, y: 57.4, place: 'dragonBoat', theme: 'desert' },
];

export function drawRiver() {
  // The four bridges as painted (art/bridges/run.py — keep the spans in
  // step): where scripts/hue/hd/drawn/ has one, the detail map lays the
  // picture over the whole bridge, road to road, in place of the code's.
  const by0 = Math.floor(BRIDGE_Y0), by1 = Math.ceil(BRIDGE_Y1);
  for (const [name, x0, x1] of [['nguyenHoang', 14.5, 23.5], ['daVien', 31.5, 35.5], ['phuXuan', 65.5, 69.5], ['truongTien', 73.5, 79.5]]) {
    drawn.push({ type: 'painted', art: `bridge-${name}`, x: x0 * T, y: by0, w: (x1 - x0) * T, h: by1 - by0 });
  }
  // The islets, Dã Viên and Cồn Hến: grass with a sandy rim.
  for (const isl of ISLETS) {
    const r = Math.max(isl.rx, isl.ry);
    for (let y = Math.floor(isl.cy - r); y < isl.cy + r; y++) {
      for (let x = Math.floor(isl.cx - r); x < isl.cx + r; x++) {
        const e = isletE(isl, x + 0.5, y + 0.5);
        if (e > 1) continue;
        ground.set(x, y, e > 0.82 ? [206, 190, 150] : mix(P.grass, P.grassLight, noise(x, y, 9)));
      }
    }
  }
  // Phú Xuân: the plain one — even concrete spans on square piers, and a
  // steady line of lamps along its parapets.
  {
    const tx = 66, tw = 3, y0 = BRIDGE_Y0, y1 = BRIDGE_Y1;
    const x0 = tx * T, x1 = (tx + tw) * T;
    bridgeDeck(tx, tw, y0, y1, { rail: [204, 200, 192], post: [150, 146, 140], piers: 4 });
    lamps(x0, x1, y0, y1, 16);
  }

  // Dã Viên: a long concrete deck that touches down on Dã Viên islet midstream —
  // the islet showing on both sides is what makes it this bridge.
  {
    const tx = 32, tw = 3, y0 = BRIDGE_Y0, y1 = BRIDGE_Y1;
    const x0 = tx * T, x1 = (tx + tw) * T;
    bridgeDeck(tx, tw, y0, y1, { rail: [184, 190, 198], post: [120, 126, 134], piers: 2 });
    for (let y = Math.ceil(y0); y < y1; y++) {
      if (y % 12 === 0) ground.rect(x0 + 6, y, tw * T - 12, 1, STREET.asphaltSpeck); // expansion joints
    }
    lamps(x0, x1, y0, y1, 22);
  }

  // Nguyễn Hoàng: the new crossing by Kim Long — a wide deck with a median,
  // under one great arch in imperial yellow hung on cables, standing on
  // V-shaped piers.
  {
    const tx = 19, tw = 4, y0 = BRIDGE_Y0, y1 = BRIDGE_Y1;
    const x0 = tx * T, x1 = (tx + tw) * T, cx = (x0 + x1) / 2;
    for (const py of [BANK_N + 22, (BANK_N + BANK_S) / 2, BANK_S - 26]) {
      for (const [sx, dir] of [[x0 - 2, -1], [x1 + 1, 1]]) {
        for (let k = 0; k < 5; k++) {
          ground.set(sx + dir * k, py - k, [220, 196, 120]);
          ground.set(sx + dir * k, py + k, [220, 196, 120]);
          ground.set(sx + dir * k, py + k + 1, [168, 140, 76]);
        }
      }
    }
    bridgeDeck(tx, tw, y0, y1, { rail: [226, 196, 110], post: [176, 126, 40], piers: 0, median: true });
    for (let y = Math.ceil(y0); y < y1; y++) {
      if (y % 8 < 4) for (const lx of [cx - 14, cx + 13]) ground.set(lx, y, [236, 236, 230]); // lane dashes
    }
    // The arch springs from the median at both banks and leans out west over
    // the water, so its full sweep reads from above. Cables hang back to the deck.
    const gold = [232, 186, 64], goldLight = [250, 222, 128], goldDark = [176, 126, 40];
    const ay0 = y0 + 10, ay1 = y1 - 10, reach = 66;
    for (let y = ay0; y <= ay1; y++) {
      const t = (y - ay0) / (ay1 - ay0);
      const ax = cx - Math.sin(t * Math.PI) * reach;
      if (Math.floor(y) % 5 === 0 && ax < cx - 2) {
        for (let x = Math.ceil(ax) + 3; x < cx; x++) ground.set(x, y, [236, 232, 220], 0.4);
      }
      ground.set(ax - 1, y, goldDark);
      ground.set(ax, y, gold);
      ground.set(ax + 1, y, goldLight);
      if (Math.floor(y) % 2 === 0) glow(ax, y, [255, 200, 90], 2);
      ground.set(ax + 2, y, gold);
      ground.set(ax - 2, y, goldDark);
      ground.set(ax - 4, y + 3, P.shadow, 0.25);
      ground.set(ax - 5, y + 3, P.shadow, 0.15);
    }
  }

  // Trường Tiền: the deck between six great silver-white truss arches, a
  // stone pier wherever two meet. By day it's all silver; at night its
  // lighting gives each span its own colour.
  {
    const tx = 75, tw = 3;
    const x0 = tx * T, x1 = (tx + tw) * T;
    const y0 = BRIDGE_Y0, y1 = BRIDGE_Y1;
    const spans = 6, spanLen = (y1 - y0) / spans;
    // The steelwork and piers either side of the deck are kept on their own
    // too, so the detail map can lay them back over the ironwood boardwalk
    // underneath (parks.mjs), whose planks it redraws in detail.
    const sx0 = x0 - 16, sy0 = Math.floor(y0);
    const steelwork = new Canvas(x1 + 24 - sx0, Math.ceil(y1) + 4 - sy0);
    const paint = (x, y, c, a = 1) => {
      ground.set(x, y, c, a);
      if (Math.floor(x) < x0 || Math.floor(x) >= x1) steelwork.set(x - sx0, y - sy0, c, a);
    };
    const paintRect = (x, y, w, h, c, a = 1) => {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) paint(x + i, y + j, c, a);
    };
    // The piers first, under everything: stone footings in the water. Not
    // where the boardwalk passes — its planks already cover them there.
    const footing = (x, y, w, h, c, a) => {
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        if (!onBoardwalk(Math.floor((x + i) / T), Math.floor((y + j) / T))) paint(x + i, y + j, c, a);
      }
    };
    for (let s = 1; s < spans; s++) {
      const py = Math.round(y0 + s * spanLen);
      footing(x0 - 12, py - 2, x1 - x0 + 24, 5, [168, 164, 156]);
      footing(x0 - 12, py + 3, x1 - x0 + 24, 1, [120, 116, 110]);
      footing(x1 + 13, py, 5, 1, P.glint, 0.7);
    }
    truongTienDeck(tx, tw, y0, y1);
    const steel = [228, 234, 240], steelShade = [150, 162, 174];
    // Huế purple first, then round the colour wheel, one per span.
    const spanLights = [[186, 120, 255], [96, 140, 255], [64, 214, 240], [96, 236, 150], [255, 220, 90], [255, 120, 180]];
    for (const side of [-1, 1]) {
      const base = side < 0 ? x0 - 1 : x1;
      for (let s = 0; s < spans; s++) {
        const sy = y0 + s * spanLen;
        for (let k = 0; k <= spanLen; k++) {
          // The arch bulging outward, drawn in oblique so it reads from above;
          // hangers from the deck's edge out to it.
          const t = k / spanLen;
          const bulge = Math.round(Math.sin(t * Math.PI) * 10);
          const x = base + side * bulge;
          if (k % 3 === 0) for (let b = 1; b < bulge; b++) paint(base + side * b, sy + k, steelShade, 0.8);
          paint(x, sy + k, steel);
          paint(x - side, sy + k, steel);
          paint(x + side, sy + k, steelShade);
          paint(x + side * 2, sy + k + 2, P.shadow, 0.25);
        }
        paintRect(base - 1, Math.floor(sy) - 1, 3, 3, steelShade); // where the arches meet
      }
      for (let y = Math.floor(y0); y < y1; y++) paint(base, y, steel);   // the chord along the deck
    }
    // Its night lights follow the arches as the 3D bake stands them (bridgeB in scripts/hue3d/page.js — keep
    // the two in step): each span leans 0.95 of a tile out over the water and 0.3 up, six from end to end.
    {
      const by0 = Math.floor(y0) / T + 0.05, len = (Math.ceil(y1) / T - 0.05 - by0) / spans;
      const bow = (t) => Math.sin(Math.PI * t) ** 0.75;
      for (const side of [-1, 1]) for (let s = 0; s < spans; s++) {
        const xe = side < 0 ? tx - 0.1 : tx + tw + 0.1, z0 = by0 + s * len + 0.12, l = len - 0.24;
        const at = (t, f) => [(xe + side * 0.95 * f * bow(t)) * T, (z0 + t * l - 0.32 - 0.3 * f * bow(t)) * T];
        for (let k = 0; k <= 60; k++) {
          const t = k / 60, [ox, oy] = at(t, 1);
          glow(ox, oy, spanLights[s], k % 4 === 0 ? 2 : 1);
          // The glow it throws on the water beyond.
          if (k % 3 === 0) night.set(Math.round(ox + side * 3), Math.round(oy + 4), spanLights[s], 0.3);
        }
      }
    }
    drawn.push({ type: 'ttSteel', x: sx0, y: sy0, art: steelwork });
  }

  // Cồn Hến footbridge, from the Gia Hội bank out to the islet.
  plankDeck(101, 39, 7, 2, true);

  // The dragon-boat wharf, out from the south bank's park opposite Phu Văn
  // Lâu, and a boat moored alongside it.
  {
    plankDeck(WHARF.x, WHARF.y, WHARF.w, WHARF.h);
    const x0 = WHARF.x * T, x1 = (WHARF.x + WHARF.w) * T, y0 = WHARF.y * T + 6;
    for (const [px, py] of [[x0, y0], [x1 - 2, y0], [x0, y0 + 40], [x1 - 2, y0 + 40]]) ground.rect(px, py, 2, 3, [96, 66, 44]);
  }
  {
    const bx = 42.3 * T, by = 58 * T, bw = 88, bh = 18;
    for (let x = 0; x < bw; x++) {
      const taper = x < 10 ? Math.round((10 - x) * 0.5) : x > bw - 8 ? Math.round((x - (bw - 8)) * 0.6) : 0;
      for (let y = 6 + taper; y < bh; y++) {
        ground.set(bx + x, by + y, y > bh - 4 ? [120, 40, 32] : y > bh - 7 ? [196, 160, 64] : [178, 52, 40]);
      }
    }
    ground.rect(bx + 6, by + bh, bw - 10, 2, P.shadow, 0.3);
    ground.rect(bx + 24, by + 2, 40, 8, [150, 44, 36]);
    for (let x = 20; x < 68; x++) ground.set(bx + x, by + 1 + (x < 24 || x > 63 ? 0 : 1), ROOF.imperial.base);
    for (let x = 22; x < 66; x++) ground.set(bx + x, by, ROOF.imperial.light);
    for (let x = 28; x < 62; x += 6) ground.rect(bx + x, by + 4, 3, 4, [244, 214, 140]);   // lanterns
    // At night, the seven lanterns under the painted boat's eaves.
    for (let i = 0; i < 7; i++) glow(697 + i * 8, 937, [255, 200, 120], 2);
    ground.rect(bx - 6, by + 2, 6, 8, [196, 160, 64]);       // dragon head
    ground.rect(bx - 9, by + 4, 4, 3, [196, 160, 64]);
    ground.set(bx - 4, by + 4, [40, 30, 30]);
    ground.rect(bx - 3, by, 2, 2, [178, 52, 40]);
    ground.rect(bx + bw - 2, by + 4, 3, 3, [196, 160, 64]);  // tail
    ground.rect(bx + bw, by + 2, 2, 3, [196, 160, 64]);
    // The detail map lays the painted boat (art/boats) over this one; keep
    // the box in step with DRAGON_BOX there.
    drawn.push({ type: 'painted', art: 'dragonBoat', x: 664, y: 916, w: 104, h: 36 });
  }

  // Over the Đông Ba canal: at the east gate and on the riverside road.
  plankDeck(80, EAST_GATE_Y, 5, 2, true);
  // In detail, an old stone bridge with lantern posts (art/canalBridges).
  drawn.push({ type: 'painted', art: 'bridge-dongBaGate', x: 80 * T, y: (EAST_GATE_Y - 0.5) * T, w: 5 * T, h: 3 * T });
  for (const [dx, dy] of [[3, 7], [77, 7], [3, 34], [77, 34]]) glow(80 * T + dx, (EAST_GATE_Y - 0.5) * T + dy, [255, 206, 130], 2);   // its lantern posts
  mark(used, 80, EAST_GATE_Y + 2, 5, 2);                  // no tree's crown over it from just below
  streetBridge(80, 51, 5, 2);
  // Over the An Cựu canal, where the south-bank roads meet it.
  for (const [x, w] of [[20, 2], [48, 3], [69, 3]]) streetBridge(x, 78, w, 4);
}
