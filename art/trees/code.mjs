// Render each tree kind's code art (one seed) for the references.
import { tree } from '../../scripts/hue/hd/art.mjs';
const SIZES = { leaf: [32, 32], deep: [32, 32], lilac: [32, 32], flame: [32, 32], bang: [32, 32], bangRed: [32, 32], bamboo: [32, 32], palm: [32, 32], frangipani: [32, 32], willow: [32, 32], grand: [48, 48], banyan: [48, 48], bush: [16, 16], pine: [16, 32] };
for (const [k, [w, h]] of Object.entries(SIZES)) {
  const cv = tree(k, w, h, 7);
  if (cv) await cv.png(`${process.argv[2]}/${k}.png`);
  console.log(k, w * 2, h * 2, cv ? 'code' : 'none');
}
