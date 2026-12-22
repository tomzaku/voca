// The road network, laid out like the real city: Lê Duẩn and Trần Hưng Đạo
// along the Citadel's front, turning north-east with the river as Chi Lăng;
// Lê Lợi on the south bank; Hùng Vương running south-east from Phú Xuân
// bridge over the An Cựu canal; Điện Biên Phủ south past the station into the
// hills; the lanes of Kim Long and Gia Hội; the winding tombs' road; and the
// paved courts of the Citadel.
//
// A road is a path (tile coordinates) with a width, of one of three kinds:
//   street — asphalt between kerbs and pavements; `main` ones have a centre line
//   lane   — packed dirt with wheel ruts and grass creeping in at the edges
//   stone  — paved: the Citadel's courts, forecourts, the walking street
//   path   — gravel: the footpaths winding through the riverside parks
//   mountain — a path of packed earth, grass growing over its edges: the
//            ways that climb into the tomb hills
// A `court` is paved ground that things stand on — the library's island, the
// esplanade under Kỳ Đài, the walking street round its fountain.
// Its ends are cut square, so a straight road is exactly the rectangle it
// covers; where it bends, the bend is rounded.
//
// Roads are only paint — anything that isn't a wall is walkable — but they
// show where the city expects you, and keep houses and trees off them.

import { EAST_GATE_Y, H, SOUTH_GATES, T, W, WEST_GATE_Y, isWater, polyline } from './layout.mjs';

/** Points round an ellipse, closed with a little overlap so the ring's
 *  square ends don't leave a notch where they meet. */
const ringAround = (cx, cy, rx, ry, n) => Array.from({ length: n + 2 }, (_, i) => {
  const a = (i / n) * Math.PI * 2;
  return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
});
/** The parks' paths: [from x, to x, at y] — each one unbroken, passing
 *  under the bridges, through the landings and the gates' paved ways: the
 *  north park's under Lê Duẩn (over the Đông Ba canal on a footbridge), the
 *  south park's above Lê Lợi either side of the walking street, and the gate
 *  parks' between the Citadel's moat and Lê Duẩn. */
export const PARK_PATHS = [
  [1, 95, 54],
  [1, 50, 64.2], [75, 96, 64.2],
  [29, 79, 50.2],                       // clear of the moat's V round Kỳ Đài
];
/** A gently winding line from x0 to x1 about row y. */
const wavy = (x0, x1, y) => Array.from({ length: Math.max(2, Math.round(x1 - x0) + 1) }, (_, i) => {
  const x = x0 + ((x1 - x0) * i) / Math.max(1, Math.round(x1 - x0));
  return [x, y + Math.sin(x * 0.7) * 0.3];
});
/** A smooth curve through `points` (Catmull–Rom), `n` steps a span — for
 *  the hill roads, which bend round the slopes instead of zig-zagging. */
const curve = (points, n = 6) => {
  const out = [points[0]];
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)], p1 = points[i], p2 = points[i + 1], p3 = points[Math.min(points.length - 1, i + 2)];
    for (let j = 1; j <= n; j++) {
      const t = j / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((a) => 0.5 * (2 * p1[a] + (-p0[a] + p2[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * t3)));
    }
  }
  return out;
};
/** How far east along row `y` the land runs from `x0` before the river:
 *  where a street across Gia Hội stops at the bank. */
const toRiver = (x0, y) => { let x = x0; while (x < W && !isWater(x * T, (y - 1) * T) && !isWater(x * T, (y + 1) * T)) x += 0.25; return x - 0.75; };
const road = (kind, width, points, opts = {}) => ({ kind, width, points, line: polyline(points), ...opts });
/** A straight road covering the tile rectangle (x, y, w, h). */
const box = (x, y, w, h, kind, opts) => (w >= h
  ? road(kind, h, [[x, y + h / 2], [x + w, y + h / 2]], opts)
  : road(kind, w, [[x + w / 2, y], [x + w / 2, y + h]], opts));

/** The rows Gia Hội's cross streets start on: every nine, so two rows of
 *  houses fit between them, the lower facing the next street. */
