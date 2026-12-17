import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import "../globals.css";
import { fontClasses } from "../fonts";
import { LOCALES, getStrings, normalizeLocale, pickStrings } from "@/lib/i18n/strings";
import { MobileDock } from "@/components/islands/MobileDock";
import { AudioMiniBar } from "@/components/islands/AudioMiniBar";
import { AUDIO_MINI_BAR_KEYS, MOBILE_DOCK_KEYS } from "@/lib/i18n/islandKeys";
import { TopBar } from "@/components/shell/TopBar";
import { SiteFooter } from "@/components/shell/SiteFooter";
import { SITE_ORIGIN } from "@/lib/seo/site";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Spec v11 10.3: respect safe-area insets on the fixed top bar and bottom dock.
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F3EFE7" },
    { media: "(prefers-color-scheme: dark)", color: "#0D0C0A" },
  ],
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

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  return {
    // Spec v11 9.3: relative metadata URLs (share images, canonicals) resolve against the site origin.
    metadataBase: new URL(SITE_ORIGIN),
    title: `${strings.siteTitle} — ${strings.siteTagline}`,
    description: strings.heroSubtitle,
    manifest: "/manifest.webmanifest",
    appleWebApp: {
      capable: true,
      statusBarStyle: "black-translucent",
      title: strings.siteTitle,
    },
  };
}

const themeInitScript = `(()=>{var d=document.documentElement,m=matchMedia("(prefers-color-scheme: dark)"),p="system";try{p=localStorage.getItem("tls-theme")||"system"}catch{}var t=p==="light"||p==="dark"?p:m.matches?"dark":"light";d.dataset.theme=t;var c=t==="dark"?"#0D0C0A":"#F3EFE7";document.querySelectorAll('meta[name="theme-color"]').forEach(e=>e.setAttribute("content",c))})();`;

const motionInitScript = `(()=>{var d=document.documentElement.dataset,s=null;try{s=localStorage.getItem("ls-reduced-motion")}catch{}var r=s==="true"||(s!=="false"&&matchMedia("(prefers-reduced-motion: reduce)").matches);d.reducedMotion=r?"true":"false";d.motionFrozen=r?"true":"false"})();`;

// Vercel Web Analytics: first-party and cookieless (spec v11 §10.4). Added only to builds that run on Vercel,
// and loaded after the page's load event so it stays off the critical path.
const analyticsScript =
  process.env.VERCEL === "1"
    ? `window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};addEventListener("load",()=>{var s=document.createElement("script");s.src="/_vercel/insights/script.js";s.defer=true;document.head.appendChild(s)});`
    : null;

const swRegisterScript = `if("serviceWorker"in navigator&&location.protocol==="https:")addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));`;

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
    <html lang={locale} className={fontClasses} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: motionInitScript }} />
        <script dangerouslySetInnerHTML={{ __html: swRegisterScript }} />
        {analyticsScript ? <script dangerouslySetInnerHTML={{ __html: analyticsScript }} /> : null}
      </head>
      <body className="mobile-dock-spacer">
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: JSON.stringify(speculationRules) }} />
        <div className="relative flex min-h-svh flex-col">
          <a href="#main-content" className="skip-link" lang={locale}>
            {strings.skipToContent}
          </a>
          <TopBar locale={locale} strings={strings} />
          <main id="main-content" tabIndex={-1} className="mobile-main-enter relative z-10 flex-1">
            {children}
          </main>
          <SiteFooter locale={locale} strings={strings} />
          <AudioMiniBar locale={locale} strings={pickStrings(strings, AUDIO_MINI_BAR_KEYS)} />
          <MobileDock locale={locale} strings={pickStrings(strings, MOBILE_DOCK_KEYS)} />
        </div>
      </body>
    </html>
  );
}
