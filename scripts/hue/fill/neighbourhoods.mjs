// Neighbourhoods: the city between the landmarks, as an illustrated map shows it: lanes of
// small houses under bright roofs, packed into the open land of each quarter,
// a gap left between every two so the buddy can always walk through.

import { rand } from '../core/canvas.mjs';
import { ROOF } from '../core/palette.mjs';
import { place, solid, used } from '../core/world.mjs';
import { hall } from '../draw/buildings.mjs';
import { height } from '../hills.mjs';
import { T, isWater, nearSlot } from '../layout.mjs';
import { roadGap } from '../roads.mjs';

export const SMALL_HOUSE = (roofPal, wall) => hall({ w: 3, h: 3, roofRows: 2, roofPal, wall, windows: true, windowStep: 9, doorW: 5 });
export const LANE_ROOFS = [ROOF.red, ROOF.orange, ROOF.red, ROOF.blue, ROOF.terra, ROOF.orange, ROOF.teal, ROOF.dark];
export const HOUSE_WALLS = [[240, 232, 210], [236, 214, 170], [244, 240, 230], [232, 196, 168], [226, 214, 190]];
/** A tile the road doesn't reach into: its edge at least half a tile off. */
const offRoad = (i, j) => roadGap(i, j) >= 0.49;
/** Taken by something already there. Every tile within a tile of a road
 *  is marked used (paintRoads) to keep trees off the pavement; there, only
 *  a building close by counts, so a house can still front the street. */
const taken = (i, j) => {
  if (used[j]?.[i] !== false && roadGap(i, j) >= 1) return true;
  for (let b = j - 1; b <= j + 1; b++) for (let a = i - 1; a <= i + 1; a++) if (solid[b]?.[a]) return true;
  return false;
};
export function lotFree(tx, ty, w, h) {
  for (let j = ty; j < ty + h + 1; j++) {           // the row in front of the door too
    for (let i = tx; i < tx + w; i++) {
      // The house clear of every road; its door may open straight onto one.
      if (solid[j]?.[i] !== false || (j < ty + h && !offRoad(i, j)) || taken(i, j)) return false;
      if (isWater(i * T + 8, j * T + 8) || isWater(i * T, j * T) || isWater(i * T + 15, j * T + 15)) return false;
      if (height(i * T + 8, j * T + 8) > 0.03) return false;     // not up a hillside
    }
  }
  return !nearSlot(tx, ty);
}
// Quarters: [x0, y0, x1, y1] in tiles.
export const QUARTERS = [
  [1, 2, 28, 46],     // Kim Long
  [31, 6, 77, 15],    // inside the Citadel, round Tịnh Tâm
  [31, 30, 41, 44],   // the Citadel's south-west
  [69, 18, 77, 44],   // the Citadel's east side
  [83, 1, 104, 35],   // Gia Hội
  [0, 68, 98, 93],    // the south bank
  [98, 46, 120, 93],  // Vỹ Dạ
];

export function buildNeighbourhoods() {
  for (const [x0, y0, x1, y1] of QUARTERS) {
    // Rows four apart, but a row a road runs across steps down past it, so
    // the next row starts on the road's far side and the rows stay in step
    // with the streets — the one above each street fronting it.
    for (let y = y0, row = 0; y + 3 <= y1;) {
      let across = 0;
      for (let x = x0; x < x1; x++) if ([0, 1, 2].some((j) => roadGap(x, y + j) < 0.49)) across++;
      if (across > (x1 - x0) / 2) { y++; continue; }
      const shift = (row++ % 2) * 2;                  // stagger the rows, like streets that don't line up
      for (let x = x0 + shift; x + 3 <= x1; x += 4) {
        if (rand() < 0.22 || !lotFree(x, y, 3, 3)) continue;
        const roofPal = LANE_ROOFS[Math.floor(rand() * LANE_ROOFS.length)];
        place(SMALL_HOUSE(roofPal, HOUSE_WALLS[Math.floor(rand() * HOUSE_WALLS.length)]), x, y, 2);
      }
      y += 4;
    }
  }
}
