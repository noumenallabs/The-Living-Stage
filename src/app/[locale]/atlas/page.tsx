import type { Metadata } from "next";
import { pageTitle } from "@/lib/i18n/pageTitle";
import { RoomLink } from "@/components/ui/RoomLink";
import { LOCALES, getStrings, normalizeLocale } from "@/lib/i18n/strings";
import { loadAllRooms, loadAllTraditions, type TRoom } from "@/lib/content/loader";
import { roomIsDraft } from "@/lib/content/draft";
import { pickText } from "@/lib/content/pick";
import { DraftNotice } from "@/components/ui/DraftNotice";
import { IndiaOriginMap } from "@/components/sections/IndiaOriginMap";
import { roomAlternates, roomSocial } from "@/lib/seo/site";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  return {
    title: pageTitle(strings.atlasTitle, strings),
    alternates: roomAlternates(locale, "/atlas"),
    ...roomSocial(locale, "/atlas", strings.navAtlas),
  };
}

export default async function AtlasPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  const traditions = loadAllTraditions();
  const rooms = new Map(loadAllRooms().map((r) => [r.id, r]));
  // The comparison uses each room's first paragraph under "origins" (the Telugu fallback applies, spec 2.1).
  const overviewOf = (room: TRoom | undefined) => {
    const first = room?.sections.find((s) => s.id === "origins")?.paragraphs[0];
    return first ? pickText(first.text, locale) : null;
  };
  const anyDraft = traditions.some((t) => roomIsDraft(rooms.get(t.id)));

  return (
    <section className="surface-paper px-4 pb-16 pt-28 sm:px-6 lg:pb-20 lg:pt-32">
      <div className="mx-auto flex max-w-7xl flex-col gap-12">
        <header className="border-b border-[var(--color-line-paper)] pb-6">
          <p className="mono-label text-[var(--color-vermilion)]" lang={locale}>
            {strings.actTwoEyebrow}
          </p>
          <h1 className="hero-title display-serif mt-2 text-4xl sm:text-6xl text-[var(--color-ink)]" lang={locale}>
            {strings.atlasTitle}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-[var(--color-body)]" lang={locale}>
            {strings.atlasSubtitle}
          </p>
        </header>

        {anyDraft ? <DraftNotice locale={locale} /> : null}

        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          <div className="flex justify-center rounded border border-[var(--color-line-paper)] bg-[var(--color-paper-soft)] p-6 lg:col-span-5">
            <div className="max-h-[520px] w-full max-w-[360px]">
              <IndiaOriginMap locale={locale} activeTraditionId="kuchipudi" tone="paper" />
            </div>
          </div>

          <ul className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {traditions.map((tr) => {
              const overview = overviewOf(rooms.get(tr.id));
              return (
                <li
                  key={tr.id}
                  className="flex flex-col justify-between gap-3 rounded border border-[var(--color-line-paper)] bg-[var(--color-paper-soft)] p-5"
                >
                  <div>
                    <p className="mono-label text-xs text-[var(--color-vermilion)]" lang={locale}>
                      {tr.region[locale]}
                    </p>
                    <h2 className="display-serif mt-1 text-2xl text-[var(--color-ink)]" lang={locale} data-vt={tr.id}>
                      {tr.name[locale]}
                    </h2>
                    {overview ? (
                      <p className="mt-2 text-sm text-[var(--color-body)]" lang={overview.lang}>
                        {overview.text}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2 border-t border-[var(--color-line-paper)] pt-3">
                    <RoomLink
                      href={`/${locale}/traditions/${tr.id}/`}
                      className="hairline-btn-paper text-xs"
                      lang={locale}
                    >
                      {strings.openTradition}
                    </RoomLink>
                    <RoomLink
                      href={`/${locale}/theatre/#perf-${tr.id}`}
                      className="hairline-btn-paper text-xs text-[var(--color-vermilion)]"
                      lang={locale}
                    >
                      {strings.navStudy}
                    </RoomLink>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <section className="flex flex-col gap-4 border-t border-[var(--color-line-paper)] pt-10">
          <h2 className="mono-label text-[var(--color-indigo)]" lang={locale}>
            {strings.atlasCompareHeading}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--color-ink)] text-xs text-[var(--color-indigo)]">
                  <th className="py-3 pr-4 mono-label" lang={locale}>{strings.atlasTraditionCol}</th>
                  <th className="py-3 pr-4 mono-label" lang={locale}>{strings.atlasRegionCol}</th>
                  <th className="py-3 pr-4 mono-label" lang={locale}>{strings.dossierOverview}</th>
                  <th className="py-3 mono-label" lang={locale}>{strings.atlasActionsCol}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-line-paper)]">
                {traditions.map((tr) => {
                  const overview = overviewOf(rooms.get(tr.id));
                  return (
                    <tr key={tr.id}>
                      <td className="py-4 pr-4 font-serif text-lg text-[var(--color-ink)]" lang={locale}>
                        {tr.name[locale]}
                      </td>
                      <td className="py-4 pr-4 text-[var(--color-body)]" lang={locale}>
                        {tr.region[locale]}
                      </td>
                      <td className="py-4 pr-4 text-[var(--color-body)]" lang={overview?.lang ?? locale}>
                        {overview?.text ?? ""}
                      </td>
                      <td className="py-4">
                        <RoomLink
                          href={`/${locale}/theatre/#perf-${tr.id}`}
                          className="hairline-btn-paper text-xs"
                          lang={locale}
                        >
                          {strings.navStudy}
                        </RoomLink>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </section>
  );
}
