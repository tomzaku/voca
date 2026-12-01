// Landmarks painted outside this code: an image model repainted each one over
// a render of its code art (art/landmarks/run.py keeps the prompts and
// takes), and the take was keyed and fitted to the code art's own canvas. A
// building with a picture in ./drawn/ is drawn from it; the rest from code.

import { readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { Canvas } from '../core/canvas.mjs';

const sharp = createRequire(import.meta.url)('sharp');
const DIR = fileURLToPath(new URL('./drawn/', import.meta.url));

const ART = new Map();
for (const f of readdirSync(DIR).filter((f) => f.endsWith('.png'))) {
  const { data, info } = await sharp(DIR + f).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const cv = new Canvas(info.width, info.height);
  cv.d.set(data);
  ART.set(f.slice(0, -4), cv);
}

/** A copy of the picture drawn for this kind of building, or null — also
 *  when the map's canvas for it is another size (`w, h` at detail scale),
 *  since a kind drawn at several sizes has its picture at one. */
export function drawnArt(kind, w, h) {
  const src = kind && ART.get(kind);
  if (!src || (w && (src.w !== w || src.h !== h))) return null;
  const cv = new Canvas(src.w, src.h);
  cv.d.set(src.d);
  return cv;
}
