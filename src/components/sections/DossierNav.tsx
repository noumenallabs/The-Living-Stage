import type { Locale } from "@/lib/i18n/strings";

export interface DossierNavItem {
  id: string;
  numeral: string;
  title: string;
}

// In-page chapter index. Each link is a 44 px row so it is a safe touch target.
export function DossierNav({ items, locale }: { items: readonly DossierNavItem[]; locale: Locale }) {
  return (
    <ol className="flex flex-wrap gap-x-4 gap-y-0">
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            lang={locale}
            className="mono-label inline-flex min-h-[44px] items-center gap-2 text-[var(--color-indigo)] hover:text-[var(--color-vermilion)]"
          >
            <span className="text-[var(--color-vermilion)]">{item.numeral}</span>
            {item.title}
          </a>
        </li>
      ))}
    </ol>
  );
}
