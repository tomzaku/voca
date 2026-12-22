// The map under snow, for Christmas (src/game/christmasDecor.ts): two
// see-through layers laid over the baked pictures — `hue-snow.webp`, drifts on
// the lawns, and `hue-snow-over.webp`, a cap along the top of every roof and
// tree crown the buddy walks behind. Read off the pictures themselves, so the
// snow lies where things really are; run again after every bake.

import { createRequire } from 'node:module';
import { join } from 'node:path';

const sharp = createRequire(import.meta.url)('sharp');

/** Smooth value noise in 0–1: the same drifts every time. */
function noise(x, y) {
  const at = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
  const f = u * u * (3 - 2 * u), g = v * v * (3 - 2 * v);
  return (at(i, j) * (1 - f) + at(i + 1, j) * f) * (1 - g) + (at(i, j + 1) * (1 - f) + at(i + 1, j + 1) * f) * g;
}

export async function writeSnow(dir) {
  const read = (f) => sharp(join(dir, f)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const [{ data: g, info }, { data: o }] = await Promise.all([read('hue-ground.webp'), read('hue-over.webp')]);
  const { width: w, height: h } = info;
  const lawn = Buffer.alloc(w * h * 4), caps = Buffer.alloc(w * h * 4);
  const put = (out, i, c, a) => { out[i] = c[0]; out[i + 1] = c[1]; out[i + 2] = c[2]; out[i + 3] = Math.round(a * 255); };
  const WHITE = [250, 252, 255], SHADE = [206, 222, 244];

  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    // Grass: green over red over blue. Its own light and dark stay in the snow as white and blue.
    if (g[i + 1] > g[i] + 12 && g[i + 1] > g[i + 2] + 40) {
      const n = noise(x / 26, y / 18) * 0.65 + noise(x / 7, y / 6) * 0.35;
      if (n > 0.36) put(lawn, i, g[i + 1] > 125 ? WHITE : SHADE, n > 0.42 ? 0.86 : 0.5);
    }
  }
  // Caps: from each top edge of the over layer down a few pixels, uneven along it.
  const solid = (x, y) => y >= 0 && o[(y * w + x) * 4 + 3] > 140;
  for (let x = 0; x < w; x++) for (let y = 1; y < h; y++) {
    if (!solid(x, y) || solid(x, y - 1)) continue;
    let deep = 0;
    while (deep < 9 && y + deep < h && solid(x, y + deep)) deep++;
    if (deep < 6) continue;                                   // a rail, a wire, a pole
    const cap = 2 + Math.round(noise(x / 4, y / 9) * 3);
    for (let k = 0; k < cap; k++) put(caps, ((y + k) * w + x) * 4, k === cap - 1 ? SHADE : WHITE, 0.95);
  }
  const save = (buf, f) => sharp(buf, { raw: { width: w, height: h, channels: 4 } }).webp({ quality: 70, alphaQuality: 70, effort: 5 }).toFile(join(dir, f));
  await Promise.all([save(lawn, 'hue-snow.webp'), save(caps, 'hue-snow-over.webp')]);
}
