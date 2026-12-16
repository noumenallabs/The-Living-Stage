import type { Metadata } from "next";
import { pageTitle } from "@/lib/i18n/pageTitle";
import { getStrings, normalizeLocale, pickStrings, type Locale, type UiStrings } from "@/lib/i18n/strings";
import {
  loadAllCorrections,
  loadAllEmbeds,
  loadAllRooms,
  loadAllSources,
  loadAllTraditions,
  loadTraditionById,
  type TEmbed,
  type TSource,
} from "@/lib/content/loader";
import { pickText } from "@/lib/content/pick";
import { pageUrl } from "@/lib/seo/site";
import { CorrectionForm, type CorrectionRoom } from "@/components/ui/CorrectionForm";
import { ArchiveFilter } from "@/components/islands/ArchiveFilter";
import { ARCHIVE_FILTER_KEYS, CORRECTION_FORM_KEYS } from "@/lib/i18n/islandKeys";
import { roomAlternates, roomSocial } from "@/lib/seo/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  return {
    title: pageTitle(strings.archiveTitle, strings),
    alternates: roomAlternates(locale, "/archive"),
    ...roomSocial(locale, "/archive", strings.navArchive),
  };
}

export default async function ArchivePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);

  const sources = loadAllSources();
  const embeds = loadAllEmbeds();
  const corrections = loadAllCorrections();
  const allTraditions = loadAllTraditions();
  const allRooms = loadAllRooms();
  const sourceTraditions = new Map<string, Set<string>>();
  for (const room of allRooms) {
    for (const section of room.sections) {
      for (const p of section.paragraphs) {
        for (const ref of p.sources) {
          let set = sourceTraditions.get(ref.sourceId);
          if (!set) {
            set = new Set<string>();
            sourceTraditions.set(ref.sourceId, set);
          }
          set.add(room.id);
        }
      }
    }
  }
  const tiers = ["T1", "T2", "T3", "T4"] as const;
  // Spec v11 2.4: the newest correction's date; ISO dates sort as text.
  const lastCorrected = corrections.map((c) => c.date).sort().at(-1);
  // The form's room list: each room's route key and its name in the visitor's language.
  const roomList: { value: string; route: string; label: string }[] = [
    { value: "entrance", route: "", label: strings.siteTitle },
    { value: "/theatre", route: "/theatre", label: strings.navStudy },
    { value: "/tala", route: "/tala", label: strings.navTala },
    { value: "/mudras", route: "/mudras", label: strings.navMudras },
    { value: "/navarasa", route: "/navarasa", label: strings.navNavarasa },
    { value: "/atlas", route: "/atlas", label: strings.navAtlas },
    { value: "/archive", route: "/archive", label: strings.navArchive },
    ...allTraditions.map((t) => ({ value: `/traditions/${t.id}`, route: `/traditions/${t.id}`, label: t.name[locale] })),
  ];
  const rooms: CorrectionRoom[] = roomList.map((r) => ({ value: r.value, label: r.label, url: pageUrl(locale, r.route) }));
  const traditionOptions = allTraditions.map((t) => ({ id: t.id, label: t.name[locale] }));

  return (
    <section className="surface-paper px-4 pb-16 pt-28 sm:px-6 lg:pb-20 lg:pt-32">
      <div className="mx-auto flex max-w-5xl flex-col gap-12">
        <header className="border-b border-[var(--color-line-paper)] pb-6">
          <h1 className="hero-title display-serif text-4xl sm:text-6xl text-[var(--color-ink)]" lang={locale}>
            {strings.archiveTitle}
          </h1>
        </header>

        <section className="flex flex-col gap-8">
          <h2 className="mono-label text-[var(--color-indigo)]" lang={locale}>
            {strings.archiveSources}
          </h2>
          <ArchiveFilter
            locale={locale}
            strings={pickStrings(strings, ARCHIVE_FILTER_KEYS)}
            traditions={traditionOptions}
            totalCount={sources.length}
          />
          {tiers.map((tier) => {
            const group = sources.filter((s) => s.tier === tier);
            if (group.length === 0) return null;
            return (
              <div key={tier} data-archive-tier-group={tier} className="flex flex-col gap-3">
                <h3 className="mono-label text-xs text-[var(--color-vermilion)]">{tier}</h3>
                <ul className="flex flex-col gap-3">
                  {group.map((src) => (
                    <SourceItem
                      key={src.id}
                      source={src}
                      citingTraditions={[...(sourceTraditions.get(src.id) ?? [])]}
                    />
                  ))}
                </ul>
              </div>
            );
          })}
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="mono-label text-[var(--color-indigo)]" lang={locale}>
            {strings.archivePerformances}
          </h2>
          <ul className="flex flex-col gap-3">
            {embeds.map((embed) => (
              <PerformanceCredit key={embed.id} embed={embed} locale={locale} strings={strings} />
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="mono-label text-[var(--color-indigo)]" lang={locale}>
            {strings.archiveCorrections}
          </h2>
          <p className="text-sm text-[var(--color-body)]" lang={locale}>
            {lastCorrected
              ? `${strings.correctionLastLabel}: ${lastCorrected}`
              : strings.correctionNone}
          </p>
          <ul className="flex flex-col gap-3">
            {corrections.map((c, idx) => (
              <li
                key={`${c.date}-${idx}`}
                lang="en"
                className="rounded border border-[var(--color-line-paper)] bg-[var(--color-paper-soft)] p-4 text-sm text-[var(--color-body)]"
              >
                <p className="mono-label text-xs text-[var(--color-vermilion)]">
                  {c.date} · {c.target}
                </p>
                <p className="mt-1 font-medium text-[var(--color-ink)]">{c.change}</p>
                <p className="mt-1">{c.reason}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="flex flex-col gap-4 border-t border-[var(--color-line-paper)] pt-10">
          <h2 className="display-serif text-3xl text-[var(--color-ink)]" lang={locale}>
            {strings.correctionTitle}
          </h2>
          <p className="max-w-2xl text-sm text-[var(--color-body)]" lang={locale}>
            {strings.correctionIntro}
          </p>
          <p className="mono-label text-xs text-[var(--color-vermilion)]" lang={locale}>
            {strings.correctionWeek}
          </p>
          <CorrectionForm locale={locale} strings={pickStrings(strings, CORRECTION_FORM_KEYS)} rooms={rooms} />
        </section>
      </div>
    </section>
  );
}

function SourceItem({ source, citingTraditions }: { source: TSource; citingTraditions: readonly string[] }) {
  const meta = [source.author, source.publisher, source.year ? String(source.year) : undefined]
    .filter(Boolean)
    .join(" · ");
  const searchBlob = [source.title, source.author, source.publisher, source.year ? String(source.year) : "", source.tier, ...citingTraditions]
    .filter(Boolean)
    .join(" ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
  return (
    <li
      lang="en"
      data-archive-source=""
      data-source-tier={source.tier}
      data-source-traditions={citingTraditions.join(",")}
      data-source-search={searchBlob}
      className="rounded border border-[var(--color-line-paper)] bg-[var(--color-paper-soft)] p-4 text-sm text-[var(--color-body)]"
    >
      <p className="mono-label text-xs text-[var(--color-indigo)]">{meta}</p>
      {source.url ? (
        <a
          href={source.url}
          target="_blank"
          rel="noopener"
          data-source-link=""
          className="mt-1 inline-flex min-h-[44px] min-w-[44px] items-center font-medium text-[var(--color-indigo)] underline underline-offset-4"
        >
          {source.title}
        </a>
      ) : (
        <p className="mt-1 font-medium text-[var(--color-ink)]" data-source-link="">
          {source.title}
        </p>
      )}
    </li>
  );
}

function PerformanceCredit({
  embed,
  locale,
  strings,
}: {
  embed: TEmbed;
  locale: Locale;
  strings: UiStrings;
}) {
  const item = pickText(embed.item, locale);
  const tradition = loadTraditionById(embed.tradition);
  return (
    <li className="rounded border border-[var(--color-line-paper)] bg-[var(--color-paper-soft)] p-4 text-sm text-[var(--color-body)]">
      <p className="mono-label text-xs text-[var(--color-vermilion)]" lang={locale}>
        {tradition?.name[locale]}
      </p>
      <p className="mt-1 font-medium text-[var(--color-ink)]" lang={item.lang}>
        {item.text}
      </p>
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        <dt className="mono-label text-xs text-[var(--color-indigo)]" lang={locale}>
          {strings.embedPerformedBy}
        </dt>
        <dd>{embed.dancer}</dd>
        {embed.accompanists && embed.accompanists.length > 0 ? (
          <>
            <dt className="mono-label text-xs text-[var(--color-indigo)]" lang={locale}>
              {strings.embedAccompanists}
            </dt>
            <dd>{embed.accompanists.join(", ")}</dd>
          </>
        ) : null}
        <dt className="mono-label text-xs text-[var(--color-indigo)]" lang={locale}>
          {strings.embedChannel}
        </dt>
        <dd>
          <a href={embed.channelUrl} target="_blank" rel="noopener" className="inline-flex min-h-[44px] min-w-[44px] items-center underline underline-offset-4">
            {embed.channel}
          </a>
        </dd>
      </dl>
    </li>
  );
}