export const GIA_HOI_STREETS = [8, 17, 26];

export const ROADS = [
  // Kim Long: village lanes between the garden houses, and one down the
  // middle from the first to the third, between the garden houses.
  box(2, 12, 26, 2, 'lane'), box(2, 22, 26, 2, 'lane'), box(2, 31, 26, 2, 'lane'),
  box(14, 14, 1, 17, 'lane'),
  box(2, 12, 2, 39, 'lane'), box(26, 8, 2, 43, 'lane'),
  box(14, 44, 12, 1, 'stone'), box(19, 45, 2, 6, 'stone'),        // Văn Miếu's forecourt
  box(4, 47, 10, 1, 'stone'), box(10.5, 48, 2, 3, 'stone'),     // Thiên Mụ's, before the tower and hall
  box(28, WEST_GATE_Y, 7, 2, 'street'),                           // in at Cửa Chánh Tây
  // Along the north bank, the length of the city — Kim Long, Lê Duẩn under
  // the Citadel, Trần Hưng Đạo past Đông Ba — then round the bend as Chi Lăng
  // to Cồn Hến's footbridge.
  // The bend runs between Đông Ba market and the bank: any further east and
  // the river is under the road.
  road('street', 2, [[0, 52], [94, 52], [97.2, 47.5], [99.6, 40.5]], { main: true }),
  // Gia Hội's old street, from the Đông Ba gate's bridge down to the river.
  road('lane', 2, [[84, 37], [94, 37], [100.5, 40]]),
  // Gia Hội's streets: three across from the Đông Ba canal to the river, a
  // house row fronting each (see buildNeighbourhoods), and one down the
  // middle to the old street.
  ...GIA_HOI_STREETS.map((y) => road('street', 2, [[83.6, y + 1], [toRiver(84, y + 1), y + 1]])),
  road('street', 2, [[89, 0], [89, 37]]),
  // Inside the Citadel
  box(31, 41, 46, 3, 'stone', { court: true }),                                    // the esplanade along the front wall
  ...SOUTH_GATES.map((g) => box(g, 44, 2, 7, 'stone')),       // out through the gate parks to Lê Duẩn
  box(35, 30, 2, 11, 'stone'),                                    // from the west gate down past the library
  box(32, 21, 8, 7, 'stone', { court: true }),                                     // the library's island courtyard
  box(69, EAST_GATE_Y, 11, 2, 'stone'), box(70, 38, 2, 3, 'stone'),
  box(72, 12, 2, 24, 'stone'),                                    // up the east side, to the lane to Tịnh Tâm
  // Hồ Tịnh Tâm: a paved walk all round the lake (past Cửa Hậu at its
  // north), a street in to it from Cửa An Hòa, and a lane round from the
  // east, from Cửa Kẻ Trài.
  road('stone', 1.4, ringAround(55, 9.8, 8.8, 3.2, 40)),
  road('street', 2, [[26, 13], [47.6, 13]]),
  road('lane', 1, [[76.5, 21.5], [76.5, 11.6], [63.4, 11.6]]),
  // The Imperial City: the lane behind Thái Hòa, the court before it, the
  // way in through Ngọ Môn and up to Đại Cung Môn
  box(44, 23, 23, 1, 'stone'), box(44, 30, 23, 1, 'stone'),
  box(54, 22, 2, 1, 'stone'), box(54, 31, 2, 3, 'stone'),
  // The south bank
  road('street', 2, [[0, 66], [97, 66]], { main: true }),         // Lê Lợi, along the river
  // Điện Biên Phủ: south past Ga Huế and the end of its line, over the
  // canal to the foot of the hills — and from there a mountain road,
  // switching back and forth up the slope between Tự Đức's and Khải Định's
  // to the tombs' road.
  road('street', 2, [[21, 67], [21, 84], [22.5, 90.5]]),
  road('mountain', 2, curve([[22.5, 90], [22.6, 92], [24.6, 94.5], [24.4, 97], [21.4, 99.5], [21.4, 102], [24.6, 104.5], [24.6, 107], [21.6, 109.5], [22.4, 112.5], [23.5, 115]])),
  // Hùng Vương: south-east from Phú Xuân bridge, over the An Cựu canal.
  road('street', 2, [[67.5, 67], [68, 72], [70.5, 77], [70.5, 84]], { main: true }),
  box(48, 67, 2, 16.4, 'street'),                                 // from Lê Lợi park, over the canal, through the lane round Ngự Bình
  // South of the canal: the lane round Ngự Bình, and on down through the
  // pines to Minh Mạng's tomb.
  road('lane', 2, [[44, 83], [52, 82], [60, 82.5], [70.5, 83.5]]),
  // The villages either side of Ngự Bình: a lane past each row of houses'
  // doors, from Điện Biên Phủ and Hùng Vương out to the paddies, and one
  // along the canal's north bank behind the schools and the market.
  road('lane', 1.6, [[1, 88], [44.5, 88], [45.5, 83.5]]),
  road('lane', 1.6, [[69.2, 88], [94, 88]]),
  road('lane', 1.4, [[22, 77], [50, 77]]), road('lane', 1.4, [[66, 77], [86, 77]]),
  // From Lê Lợi down past the hotel to the canal lane.
  box(85, 67, 2, 10, 'street'),
  // Up Ngự Bình: a stone path from the lane, zigzagging up its north face
  // between the pines — west, then back east across the whole slope — to
  // the summit beside the pavilion. Its steps are the terraces it crosses.
  road('stone', 1.2, [[55.2, 82.4], [55.2, 83.4], [51.8, 84.2], [51.8, 85.2], [60.8, 86.6], [60.8, 87.4], [59.6, 88.2]], { trail: true }),
  road('lane', 2, [[70.5, 84], [69, 88.5]]),
  road('mountain', 2, curve([[69, 88], [67.5, 91], [64.6, 93.5], [64.4, 96], [67.4, 98.5], [67.4, 101], [64.4, 103.5], [64.4, 106], [67, 108.5], [66.6, 111.5], [65.5, 115]])),
  // The tombs' road, winding along the foot of the range from one side of
  // the map to the other — past each tomb's stairs, round the spurs between
  // them, and on east up into the peaks.
  road('mountain', 2, curve([[-1, 115.6], [4, 115.2], [10, 114.8], [16, 115.8], [23, 115.2], [29, 115.9], [34.5, 114.8], [41, 115.9],
    [48, 116.6], [56, 116.2], [62, 115.4], [66, 115], [72, 115.8], [79, 114.8], [86, 115.4], [93, 116.6], [100, 116], [106, 114.6], [113, 114], [121, 114.6]])),
  // The tombs stand up on the mountain: stone stairs from each gate down the
  // terraces to the road.
  box(9, 110, 2, 5, 'stone', { stairs: true }), box(33, 110, 3, 5, 'stone', { stairs: true }), box(78, 110, 2, 5, 'stone', { stairs: true }),
  // Footpaths winding through the riverside parks, between the bridges.
  ...PARK_PATHS.map(([x0, x1, y]) => road('path', 0.8, wavy(x0, x1, y))),
  // Vỹ Dạ, across the bend: the riverside street (Nguyễn Sinh Cung) on from
  // Lê Lợi round the bank, and the village lanes inland between the garden
  // houses, down to the An Cựu canal.
  road('street', 2, [[96, 66], [104, 63.6], [110, 61], [116, 58.4], [120, 56.7]], { main: true }),
  road('lane', 1.6, [[101, 64.6], [101, 77.2]]),
  road('lane', 1.6, [[110, 61], [110, 77.2]]),
  road('lane', 1.4, [[101, 77.2], [119, 77.2]]),
  road('lane', 1.4, [[101, 70.5], [110, 70.5]]),
  box(35, 69, 12, 1, 'stone'),                                    // Quốc Học's forecourt, inside its wall
  box(40, 68, 2, 1, 'stone'),                                     // and the way in, through its gate on Lê Lợi
  box(23, 69, 10, 1, 'stone'),                                    // Hai Bà Trưng's, the same
  box(27, 68, 2, 1, 'stone'),
  box(50, 67, 16, 11, 'stone', { court: true }),                  // the food market's square, down to the canal
  // Phố đi bộ Nguyễn Đình Chiểu: the walking street along the south bank,
  // from under Phú Xuân bridge to Trường Tiền, by the ironwood boardwalk.
  // It starts west of the boardwalk's steps, so they come down onto paving and
  // the park's grass ends behind them rather than part-way along the bank.
  road('stone', 3.4, [[50, 63.3], [75, 63.3]], { court: true }),         // from the boardwalk's steps to Trường Tiền; wide enough for the stage and its name
];

