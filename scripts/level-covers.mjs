// Draws the level covers: public/level-covers/<id>.svg. One climb in six
// stages — meadow (A1) to summit (C2) — each in its CEFR band's hue, plus a
// starry night for Curated. Run `node scripts/level-covers.mjs` after a change.
//
// The same file fills a ~3:2 card and a ~4:1 banner (object-cover), so what
// matters sits at x=700–1020, y=170–430: the banner's text covers the left half,
// the card's the bottom, and the crops take the rest.
import { mkdirSync, writeFileSync } from 'node:fs';

const W = 1200, H = 600;
const OUT = new URL('../public/level-covers/', import.meta.url);

/** Seeded, so a re-run redraws the same picture. */
function rng(seed) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}
const n = (v) => Math.round(v);
const poly = (pts, fill, extra = '') => `<path d="M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}Z" fill="${fill}" ${extra}/>`;

/** Jagged range by midpoint displacement; `anchors` pin the skyline. */
function ridge(r, anchors, rough, fill) {
  let pts = anchors;
  for (let k = 0, d = rough; k < 5; k++, d *= 0.52) {
    pts = pts.flatMap((p, i) => {
      const q = pts[i + 1];
      return q ? [p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + (r() - 0.5) * d]] : [p];
    });
  }
  return poly([...pts, [W, H], [0, H]], fill);
}
/** Soft rolling hill through the anchors. */
function hill(anchors, fill) {
  let d = `M0 ${H}L${anchors[0].join(' ')}`;
  for (let i = 1; i < anchors.length; i++) {
    const [x0, y0] = anchors[i - 1], [x1, y1] = anchors[i], m = (x0 + x1) / 2;
    d += `C${m} ${y0} ${m} ${y1} ${x1} ${y1}`;
  }
  return `<path d="${d}L${W} ${H}Z" fill="${fill}"/>`;
}
/** A peak lit from the left: a ridge line splits the bright face from the
 *  shaded one, and the snow follows the same split. */
