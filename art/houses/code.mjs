// Render the code art the house sheets are painted over.
import { ROOF } from '../../scripts/hue/core/palette.mjs';
import { hall } from '../../scripts/hue/draw/buildings.mjs';
import { house } from '../../scripts/hue/hd/art.mjs';
import { gardenHouse } from '../../scripts/hue/hd/landmarks.mjs';
import { SMALL_HOUSE } from '../../scripts/hue/fill/neighbourhoods.mjs';
const out = process.argv[2];
for (const [n, pal, wall] of [['house3-a', ROOF.red, [240, 232, 210]], ['house3-b', ROOF.teal, [236, 214, 170]], ['house3-c', ROOF.dark, [244, 240, 230]]]) {
  await house(SMALL_HOUSE(pal, wall).spec).png(`${out}/${n}.png`);
}
await gardenHouse({ roofPal: ROOF.dark }).png(`${out}/garden4.png`);
import { HOUSE } from '../../scripts/hue/draw/buildings.mjs';
await house(HOUSE(ROOF.terra).spec).png(`${out}/house4.png`);
