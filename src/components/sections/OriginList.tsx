import type { Locale } from "@/lib/i18n/strings";
import type { TTradition } from "@/lib/content/loader";

interface OriginListProps {
  locale: Locale;
  label: string;
  traditions: readonly TTradition[];
  activeId: string;
}

// Touch-safe alternative to the map pins: every origin is a 44 px link, and the current one is
// marked with aria-current and the same vermilion as its active pin.
export function OriginList({ locale, label, traditions, activeId }: OriginListProps) {
  return (
    <nav aria-label={label}>
      <ol className="grid grid-cols-2 gap-x-4">
        {traditions.map((t) => {
          const current = t.id === activeId;
          return (
            <li key={t.id} className="border-b border-[var(--color-line-paper)]">
              <a
                href={`/${locale}/traditions/${t.id}/`}
                aria-current={current ? "page" : undefined}
                className="flex min-h-[44px] flex-col justify-center py-2 hover:text-[var(--color-vermilion)]"
              >
                <span lang={locale} className="flex items-center gap-2 text-[1.0625rem] text-[var(--color-ink)]">
                  <span
                    aria-hidden="true"
                    className={`inline-block size-2 shrink-0 rounded-full ${
                      current ? "bg-[var(--color-vermilion)]" : "bg-[var(--color-indigo)]/40"
                    }`}
                  />
                  {t.name[locale]}
                </span>
                <span lang={locale} className="pl-4 text-xs text-[var(--color-indigo)]">
                  {t.region[locale]}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
