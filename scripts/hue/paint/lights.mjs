// Night lighting for the river pavilions, fitted to them as the 3D bake
// stands them (pavilionB in scripts/hue3d/page.js — keep the two in step).
// It used to be traced from their painted pictures, which the bake no longer
// shows: a curly-eaved ghost of the old pavilion hung over the new one.

import { glow, night, nightOver } from '../core/world.mjs';

const COOL = [205, 222, 255], LAMP = [255, 240, 196], WARM = [255, 214, 120], AMBER = [255, 168, 64], EAVE = [255, 196, 96];

/**
 * Light a pavilion placed at map px (ox, oy), its top `overTo` px drawn over
 * the walker (so lit on the night-over layer). All in px from there:
 * `roofs`, each its front slope `{ ridge: [x0, x1, y], eave: [x0, x1, y] }`
 * (x1 exclusive); `hall`, the open front under the lowest eave
 * `{ x0, x1, y0, y1, columns }`, lit warm from within between its columns;
 * `terrace`, the stone before it `{ x0, x1, y0, y1 }`, in cool white;
 * `lamps`, points glowing on an upper storey.
 */
export function lightPavilion(ox, oy, overTo, { roofs, hall, terrace, lamps = [] }) {
  const layerAt = (y) => (y < overTo ? nightOver : night);
  const row = (x0, x1, y, c, a) => { for (let x = Math.round(x0); x < Math.round(x1); x++) layerAt(y).set(ox + x, oy + y, c, a); };
  const lamp = (x, y, c, r) => glow(ox + x, oy + y, c, r, layerAt(y));

  for (const { ridge, eave } of roofs) {
    // The tiles catch more of the light the nearer they come to the eave.
    for (let y = ridge[2] + 1; y < eave[2]; y++) {
      const k = (y - ridge[2]) / (eave[2] - ridge[2]);
      row(ridge[0] + (eave[0] - ridge[0]) * k, ridge[1] + (eave[1] - ridge[1]) * k, y, AMBER, 0.12 + 0.2 * k);
    }
    row(ridge[0], ridge[1], ridge[2], EAVE, 0.7);
    row(eave[0], eave[1], eave[2], EAVE, 0.95);
  }
  for (const [x, y] of lamps) lamp(x, y, LAMP, 2);

  for (let y = hall.y0; y < hall.y1; y++) row(hall.x0, hall.x1, y, WARM, 0.4 + 0.35 * ((y - hall.y0) / (hall.y1 - hall.y0)));
  for (const x of hall.columns) for (let y = hall.y0; y < hall.y1; y++) row(x, x + 2, y, [150, 52, 34], 0.9);
  // A lantern hung in each bay.
  hall.columns.slice(1).forEach((x, i) => lamp(Math.round((x + hall.columns[i]) / 2) + 1, hall.y0 + 2, LAMP, 2));

  // Light spilling out over the stone, gone by its far edge.
  for (let y = terrace.y0; y < terrace.y1; y++) row(terrace.x0, terrace.x1, y, COOL, 0.38 * (1 - (y - terrace.y0) / (terrace.y1 - terrace.y0)));
}
