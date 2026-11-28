import type { ReactNode } from "react";
import type { Metadata } from "next";
import { LOCALES, getStrings, normalizeLocale } from "@/lib/i18n/strings";
import { AtmosphericShader } from "@/components/islands/AtmosphericShader";
import { MobileDock } from "@/components/islands/MobileDock";
import { TopBar } from "@/components/shell/TopBar";
import { SiteFooter } from "@/components/shell/SiteFooter";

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
    <div lang={locale} className="relative flex min-h-svh flex-col">
      <a href="#main-content" className="skip-link" lang={locale}>
        {strings.skipToContent}
      </a>
      <AtmosphericShader />
      <TopBar locale={locale} strings={strings} />
      <main id="main-content" tabIndex={-1} className="relative z-10 flex-1">
        {children}
      </main>
      <SiteFooter locale={locale} strings={strings} />
      <MobileDock locale={locale} strings={strings} />
    </div>
  );
}
