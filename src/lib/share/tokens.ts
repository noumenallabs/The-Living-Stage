// Colour values for the share images (spec v11 9.3). Satori draws to a PNG, so it cannot read CSS custom properties;
// these values mirror the @theme tokens in src/app/globals.css. tests/unit/share-images.test.ts fails if they drift.
export const SHARE_TOKENS = {
  stageDeep: "#0D0C0A",
  paper: "#F3EFE7",
  gold: "#C49B63",
  goldBright: "#E8C794",
} as const;

/** The share image size in pixels: the Open Graph and Twitter large-card size. */
export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 } as const;
