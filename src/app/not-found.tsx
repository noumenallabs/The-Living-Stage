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
        <main id="main-content" className="surface-stage flex min-h-svh flex-col justify-center px-6 py-24 sm:px-12">
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-10">
            <p className="mono-label text-[var(--color-gold)]">404</p>
            {[en, te].map((s) => (
              <section key={s === en ? "en" : "te"} lang={s === en ? "en" : "te"} className="flex flex-col gap-5">
                <h1 className="hero-title display-serif text-4xl text-[var(--color-paper)] sm:text-6xl">{s.notFoundTitle}</h1>
                <p className="text-base text-[var(--color-paper)]/85">{s.notFoundBody}</p>
                <Link
                  href={s === en ? "/en/" : "/te/"}
                  className="stage-trigger w-fit"
                  lang={s === en ? "en" : "te"}
                >
                  {s.notFoundHome} <span aria-hidden="true">→</span>
                </Link>
              </section>
            ))}
          </div>
        </main>
      </body>
    </html>
  );
}
