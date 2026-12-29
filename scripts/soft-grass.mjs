// Makes the two soft-focus grass layers from src/assets/grass.svg.
// Run it after changing the artwork:   node scripts/soft-grass.mjs
//
// The blur is baked into these small pictures so the browser doesn't have to
// re-blur two screen-wide layers while the grass moves.
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';

// `height` in pixels of the picture; `blur` is measured in those pixels
const LAYERS = [
  { name: 'grass-back', height: 161, blur: 3 },
  { name: 'grass-front', height: 242, blur: 1.8 },
];
const ASPECT = 2181 / 483;

const art = await readFile(new URL('../src/assets/grass.svg', import.meta.url));
for (const { name, height, blur } of LAYERS) {
  const out = new URL(`../src/assets/${name}.webp`, import.meta.url);
  const { size } = await sharp(art)
    .resize(Math.round(height * ASPECT), height)
    .blur(blur)
    .webp({ quality: 60, alphaQuality: 60, effort: 6 })
    .toFile(out.pathname);
  console.log(`${name}.webp  ${(size / 1024).toFixed(0)} KB`);
}
