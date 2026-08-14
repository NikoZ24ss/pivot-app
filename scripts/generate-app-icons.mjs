// Rasterizes the PIVOT brand mark (assets/brand/pivot-mark.svg's path data)
// into every image Expo's app.json config needs. Source of truth for the
// path geometry lives here and in assets/brand/pivot-mark.svg -- keep them
// in sync if the mark ever changes.
//
// Run with: node scripts/generate-app-icons.mjs

import { mkdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const imagesDir = path.join(root, 'assets/images');

const NAVY = '#0B1F33';
const EMBER = '#FF6B35';
const WHITE = '#FFFFFF';

// The "P" monogram: bold stem + angular bowl with a diagonal cut instead of
// a rounded counter (the cut reads as a "pivot" turn, not a ball/jersey
// number). Two closed subpaths + fill-rule="evenodd" cuts the counter hole
// out of the outer silhouette. Coordinates are in a 1024x1024 space.
const PATH_D =
  'M360,200 L664,200 L664,376 L528,480 L456,480 L456,816 L360,816 Z ' +
  'M508,256 L612,256 L612,336 L544,388 L508,388 Z';

// Full-scale mark (fills ~60% of the canvas height) -- generous, bold, used
// wherever there's no OS-driven safe-zone constraint to worry about.
function fullMarkSvg({ fill, background }) {
  const bg = background ? `<rect width="1024" height="1024" fill="${background}"/>` : '';
  return `<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">${bg}<path fill="${fill}" fill-rule="evenodd" d="${PATH_D}"/></svg>`;
}

// Safe-zone mark (~39% of canvas height, centered) for Android's adaptive
// icon layers, which get masked into a circle/squircle/rounded-square by the
// launcher -- content has to stay well clear of the edges regardless of
// mask shape. translate(179,182) scale(0.65) re-centers the same path data
// at that smaller scale; verified by hand that its farthest corner from
// center sits at ~71% of Android's safe-zone radius, leaving real margin.
function safeMarkSvg({ fill }) {
  return `<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg"><g transform="translate(179,182) scale(0.65)"><path fill="${fill}" fill-rule="evenodd" d="${PATH_D}"/></g></svg>`;
}

async function render(svg, outPath, size) {
  await sharp(Buffer.from(svg), { density: 384 })
    .resize(size, size)
    .png()
    .toFile(outPath);
  console.log(`wrote ${path.relative(root, outPath)} (${size}x${size})`);
}

async function main() {
  await mkdir(imagesDir, { recursive: true });

  await render(fullMarkSvg({ fill: EMBER, background: NAVY }), path.join(imagesDir, 'icon.png'), 1024);

  await render(
    safeMarkSvg({ fill: EMBER }),
    path.join(imagesDir, 'android-icon-foreground.png'),
    512,
  );

  await render(
    safeMarkSvg({ fill: WHITE }),
    path.join(imagesDir, 'android-icon-monochrome.png'),
    432,
  );

  await render(
    fullMarkSvg({ fill: EMBER, background: null }),
    path.join(imagesDir, 'splash-icon.png'),
    512,
  );

  await render(fullMarkSvg({ fill: EMBER, background: NAVY }), path.join(imagesDir, 'favicon.png'), 48);

  // Superseded by backgroundColor in app.json's adaptiveIcon config -- the
  // background is a flat navy fill, no need for a whole extra image asset.
  await rm(path.join(imagesDir, 'android-icon-background.png'), { force: true });
  console.log('removed android-icon-background.png (using backgroundColor instead)');

  // Superseded entirely by icon.png -- see app.json's removed ios.icon field.
  await rm(path.join(root, 'assets/expo.icon'), { recursive: true, force: true });
  console.log('removed assets/expo.icon (old Expo scaffold icon)');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
