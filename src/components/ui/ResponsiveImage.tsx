// Spec v11 10.4: a server component (no client code). It renders AVIF and WebP srcsets made by scripts/build-images.ts,
// with the JPG as the <img> fallback. The average-colour placeholder reaches the browser as a CSS custom property.
// Only the first-screen image is eager (fetchPriority high); every other image is lazy.
import fs from "node:fs";
import path from "node:path";
import type { CSSProperties } from "react";

interface ManifestVariant {
  width: number;
  avif: string;
  webp: string;
}

interface ManifestEntry {
  width: number;
  height: number;
  placeholder: string;
  variants: ManifestVariant[];
}

const MANIFEST_FILE = path.join(process.cwd(), "public", "media", "generated", "manifest.json");

// Read once per build. A missing manifest (for example before the image step has run) falls back to the plain JPG.
let manifestCache: Record<string, ManifestEntry> | null = null;
function readManifest(): Record<string, ManifestEntry> {
  if (manifestCache) return manifestCache;
  try {
    manifestCache = JSON.parse(fs.readFileSync(MANIFEST_FILE, "utf8")) as Record<string, ManifestEntry>;
  } catch {
    manifestCache = {};
  }
  return manifestCache;
}

export interface ResponsiveImageProps {
  /** Path under public/, as listed in content/media.json, for example "media/stage-plate.jpg". */
  path: string;
  alt: string;
  /** Intrinsic size of the source picture, so the box is reserved before the file arrives. */
  width: number;
  height: number;
  /** The `sizes` attribute: how wide the picture is on screen at each viewport. */
  sizes: string;
  /** Only the first-screen image is eager. */
  eager?: boolean;
  className?: string;
  /** Spec v11 3.2-3.3: the origin of the picture (for example "ai-concept"), kept on the element. */
  origin?: string;
}

export function ResponsiveImage({
  path: src,
  alt,
  width,
  height,
  sizes,
  eager = false,
  className,
  origin,
}: ResponsiveImageProps) {
  const entry = readManifest()[src];
  const style = entry ? ({ "--media-placeholder": entry.placeholder } as CSSProperties) : undefined;
  const avifSrcSet = entry?.variants.map((v) => `/${v.avif} ${v.width}w`).join(", ");
  const webpSrcSet = entry?.variants.map((v) => `/${v.webp} ${v.width}w`).join(", ");

  return (
    <picture className="contents">
      {avifSrcSet ? <source type="image/avif" srcSet={avifSrcSet} sizes={sizes} /> : null}
      {webpSrcSet ? <source type="image/webp" srcSet={webpSrcSet} sizes={sizes} /> : null}
      <img
        src={`/${src}`}
        alt={alt}
        width={width}
        height={height}
        sizes={avifSrcSet ? sizes : undefined}
        loading={eager ? "eager" : "lazy"}
        decoding={eager ? "sync" : "async"}
        fetchPriority={eager ? "high" : "low"}
        style={style}
        className={className}
        data-origin={origin}
      />
    </picture>
  );
}
