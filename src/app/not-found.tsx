import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { fontClasses } from "./fonts";
import { getStrings } from "@/lib/i18n/strings";

// Spec v11 9.6: the 404 page in the museum's style. It sits outside the locale layout, so it shows both languages and
// links home in both. The export writes it to out/404.html.
export const metadata: Metadata = {
  title: "The Living Stage",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  const sections = [
    { locale: "en" as const, strings: getStrings("en") },
    { locale: "te" as const, strings: getStrings("te") },
  ];

  return (
    <html lang="en" className={fontClasses}>
      <body>
        <main id="main-content" className="surface-stage flex min-h-svh flex-col items-center justify-center px-6 py-20 sm:px-12">
          <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-10">
            <div className="flex flex-col items-center gap-5 text-center">
              <svg
                aria-hidden="true"
                className="h-16 w-16 text-[var(--color-gold-bright)]"
                fill="none"
                viewBox="0 0 64 64"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M8 56V26C8 12.7452 18.7452 2 32 2C45.2548 2 56 12.7452 56 26V56"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <path
                  d="M14 56V26C14 16.0589 22.0589 8 32 8C41.9411 8 50 16.0589 50 26V56"
                  stroke="currentColor"
                  strokeOpacity="0.55"
                  strokeWidth="1.2"
                />
                <line stroke="currentColor" strokeWidth="1.2" x1="4" x2="60" y1="56" y2="56" />
                <line stroke="currentColor" strokeWidth="1.2" x1="32" x2="32" y1="2" y2="8" />
                <circle cx="32" cy="18" r="2.2" stroke="currentColor" strokeWidth="1.2" />
              </svg>
              <p className="display-serif tabular-nums text-5xl tracking-[0.16em] text-[var(--color-gold-bright)] sm:text-6xl" lang="en">
                404
              </p>
            </div>

            <div className="grid w-full grid-cols-1 gap-10 border-t border-[var(--color-line-stage)] pt-10 md:grid-cols-[1fr_1px_1fr] md:gap-12">
              {sections.map(({ locale, strings }, index) => {
                const quickLinks = [
                  { href: `/${locale}/mudras/`, label: strings.navMudras },
                  { href: `/${locale}/navarasa/`, label: strings.navNavarasa },
                  { href: `/${locale}/atlas/`, label: strings.navAtlas },
                ];

                return (
                  <div key={locale} className="contents">
                    {index === 1 ? (
                      <div aria-hidden="true" className="hidden self-stretch bg-[var(--color-line-stage)] md:block" />
                    ) : null}
                    <section
                      lang={locale}
                      className={`flex flex-col items-start gap-5 ${
                        index === 1 ? "border-t border-[var(--color-line-stage)] pt-10 md:border-t-0 md:pt-0" : ""
                      }`}
                    >
                      {index === 0 ? (
                        <h1 className="hero-title display-serif text-3xl text-[var(--color-paper)] sm:text-5xl">
                          {strings.notFoundTitle}
                        </h1>
                      ) : (
                        <h2 className="hero-title display-serif text-2xl text-[var(--color-paper)] sm:text-4xl">
                          {strings.notFoundTitle}
                        </h2>
                      )}
                      <p className="max-w-md text-base text-[var(--color-paper)]/80">
                        {strings.notFoundBody}
                      </p>
                      <div className="flex flex-col items-start gap-4 pt-2">
                        <Link
                          href={`/${locale}/`}
                          className="touch-target mono-label inline-flex items-center gap-3 border border-[var(--color-line-stage-strong)] px-5 py-2.5 text-[var(--color-gold-bright)] hover:bg-[var(--color-gold)]/15"
                          lang={locale}
                        >
                          {strings.notFoundHome} <span aria-hidden="true">→</span>
                        </Link>
                        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                          {quickLinks.map((item) => (
                            <Link
                              key={item.href}
                              href={item.href}
                              lang={locale}
                              className="stage-trigger"
                            >
                              {item.label}
                            </Link>
                          ))}
                        </div>
                      </div>
                    </section>
                  </div>
                );
              })}
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
