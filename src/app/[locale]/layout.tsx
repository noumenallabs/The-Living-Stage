import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter, Noto_Serif_Telugu } from "next/font/google";
import "../globals.css";
import { LOCALES, getStrings, normalizeLocale } from "@/lib/i18n/strings";
import { MobileDock } from "@/components/islands/MobileDock";
import { TopBar } from "@/components/shell/TopBar";
import { SiteFooter } from "@/components/shell/SiteFooter";

// Spec v11 10.3-10.4: one variable Latin body face (Inter, with its diacritic subset), one display face (Cormorant:
// the regular and italic the home page sets), and one variable Telugu face. Only the faces a page actually uses are
// downloaded (unicode-range). adjustFontFallback limits the swap shift on Latin text. Nothing is preloaded: with
// Next 16.5 a preloaded face is fetched a second time under its unpreloaded name, which costs a download per page.
const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  adjustFontFallback: true,
  preload: false,
  variable: "--font-inter",
});

const interExtended = Inter({
  subsets: ["latin-ext"],
  display: "swap",
  adjustFontFallback: true,
  preload: false,
  variable: "--font-inter-ext",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
  adjustFontFallback: true,
  preload: false,
  variable: "--font-cormorant",
});

const notoTelugu = Noto_Serif_Telugu({
  subsets: ["telugu"],
  display: "swap",
  adjustFontFallback: true,
  preload: false,
  variable: "--font-noto-telugu",
});

const fontClasses = [
  cormorant.variable,
  inter.variable,
  interExtended.variable,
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
