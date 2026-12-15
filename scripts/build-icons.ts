// Spec v11 9.6: the favicon set. src/app/icon.svg is the master; this writes the PNG fallbacks that the app file
// conventions pick up: src/app/icon.png (32 px) for browsers without SVG icons, and src/app/apple-icon.png (180 px)
// for home screens. Run by hand after icon.svg changes: node scripts/build-icons.ts (the outputs are committed).
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const APP = path.resolve(import.meta.dirname, "..", "src", "app");
const svg = fs.readFileSync(path.join(APP, "icon.svg"));

const outputs: [string, number][] = [
  ["icon.png", 32],
  ["apple-icon.png", 180],
];

for (const [name, size] of outputs) {
  await sharp(svg, { density: 384 }).resize(size, size).png({ compressionLevel: 9 }).toFile(path.join(APP, name));
  console.log(`wrote src/app/${name} (${size} px)`);
}
