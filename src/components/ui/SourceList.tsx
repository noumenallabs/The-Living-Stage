import type { SourceEntry } from "@/lib/content/loader";
import { getStrings, type Locale } from "@/lib/i18n/strings";

// The numbered sources a room or mudra page cites, with the locators cited for each (spec v11 2.2).
// Source names are English registry data, so each entry is marked lang="en".
export function SourceList({ entries, locale }: { entries: readonly SourceEntry[]; locale: Locale }) {
  const citedAt = getStrings(locale).sourceCitedAt;
  return (
    <ol className="list-none divide-y divide-line border-y border-line">
      {entries.map(({ number, source, locators }) => {
        const meta = [source.author, source.publisher, source.year ? String(source.year) : undefined]
          .filter(Boolean)
          .join(" · ");
        const title = source.url ? (
          <a
            href={source.url}
            target="_blank"
            rel="noopener"
            data-source-link=""
            className="inline-flex min-h-[44px] items-center font-serif text-lg text-accent-secondary underline underline-offset-4 hover:text-accent"
          >
            {source.title}
          </a>
        ) : (
          <span data-source-link="" className="font-serif text-lg text-fg">
            {source.title}
          </span>
        );
        return (
          <li
            key={source.id}
            id={`src-${number}`}
            lang="en"
            className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-x-3 py-5"
          >
            <span className="mono-label pt-1 text-accent">{number}</span>
            <div className="flex min-w-0 flex-col gap-1">
              {title}
              <p className="text-sm text-fg-muted">
                {meta}
                <span className="mono-label ml-3 border border-line px-1.5 text-[0.62rem] text-accent-secondary">
                  {source.tier}
                </span>
              </p>
              {locators.length > 0 ? (
                <p className="mt-1 text-[0.8rem] text-accent-secondary">
                  <span className="mono-label mr-2" lang={locale}>
                    {citedAt}:
                  </span>
                  <span className="font-sans">{locators.join(" · ")}</span>
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
