export interface DossierNavItem {
  id: string;
  numeral: string;
  title: string;
  lang: string;
}

// In-page section index. Sticky horizontal pill bar on mobile/tablet; each link is a 44 px touch target.
export function DossierNav({ items }: { items: readonly DossierNavItem[] }) {
  return (
    <div className="sticky top-[calc(53px+env(safe-area-inset-top,0px))] z-20 min-w-0 border-y border-[var(--color-line-paper)] bg-[var(--color-paper)]/92 py-2 backdrop-blur-md lg:static lg:border-0 lg:bg-transparent lg:py-0 lg:backdrop-blur-none">
      <ol className="no-scrollbar flex snap-x snap-mandatory gap-2 overflow-x-auto lg:flex-wrap lg:gap-x-4 lg:gap-y-0 lg:overflow-visible">
        {items.map((item) => (
          <li key={item.id} className="shrink-0 snap-start">
            <a
              href={`#${item.id}`}
              lang={item.lang}
              className="native-press mono-label inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full border border-[var(--color-line-paper)] bg-[var(--color-paper-warm)] px-3.5 text-[var(--color-indigo)] hover:border-[var(--color-vermilion)] hover:text-[var(--color-vermilion)] lg:rounded-none lg:border-0 lg:bg-transparent lg:px-0"
            >
              <span className="text-[var(--color-vermilion)]">{item.numeral}</span>
              {item.title}
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}
