import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "../globals.css";
import { LOCALES, getStrings, normalizeLocale } from "@/lib/i18n/strings";
import { MobileDock } from "@/components/islands/MobileDock";
import { TopBar } from "@/components/shell/TopBar";
import { SiteFooter } from "@/components/shell/SiteFooter";
import { SITE_ORIGIN } from "@/lib/seo/site";

// Spec v11 10.4: three self-hosted font files, cut by scripts/subset-fonts.py (src/fonts, SIL OFL licence texts in
// src/fonts/licenses). Inter and Cormorant (Regular only, no italic) are preloaded. Telugu is preloaded too: next/font
// preloads are emitted by this shared layout, so they reach every page, and an unpreloaded Telugu font swapped into the
// hero on /te/ (CLS 0.16). Measured on /te/ at 390 and 1440 px: no layout shift with the preload. The Telugu subset
// covers the characters the site uses.
const cormorant = localFont({
  src: "../../fonts/CormorantGaramond-400.woff2",
  weight: "400",
  style: "normal",
  display: "swap",
  variable: "--font-cormorant",
});

const inter = localFont({
  src: "../../fonts/Inter-Latin.woff2",
  weight: "100 900",
  style: "normal",
  display: "swap",
  variable: "--font-inter",
});

const notoTelugu = localFont({
  src: "../../fonts/NotoSerifTelugu-Subset.woff2",
  weight: "400 600",
  style: "normal",
  display: "swap",
  variable: "--font-noto-telugu",
});

const fontClasses = [
  cormorant.variable,
  inter.variable,
  notoTelugu.variable,
].join(" ");

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Spec v11 10.3: respect safe-area insets on the fixed top bar and bottom dock.
  viewportFit: "cover",
};

// Spec v11 10.4: prerender the likely next room. Inert JSON, so it is not JavaScript. Same-origin room links only;
// in-page anchors are excluded.
const speculationRules = {
  prerender: [
    {
      where: {
        and: [
          { or: [{ href_matches: "/en/*" }, { href_matches: "/te/*" }] },
          { not: { selector_matches: 'a[href^="#"]' } },
        ],
      },
      eagerness: "moderate",
    },
  ],
};

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  return {
    // Spec v11 9.3: relative metadata URLs (share images, canonicals) resolve against the site origin.
    metadataBase: new URL(SITE_ORIGIN),
    title: `${strings.siteTitle} — ${strings.siteTagline}`,
    description: strings.heroSubtitle,
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);

  return (
    <html lang={locale} className={fontClasses}>
      <body className="mobile-dock-spacer">
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: JSON.stringify(speculationRules) }} />
        <div className="relative flex min-h-svh flex-col">
          <a href="#main-content" className="skip-link" lang={locale}>
            {strings.skipToContent}
          </a>
          <TopBar locale={locale} strings={strings} />
          <main id="main-content" tabIndex={-1} className="relative z-10 flex-1">
            {children}
          </main>
          <SiteFooter locale={locale} strings={strings} />
          <MobileDock locale={locale} strings={strings} />
        </div>
      </body>
    </html>
  );
}