function peak(x, y, w, h, light, dark, snow) {
  const L = (u) => [x - w * u, y + h * u], R = (u) => [x + w * u, y + h * u];
  const ridge = [[0.04, 0.18], [0.07, 0.36], [0.1, 0.6], [0.14, 1]].map(([dx, u]) => [x + w * dx, y + h * u]);
  const [r0, mid] = ridge, a = L(0.36), c = R(0.34);
  const zig = (p, q, steps) => steps.map(([t, d]) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t + h * d]);
  return poly([[x, y], L(1), ...[...ridge].reverse()], light) + poly([[x, y], ...ridge, R(1)], dark)
    + poly([[x, y], a, ...zig(a, mid, [[0.3, -0.06], [0.55, 0.08], [0.8, -0.05]]), mid, r0], snow)
    + poly([[x, y], r0, mid, ...zig(mid, c, [[0.35, 0.08], [0.6, -0.05], [0.82, 0.05]]), c], snow) + poly([[x, y], r0, mid, ...zig(mid, c, [[0.35, 0.08], [0.6, -0.05], [0.82, 0.05]]), c], dark, 'opacity=".22"');
}
/** A solid bank of cloud from edge to edge. */
function bank(r, y, size, fill) {
  let d = `M-60 ${H}V${y}`;
  for (let x = -60; x < W + 60;) { const q = n(size * (0.6 + r() * 0.8)); d += `a${q} ${n(q * 0.8)} 0 0 1 ${2 * q} 0`; x += 2 * q; }
  return `<path d="${d}V${H}Z" fill="${fill}"/>`;
}
function pine(x, y, h, fill) {
  const w = h * 0.24;
  return poly([[x, y - h], [x + w * 0.55, y - h * 0.62], [x + w * 0.3, y - h * 0.62], [x + w * 0.8, y - h * 0.34], [x + w * 0.45, y - h * 0.34], [x + w, y - h * 0.06], [x + w * 0.12, y - h * 0.06], [x + w * 0.12, y + 4],
    [x - w * 0.12, y + 4], [x - w * 0.12, y - h * 0.06], [x - w, y - h * 0.06], [x - w * 0.45, y - h * 0.34], [x - w * 0.8, y - h * 0.34], [x - w * 0.3, y - h * 0.62], [x - w * 0.55, y - h * 0.62]], fill);
}
function pines(r, count, x0, x1, y, h, fill) {
  return Array.from({ length: count }, (_, i) => pine(x0 + ((x1 - x0) * (i + r() * 0.8)) / count, y(i / count) + r() * 10, h * (0.65 + r() * 0.6), fill)).join('');
}
const cloud = (x, y, s, fill, o) => `<g fill="${fill}" opacity="${o}"><ellipse cx="${x}" cy="${y}" rx="${90 * s}" ry="${16 * s}"/><circle cx="${x - 30 * s}" cy="${y - 12 * s}" r="${24 * s}"/><circle cx="${x + 12 * s}" cy="${y - 20 * s}" r="${32 * s}"/><circle cx="${x + 46 * s}" cy="${y - 8 * s}" r="${20 * s}"/></g>`;
const sun = (x, y, rad, fill) => `<circle cx="${x}" cy="${y}" r="${rad * 2.6}" fill="${fill}" opacity=".14"/><circle cx="${x}" cy="${y}" r="${rad * 1.7}" fill="${fill}" opacity=".2"/><circle cx="${x}" cy="${y}" r="${rad}" fill="${fill}"/>`;
const stars = (r, count, maxY) => Array.from({ length: count }, () => `<circle cx="${n(r() * W)}" cy="${n(r() * maxY)}" r="${(0.8 + r() * 1.8).toFixed(1)}" fill="#fff" opacity="${(0.4 + r() * 0.6).toFixed(2)}"/>`).join('');
const path = (d, w, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;

const scenes = {
  // Stars to pick from.
  curated: { sky: ['#0b2545', '#13678a', '#45b7c4'], draw(r) {
    return stars(r, 110, 380)
      + path('M690 230L770 180L850 245L940 205L1010 275', 2, '#ffffff88')
      + [[690, 230], [770, 180], [850, 245], [940, 205], [1010, 275]].map(([x, y]) => poly(Array.from({ length: 10 }, (_, i) => { const a = (i * Math.PI) / 5 - Math.PI / 2, q = i % 2 ? 6 : 15; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), '#ffe69a')).join('')
      + ridge(r, [[0, 400], [300, 340], [620, 420], [900, 350], [1200, 410]], 70, '#125a78')
      + ridge(r, [[0, 480], [400, 430], [800, 480], [1200, 430]], 50, '#0b3b56')
      + pines(r, 26, 0, W, () => 545, 70, '#072a40');
  } },
  // The meadow: the peak is far away, the path starts here.
  'level-1': { sky: ['#4fb8a8', '#a5dfb0', '#f3f3b8'], draw(r) {
    const flowers = Array.from({ length: 70 }, () => { const x = r() * W, y = 440 + r() * 150; return `<circle cx="${n(x)}" cy="${n(y)}" r="${(2 + (y - 430) / 35).toFixed(1)}" fill="${['#fff', '#ffe066', '#ff9eb5'][n(r() * 2)]}"/>`; }).join('');
    return sun(1010, 215, 42, '#fff6c4') + cloud(480, 170, 1, '#fff', 0.7) + cloud(720, 175, 0.7, '#fff', 0.6)
      + peak(850, 225, 210, 170, '#7cc3a5', '#62ae93', '#f4fff4')
      + hill([[0, 330], [300, 365], [640, 340], [950, 375], [1200, 325]], '#6fbf73')
      + hill([[0, 420], [350, 370], [760, 420], [1200, 365]], '#4aa75a')
      + path('M810 610C970 520 730 470 850 432C910 412 880 398 855 388', 20, '#f1e3a6')
      + hill([[0, 520], [420, 455], [760, 600], [1200, 600]], '#2f8f4a')
      + `<g transform="translate(85 0)"><path d="M905 440V372" stroke="#2b6e3b" stroke-width="7"/><circle cx="905" cy="345" r="42" fill="#2f8f4a"/><circle cx="932" cy="362" r="28" fill="#267c40"/><circle cx="880" cy="364" r="27" fill="#3aa257"/></g>` + flowers;
  } },
  // Into the woods, along the river.
  'level-2': { sky: ['#3aa9c9', '#93dbe4', '#e2f7ea'], draw(r) {
    return cloud(560, 160, 1.1, '#fff', 0.75) + cloud(1040, 190, 0.8, '#fff', 0.6)
      + peak(870, 185, 260, 230, '#6fb4c6', '#549db3', '#f2feff')
      + ridge(r, [[0, 340], [300, 290], [560, 370], [900, 360], [1200, 270]], 60, '#4a9aa6')
      + hill([[0, 400], [320, 375], [700, 405], [1200, 370]], '#2f8580')
      + pines(r, 24, 0, 710, () => 418, 90, '#1f6d6c') + pines(r, 9, 960, W, () => 415, 100, '#1f6d6c')
      + `<g transform="translate(70 0)"><path d="M770 402C700 430 860 455 790 490C720 525 640 560 600 600H1010C990 550 960 520 930 490C900 455 800 430 800 402Z" fill="#a5e8f2"/><path d="M800 440h50M790 500h80M740 550h110" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/></g>`
      + pines(r, 9, 0, 560, (t) => 560 + t * 25, 170, '#0f4f55') + pines(r, 3, 1080, W, () => 570, 190, '#0f4f55');
  } },
  // The lake below the mountain; the peak doubles in the water.
  'level-3': { sky: ['#2f5fd0', '#7fa8f0', '#dbe8ff'], draw(r) {
    const range = peak(640, 245, 220, 165, '#6286d6', '#4b6fc2', '#eef4ff') + peak(1110, 235, 220, 175, '#6286d6', '#4b6fc2', '#eef4ff') + peak(870, 165, 290, 245, '#4a6fcb', '#3454aa', '#fff');
    return cloud(330, 175, 1, '#fff', 0.6) + range + pines(r, 40, 0, W, () => 412, 50, '#1d3a86')
      + `<rect y="410" width="${W}" height="190" fill="#5f8be0"/><g transform="matrix(1 0 0 -.55 0 635)" opacity=".45">${range}</g>`
      + `<path d="M620 440h130M850 455h160M700 490h210M560 520h120M930 530h150" stroke="#dbe8ff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`
      + `<path d="M880 468h84l-14 18h-56z" fill="#7a2f2f"/><path d="M920 466V408l34 48z" fill="#fff"/>`
      + pines(r, 7, 0, 430, () => 600, 200, '#122759') + pines(r, 2, 1110, W, () => 600, 210, '#122759');
  } },
  // Above the trees at dusk: a rope bridge between ridges.
  'level-4': { sky: ['#35247f', '#8455cf', '#f0a9d6'], draw(r) {
    const planks = Array.from({ length: 17 }, (_, i) => { const t = i / 16, x = 640 + t * 330, sag = 4 * t * (1 - t) * 42; return `M${n(x)} ${n(300 + sag)}V${n(335 + sag)}`; }).join('');
    return stars(r, 50, 220) + `<path transform="translate(-10 0)" d="M1050 154A36 36 0 1 1 1018 206A33 33 0 0 0 1050 154Z" fill="#fff0fb"/>`
      + peak(870, 170, 270, 290, '#8a63cf', '#7049b8', '#fbeaff')
      + ridge(r, [[0, 330], [280, 270], [560, 390], [860, 400], [1200, 300]], 80, '#6a43b3')
      + bank(r, 440, 44, '#b98be0') + bank(r, 510, 44, '#e3b4e6')
      + '<g transform="translate(70 0)">' + poly([[-70, 240], [0, 250], [180, 290], [420, 285], [560, 320], [650, 330], [625, 420], [650, 500], [600, 600], [-70, 600]], '#3b2280')
      + poly([[1200, 270], [1080, 300], [960, 330], [985, 430], [950, 520], [990, 600], [1200, 600]], '#3b2280')
      + path('M640 300Q805 384 970 300M640 335Q805 419 970 335', 5, '#2a165f') + path(planks, 4, '#2a165f')
      + pines(r, 9, 60, 580, (t) => 290 + t * 25, 95, '#2a165f') + pines(r, 3, 1040, W, () => 300, 100, '#2a165f') + '</g>';
  } },
  // Base camp under the last wall, at sunset.
  'level-5': { sky: ['#a8321a', '#f0793a', '#ffd48a'], draw(r) {
    return sun(1070, 235, 42, '#fff0b8') + cloud(420, 200, 1, '#ffe2b8', 0.5)
      + ridge(r, [[0, 360], [250, 300], [520, 380], [800, 340], [1200, 380]], 90, '#d9682f')
      + peak(860, 165, 340, 330, '#b4481f', '#8c3216', '#fff1dc')
      + path('M760 425L808 392L778 358L826 326L806 296', 5, '#ffd9a0" stroke-dasharray="1 13') + path('M806 296L846 268L828 238L854 205', 5, '#6e2612" stroke-dasharray="1 13')
      + ridge(r, [[0, 450], [300, 410], [700, 440], [1200, 400]], 45, '#6e2612')
      + `<g transform="translate(20 0)"><path d="M640 446L700 368L770 446Z" fill="#ffb03a"/><path d="M700 368L770 446H728Z" fill="#e07f1c"/><path d="M682 446L700 400L714 446Z" fill="#5a1c0c"/><path d="M700 368V350" stroke="#ffe2b8" stroke-width="4"/></g>`
      + ridge(r, [[0, 520], [500, 480], [900, 510], [1200, 470]], 50, '#451508');
  } },
  // The summit, over a sea of cloud.
  'level-6': { sky: ['#7d1a4a', '#d9446a', '#ffb08c'], draw(r) {
    return stars(r, 40, 200) + sun(1065, 255, 42, '#fff0c4')
      + bank(r, 425, 50, '#f98f80')
      + peak(870, 235, 330, 330, '#a32a5a', '#741a48', '#fff6ee')
      + `<path d="M870 238V178" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M872 179c15-8 25 8 45 0v26c-20 8-30-8-45 0z" fill="#ffd23f"/>`
      + bank(r, 465, 42, '#ffc3a8') + bank(r, 535, 42, '#ffe3d3');
  } },
};

mkdirSync(OUT, { recursive: true });
Object.entries(scenes).forEach(([id, { sky, draw }], i) => {
  const body = draw(rng(i * 7919 + 17));
  writeFileSync(new URL(`${id}.svg`, OUT), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset=".45" stop-color="${sky[1]}"/><stop offset=".75" stop-color="${sky[2]}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#s)"/>${body}</svg>\n`);
});