/** Which road shows where two meet: a footpath gives way to everything, a
 *  lane or hill path to a street or paved way — it stops at the kerb rather
 *  than cutting a wedge into the pavement — and between equals, the one the
 *  pixel is deepest inside. */
export const roadRank = (r) => (r.kind === 'path' ? 0 : r.kind === 'lane' || r.kind === 'mountain' ? 1 : 2);

/** Where (x, y) px lies on a road: its signed offset from the centre line and
 *  how far along it, in px — or null if it's off the road. Square ends. */
export function roadHit(r, x, y) {
  const half = (r.width * T) / 2;
  const segs = r.line.segs;
  let best = null;
  segs.forEach((g, i) => {
    const dx = g.bx - g.ax, dy = g.by - g.ay;
    let t = ((x - g.ax) * dx + (y - g.ay) * dy) / (g.len * g.len);
    if ((i === 0 && t < 0) || (i === segs.length - 1 && t > 1)) return;
    t = Math.max(0, Math.min(1, t));
    const px = g.ax + dx * t, py = g.ay + dy * t;
    const d = Math.hypot(x - px, y - py);
    if (d >= half || (best && d >= Math.abs(best.o))) return;
    const side = Math.sign(dx * (y - g.ay) - dy * (x - g.ax)) || 1;
    best = { o: side * d, s: g.s0 + t * g.len };
  });
  return best;
}

