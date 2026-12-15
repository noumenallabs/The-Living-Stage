import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter, Noto_Serif_Telugu } from "next/font/google";
import "../globals.css";
import { LOCALES, getStrings, normalizeLocale } from "@/lib/i18n/strings";
import { MobileDock } from "@/components/islands/MobileDock";
import { TopBar } from "@/components/shell/TopBar";
import { SiteFooter } from "@/components/shell/SiteFooter";

// Spec v11 10.3-10.4: Inter (body), Cormorant (display) and Noto Serif Telugu, self-hosted through next/font. The code
// font is gone. Telugu is not preloaded, so English pages fetch it only for the Telugu language-switch label.
// Measured (Lighthouse mobile, median of 3): this setup keeps TBT within budget (/en/mudras ~142 ms). The earlier
// variant (no preload, adjustFontFallback, a variable Telugu file and a separate latin-ext Inter) pushed TBT to ~290 ms.
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-cormorant",
});

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const notoTelugu = Noto_Serif_Telugu({
  subsets: ["telugu"],
  weight: ["400", "500", "600"],
  display: "swap",
  preload: false,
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
