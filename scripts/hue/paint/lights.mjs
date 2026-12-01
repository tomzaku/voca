// Night lighting taken from a landmark's own picture, so it fits whatever the
// picture is: the hand-placed boxes this replaced were shaped for the code
// art, and floated off the painted one. Each detail pixel lights by what it
// shows — stone in cool white from below, dark openings warm (the passages
// lit from within), roofs washed gold with a bright line along every eave,
// lacquer and wood in amber. Above the building's walking rows it goes on
// the night-over layer, like the roofs it lights.

import { night, nightOver } from '../core/world.mjs';
import { drawnArt } from '../hd/drawn.mjs';

const COOL = [205, 222, 255], WARM = [255, 214, 120], AMBER = [255, 168, 64], EAVE = [255, 196, 96];

function kind(d, i) {
  if (d[i + 3] < 128) return null;
  const r = d[i], g = d[i + 1], b = d[i + 2];
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0;
  if (mx < 64) return 'dark';
  if ((r > 150 && g > 100 && b < 120 && r > b + 60) || (g > r + 10 && g > b && sat > 0.25)) return 'roof';
  if (sat < 0.2) return 'stone';
  return 'lacquer';
}

/** Light the picture drawn for `kind` (scripts/hue/hd/drawn/) placed at map
 *  px (ox, oy), its top `overTo` px drawn over the walker. False when there's
 *  no picture, so the caller can light the code art its own way. */
export function floodlight(name, ox, oy, overTo) {
  const art = drawnArt(name);
  if (!art) return false;
  const w = art.w >> 1, h = art.h >> 1, d = art.d;
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? null : kind(d, ((y * 2) * art.w + x * 2) * 4));
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const k = at(x, y);
      if (!k) continue;
      const layer = y < overTo ? nightOver : night;
      const set = (c, a) => layer.set(ox + x, oy + y, c, a);
      if (k === 'dark') {
        // An opening, not an outline: dark on both sides and above too.
        if (y > h * 0.55 && at(x - 1, y) === 'dark' && at(x + 1, y) === 'dark' && at(x, y - 1) === 'dark') set(WARM, 0.7);
      }
      else if (k === 'stone') set(COOL, 0.1 + 0.38 * (y / h));
      else if (k === 'roof') set(at(x, y + 1) === 'roof' ? AMBER : EAVE, at(x, y + 1) === 'roof' ? 0.24 : 0.9);
      else set(AMBER, 0.42);
    }
  }
  return true;
}
