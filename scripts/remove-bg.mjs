#!/usr/bin/env node
// remove-bg.mjs — convert JPG sprites to PNG with transparent background

import { Jimp } from "jimp";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const GAME_DIR = join(__dirname, "../public/games/echoes-of-bloom");

const ASSETS = [
  { src: join(GAME_DIR, "characters/prince_davi.jpg"), dst: join(GAME_DIR, "characters/prince_davi.png"), label: "Prince Davi" }
];

function isBackground(r, g, b) {
  // Detect white and light-grey checkerboard pattern (transparent PNG preview artifacts)
  const distWhite = Math.sqrt((r-255)**2 + (g-255)**2 + (b-255)**2);
  const distGrey1 = Math.sqrt((r-204)**2 + (g-204)**2 + (b-204)**2);
  const distGrey2 = Math.sqrt((r-180)**2 + (g-180)**2 + (b-180)**2);
  return distWhite < 36 || distGrey1 < 36 || distGrey2 < 36;
}

async function processAsset({ src, dst, label }) {
  console.log("\n⚙️  Processing:", label);
  const img = await Jimp.read(src);
  const { width, height } = img.bitmap;
  console.log("   Size:", width + "x" + height);

  let removed = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const hex = img.getPixelColor(x, y);
      const r = (hex >>> 24) & 0xff;
      const g = (hex >>> 16) & 0xff;
      const b = (hex >>>  8) & 0xff;
      if (isBackground(r, g, b)) {
        img.setPixelColor(0x00000000, x, y);
        removed++;
      }
    }
  }

  await img.write(dst);
  console.log("   Done! Removed", removed.toLocaleString(), "bg pixels ->", dst);
}

async function main() {
  console.log("=== Background Removal — Echoes of Bloom Sprites ===");
  for (const asset of ASSETS) {
    try { await processAsset(asset); }
    catch (e) { console.error("   FAILED:", asset.label, e.message); }
  }
  console.log("\nAll done! PNGs saved with transparency.");
}

main();