/** How far each tile's centre is from the nearest road's edge, in tiles
 *  (negative inside one). Ends count as rounded here, so the margin runs
 *  round them too. */
const GAP = (() => {
  const gap = Array.from({ length: H }, () => new Float32Array(W).fill(Infinity));
  for (const r of ROADS) {
    const half = r.width / 2;
    const xs = r.points.map((p) => p[0]), ys = r.points.map((p) => p[1]);
    const x0 = Math.max(0, Math.floor(Math.min(...xs) - half - 3)), x1 = Math.min(W - 1, Math.ceil(Math.max(...xs) + half + 3));
    const y0 = Math.max(0, Math.floor(Math.min(...ys) - half - 3)), y1 = Math.min(H - 1, Math.ceil(Math.max(...ys) + half + 3));
    for (let ty = y0; ty <= y1; ty++) {
      for (let tx = x0; tx <= x1; tx++) {
        const cx = (tx + 0.5) * T, cy = (ty + 0.5) * T;
        let d = Infinity;
        for (const g of r.line.segs) {
          const dx = g.bx - g.ax, dy = g.by - g.ay;
          const t = Math.max(0, Math.min(1, ((cx - g.ax) * dx + (cy - g.ay) * dy) / (g.len * g.len)));
          d = Math.min(d, Math.hypot(cx - (g.ax + dx * t), cy - (g.ay + dy * t)));
        }
        gap[ty][tx] = Math.min(gap[ty][tx], d / T - half);
      }
    }
  }
  return gap;
})();
export const roadGap = (tx, ty) => GAP[ty]?.[tx] ?? Infinity;

/** A tile on a road. */
export const onRoad = (tx, ty) => ROADS.some((r) => roadHit(r, (tx + 0.5) * T, (ty + 0.5) * T));
/** On a road, or within a tile of one — kept clear for walking. */
export const nearRoad = (tx, ty) => roadGap(tx, ty) < 1;
export const onAnyRoad = nearRoad;
