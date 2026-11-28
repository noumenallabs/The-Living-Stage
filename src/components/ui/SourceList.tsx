import type { DossierSourceEntry } from "@/lib/content/dossier";

// Source names are English registry data, so each entry is marked lang="en" on every page.
export function SourceList({ entries }: { entries: readonly DossierSourceEntry[] }) {
  return (
    <ol className="list-none divide-y divide-[var(--color-line-paper)] border-y border-[var(--color-line-paper)]">
      {entries.map(({ number, source, locators }) => {
        const meta = [source.author, source.publisher, source.year ? String(source.year) : undefined]
          .filter(Boolean)
          .join(" · ");
        const title = source.url ? (
          <a
            href={source.url}
            target="_blank"
            rel="noreferrer"
            data-source-link=""
            className="inline-flex min-h-[44px] items-center font-serif text-lg italic text-[var(--color-indigo)] underline underline-offset-4"
          >
            {source.title}
          </a>
        ) : (
          <span data-source-link="" className="font-serif text-lg italic text-[var(--color-ink)]">
            {source.title}
          </span>
        );
        return (
          <li
            key={source.id}
            id={`src-${source.id}`}
            lang="en"
            className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3 py-5"
          >
            <span className="mono-label pt-1 text-[var(--color-vermilion)]">{number}</span>
            <div className="flex min-w-0 flex-col gap-1">
              {title}
              <p className="text-sm text-[var(--color-body)]">
                {meta}
                <span className="mono-label ml-3 border border-[var(--color-line-paper)] px-1.5 text-[0.62rem] text-[var(--color-indigo)]">
                  {source.tier}
                </span>
              </p>
              {locators.length > 0 ? (
                <ul className="mt-1 flex flex-col gap-0.5 font-mono text-[0.8rem] text-[var(--color-indigo)]">
                  {locators.map((loc) => (
                    <li key={loc}>{loc}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
