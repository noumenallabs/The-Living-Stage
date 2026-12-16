import localFont from "next/font/local";

// Shared by the locale layout and the not-found page, so both draw the same faces.
// Spec v11 10.4: three self-hosted font files, cut by scripts/subset-fonts.py (src/fonts, SIL OFL licence texts in
// src/fonts/licenses). Inter and Cormorant (Regular only, no italic) are preloaded. Telugu is preloaded too: next/font
// preloads are emitted by this shared layout, so they reach every page, and an unpreloaded Telugu font swapped into the
// hero on /te/ (CLS 0.16). Measured on /te/ at 390 and 1440 px: no layout shift with the preload. The Telugu subset
// covers the characters the site uses.
const cormorant = localFont({
  src: "../fonts/CormorantGaramond-400.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  variable: "--font-cormorant",
});

const inter = localFont({
  src: "../fonts/Inter-Latin.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-inter",
});

const notoTelugu = localFont({
  src: "../fonts/NotoSerifTelugu-Subset.woff2",
  weight: "400 600",
  style: "normal",
  display: "swap",
  variable: "--font-noto-telugu",
});

export const fontClasses = [
  cormorant.variable,
  inter.variable,
  notoTelugu.variable,
].join(" ");
