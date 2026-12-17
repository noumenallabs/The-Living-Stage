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
  const en = getStrings("en");
  const te = getStrings("te");
  return (
    <html lang="en" className={fontClasses}>
      <body>
        <main id="main-content" className="surface-stage flex min-h-svh flex-col justify-center px-6 py-20 sm:px-12">
          <div className="mx-auto flex w-full max-w-5xl flex-col gap-10">
            <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line-stage pb-5">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-gold-bright/70" aria-hidden="true" />
                <p className="display-serif text-sm tracking-[0.18em] uppercase text-paper/90">
                  {en.siteTitle} <span aria-hidden="true">·</span>{" "}
                  <span lang="te" className="tracking-normal normal-case">
                    {te.siteTitle}
                  </span>
                </p>
              </div>
              <p className="mono-label text-gold-bright">404 · STAGE ARCHIVE</p>
            </header>

            <div className="grid gap-10 md:grid-cols-2 md:gap-12">
              <section lang="en" className="flex flex-col gap-5">
                <h1 className="hero-title display-serif text-4xl text-paper sm:text-5xl">{en.notFoundTitle}</h1>
                <p className="text-base leading-relaxed text-paper/85">{en.notFoundBody}</p>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link href="/en/" className="stage-trigger w-fit" lang="en">
                    {en.notFoundHome} <span aria-hidden="true">→</span>
                  </Link>
                  <Link href="/en/atlas/" className="footer-link touch-target text-xs" lang="en">
                    {en.navAtlas}
                  </Link>
                  <Link href="/en/theatre/" className="footer-link touch-target text-xs" lang="en">
                    {en.navStudy}
                  </Link>
                  <Link href="/en/tala/" className="footer-link touch-target text-xs" lang="en">
                    {en.navTala}
                  </Link>
                </div>
              </section>

              <section
                lang="te"
                className="flex flex-col gap-5 border-t border-line-stage pt-8 md:border-l md:border-t-0 md:pl-10 md:pt-0"
              >
                <h2 className="hero-title display-serif text-3xl text-paper sm:text-4xl">{te.notFoundTitle}</h2>
                <p className="text-base text-paper/85">{te.notFoundBody}</p>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  <Link href="/te/" className="stage-trigger w-fit" lang="te">
                    {te.notFoundHome} <span aria-hidden="true">→</span>
                  </Link>
                  <Link href="/te/atlas/" className="footer-link touch-target text-xs" lang="te">
                    {te.navAtlas}
                  </Link>
                  <Link href="/te/theatre/" className="footer-link touch-target text-xs" lang="te">
                    {te.navStudy}
                  </Link>
                  <Link href="/te/tala/" className="footer-link touch-target text-xs" lang="te">
                    {te.navTala}
                  </Link>
                </div>
              </section>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
