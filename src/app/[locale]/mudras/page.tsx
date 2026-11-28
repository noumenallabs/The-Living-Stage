import { getStrings, normalizeLocale } from "@/lib/i18n/strings";
import {
  collectSourcesForClaimIds,
  loadAllMudras,
  resolveClaim,
} from "@/lib/content/loader";
import { MUDRA_CALLIGRAPHY } from "@/lib/mudras/svgPaths";

export default async function MudrasPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  const mudras = loadAllMudras();

  return (
    <section className="surface-paper px-4 pb-16 pt-24 sm:px-6 lg:pb-20 lg:pt-28">
      <div className="mx-auto max-w-7xl">
        <header className="mb-10 border-b border-[var(--color-line-paper)] pb-6">
          <p className="mono-label text-[var(--color-vermilion)]" lang={locale}>
            {strings.actThreeEyebrow}
          </p>
          <h1 className="hero-title display-serif mt-2 text-4xl sm:text-6xl text-[var(--color-ink)]" lang={locale}>
            {strings.navMudras}
          </h1>
        </header>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {mudras.map((m) => {
            const firstClaim = resolveClaim(m.viniyoga[0] ?? "");
            const sources = collectSourcesForClaimIds(m.viniyoga);
            return (
              <article
                key={m.id}
                className="flex flex-col justify-between gap-4 rounded border border-[var(--color-line-paper)] bg-[var(--color-paper-soft)] p-5"
              >
                <div>
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="mono-label text-xs text-[var(--color-indigo)]">{m.class}</span>
                    <span className="mono-label text-xs text-[var(--color-vermilion)]">{m.adRef}</span>
                  </div>
                  <svg
                    viewBox="0 0 100 100"
                    role="img"
                    aria-label={m.name[locale]}
                    className="mx-auto my-3 h-24 w-24 text-[var(--color-ink)]"
                  >
                    <path
                      d={MUDRA_CALLIGRAPHY[m.id]?.path ?? ""}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <h2 className="display-serif text-2xl text-[var(--color-ink)]" lang={locale}>
                    {m.name[locale]}
                  </h2>
                  <p className="mono-label text-xs text-[var(--color-indigo)]">{m.iast}</p>
                  {firstClaim ? (
                    <p className="mt-2 text-sm text-[var(--color-body)]" lang={locale}>
                      {firstClaim.text[locale]}
                    </p>
                  ) : null}
                </div>

                <div className="border-t border-[var(--color-line-paper)] pt-3 text-xs">
                  {sources.map((src) =>
                    src.url ? (
                      <a
                        key={src.id}
                        href={src.url}
                        target="_blank"
                        rel="noreferrer"
                        data-source-link=""
                        className="touch-target inline-flex items-center text-[var(--color-indigo)] underline"
                      >
                        {src.title}
                      </a>
                    ) : (
                      <span key={src.id} data-source-link="" className="text-[var(--color-body)]">
                        {src.title}
                      </span>
                    )
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
