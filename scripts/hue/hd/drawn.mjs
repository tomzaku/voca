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

async function load(file) {
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const cv = new Canvas(info.width, info.height);
  cv.d.set(data);
  return cv;
}
const pngs = (dir) => { try { return readdirSync(dir).filter((f) => f.endsWith('.png')).sort(); } catch { return []; } };

const ART = new Map();
for (const f of pngs(DIR)) ART.set(f.slice(0, -4), await load(DIR + f));

// Trees come several to a kind (art/trees/run.py: four individuals painted
// on one sheet), `<kind>-<n>.png`, so a row of them isn't one tree repeated.
const TREES = new Map();
for (const f of pngs(DIR + 'trees/')) {
  const kind = f.replace(/-\d+\.png$/, '');
  if (!TREES.has(kind)) TREES.set(kind, []);
  TREES.get(kind).push(await load(`${DIR}trees/${f}`));
}

const copy = (src) => { const cv = new Canvas(src.w, src.h); cv.d.set(src.d); return cv; };

/** One of the trees drawn for this kind, picked by `seed`, or null (none
 *  drawn, or the map's canvas for it another size). */
export function drawnTree(kind, w, h, seed) {
  const all = (TREES.get(kind) ?? []).filter((t) => t.w === w && t.h === h);
  if (!all.length) return null;
  return copy(all[(((seed * 2654435761) >>> 0) >>> 7) % all.length]);
}

/** Whether this kind has a picture. */
export const hasDrawn = (kind) => ART.has(kind);

/** A copy of the picture drawn for this kind of building, or null — also
 *  when the map's canvas for it is another size (`w, h` at detail scale),
 *  since a kind drawn at several sizes has its picture at one. */
export function drawnArt(kind, w, h) {
  const src = kind && ART.get(kind);
  if (!src || (w && (src.w !== w || src.h !== h))) return null;
  return copy(src);
}
