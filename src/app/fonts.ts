import localFont from "next/font/local";

// Shared by the locale layout and the not-found page, so both draw the same faces.
// Spec v11 10.4: three self-hosted font files, cut by scripts/subset-fonts.py (src/fonts, SIL OFL licence texts in
// src/fonts/licenses): Inter (weights 400-600), Cormorant Regular and Noto Serif Telugu Regular. All three are
// preloaded; next/font emits the preloads from this shared layout, so they reach every page. The Telugu subset covers
// the characters the site uses (tests/unit/font-coverage.test.ts).
const cormorant = localFont({
  src: "../fonts/CormorantGaramond-400.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  variable: "--font-cormorant",
});

const inter = localFont({
  src: "../fonts/Inter-Latin.woff2",
  weight: "400 600",
  style: "normal",
  display: "swap",
  variable: "--font-inter",
});

const notoTelugu = localFont({
  src: "../fonts/NotoSerifTelugu-Subset.woff2",
  weight: "400",
  style: "normal",
  // Amendment 0004: "optional", not "swap". Under throttled 4G the file arrives about 300 ms after first paint, and a
  // swap from the visitor's system Telugu font rewraps the hero (CLS 0.16 on /te/). No fallback can be metric-matched,
  // because each phone has a different system Telugu font. With "optional" a first slow visit keeps the system face
  // for that view; the preloaded file is cached and every later page draws in Noto Serif Telugu.
  display: "optional",
  variable: "--font-noto-telugu",
});

export const fontClasses = [
  cormorant.variable,
  inter.variable,
  notoTelugu.variable,
].join(" ");
