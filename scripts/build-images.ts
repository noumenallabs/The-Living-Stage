// Spec v11 10.4: AVIF and WebP at 480, 768, 1280 and 1920 px wide for every JPG under public/media, plus an
// average-colour placeholder. Output goes to public/media/generated/ (git-ignored) with a manifest the
// ResponsiveImage component reads at build time. Runs before `next build` (package.json "build").
// The JPG itself stays in public/media as the <img> fallback. Sizes above the source width are skipped.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "..");
const MEDIA = path.join(ROOT, "public", "media");
const OUT = path.join(MEDIA, "generated");
const WIDTHS = [480, 768, 1280, 1920];

export interface ImageVariant {
  width: number;
  avif: string;
  webp: string;
}

export interface ImageEntry {
  width: number;
  height: number;
  placeholder: string;
  variants: ImageVariant[];
}

async function buildOne(file: string): Promise<[string, ImageEntry]> {
  const rel = path.relative(path.join(ROOT, "public"), file).split(path.sep).join("/");
  const base = path.basename(file, path.extname(file));
  const image = sharp(file);
  const meta = await image.metadata();
  const srcWidth = meta.width ?? 0;
  const srcHeight = meta.height ?? 0;
  if (!srcWidth || !srcHeight) throw new Error(`${rel}: cannot read the image size`);

  const stats = await sharp(file).stats();
  const [r, g, b] = stats.channels.map((c) => Math.round(c.mean));
  const placeholder = `rgb(${r} ${g} ${b})`;

  const widths = WIDTHS.filter((w) => w <= srcWidth);
  const variants: ImageVariant[] = [];
  for (const width of widths) {
    const avifName = `${base}-${width}.avif`;
    const webpName = `${base}-${width}.webp`;
    const resized = () => sharp(file).resize({ width, withoutEnlargement: true });
    await resized().avif({ quality: 50, effort: 6 }).toFile(path.join(OUT, avifName));
    await resized().webp({ quality: 78 }).toFile(path.join(OUT, webpName));
    variants.push({ width, avif: `media/generated/${avifName}`, webp: `media/generated/${webpName}` });
  }
  return [rel, { width: srcWidth, height: srcHeight, placeholder, variants }];
}

async function main(): Promise<void> {
  fs.mkdirSync(OUT, { recursive: true });
  const jpgs = fs
    .readdirSync(MEDIA)
    .filter((f) => /\.jpe?g$/i.test(f))
    .sort();
  const manifest: Record<string, ImageEntry> = {};
  for (const name of jpgs) {
    const [key, entry] = await buildOne(path.join(MEDIA, name));
    manifest[key] = entry;
    console.log(`${key}: ${entry.variants.map((v) => v.width).join(", ")} px, placeholder ${entry.placeholder}`);
  }
  fs.writeFileSync(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");
  console.log(`wrote ${jpgs.length} image(s) and manifest.json to public/media/generated/`);
}

main().catch((e: unknown) => {
  console.error(e);
  process.exit(1);
});
