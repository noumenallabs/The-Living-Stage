import { pickStrings, type Locale, type UiStrings } from "@/lib/i18n/strings";
import type { TEmbed } from "@/lib/content/loader";
import { parseYouTubeId } from "@/lib/embeds/youtube";
import { pickText } from "@/lib/content/pick";
import { EmbedFacade, type WatchForNote } from "@/components/islands/EmbedFacade";
import { EMBED_FACADE_KEYS } from "@/lib/i18n/islandKeys";
import { ShareButton } from "@/components/islands/ShareButton";

interface PerformanceEntryProps {
  locale: Locale;
  strings: UiStrings;
  embed: TEmbed;
  traditionName: string;
  /** First performance on the page: its poster loads eagerly. */
  priority?: boolean;
  /** True when multiple performances render on the same route (e.g. /theatre/). */
  multiPerformance?: boolean;
}

/** One performance in the theatre: heading, summary, the embed (or a credit card if it cannot play), credits. */
export function PerformanceEntry({
  locale,
  strings,
  embed,
  traditionName,
  priority = false,
  multiPerformance = false,
}: PerformanceEntryProps) {
  const item = pickText(embed.item, locale);
  const summary = embed.summary ? pickText(embed.summary, locale) : null;
  const videoId = parseYouTubeId(embed.url);
  const label = `${strings.embedPlay}: ${item.text} — ${embed.dancer}`;
  const watchFor: WatchForNote[] = embed.watchFor.map((w) => {
    const note = pickText(w.note, locale);
    return { atSec: w.atSec, note: note.text, lang: note.lang };
  });

  return (
    <article
      id={`perf-${embed.tradition}`}
      className="mt-5 flex flex-col gap-5 rounded-2xl border border-line bg-surface p-4 sm:p-6 lg:mt-0 lg:gap-6 lg:rounded-none lg:border-0 lg:border-t lg:bg-transparent lg:p-0 lg:py-10"
    >
      <h2 className="display-serif text-3xl text-fg sm:text-4xl" lang={locale}>
        {traditionName}
      </h2>
      {summary ? (
        <p className="text-base text-fg-muted" lang={summary.lang}>
          {summary.text}
        </p>
      ) : null}
      {videoId ? (
        <EmbedFacade
          locale={locale}
          strings={pickStrings(strings, EMBED_FACADE_KEYS)}
          videoId={videoId}
          label={label}
          watchFor={watchFor}
          priority={priority}
          urlPerfId={multiPerformance ? embed.tradition : undefined}
        />
      ) : null}
      <div className="flex flex-col gap-3 text-sm text-fg-muted">
        <p className="display-serif text-xl text-fg" lang={item.lang}>
          {item.text}
        </p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
          <dt className="mono-label text-accent" lang={locale}>
            {strings.embedPerformedBy}
          </dt>
          <dd className="text-fg">{embed.dancer}</dd>
          {embed.accompanists && embed.accompanists.length > 0 ? (
            <>
              <dt className="mono-label text-accent" lang={locale}>
                {strings.embedAccompanists}
              </dt>
              <dd className="text-fg">{embed.accompanists.join(", ")}</dd>
            </>
          ) : null}
          <dt className="mono-label text-accent" lang={locale}>
            {strings.embedChannel}
          </dt>
          <dd className="text-fg">
            <a
              href={embed.channelUrl}
              target="_blank"
              rel="noopener"
              className="inline-flex min-h-11 min-w-11 items-center underline underline-offset-4 hover:text-accent"
            >
              {embed.channel}
            </a>
          </dd>
        </dl>
        <div className="flex flex-wrap items-center gap-3">
          <a href={embed.url} target="_blank" rel="noopener" className="hairline-btn text-sm" lang={locale}>
            {strings.embedWatchOnYouTube}
          </a>
          <ShareButton
            locale={locale}
            shareLabel={strings.shareLabel}
            shareCopied={strings.shareCopied}
            shareFailed={strings.shareFailed}
            title={`${traditionName} — ${item.text}`}
            perfId={multiPerformance ? embed.tradition : undefined}
            hash={multiPerformance ? `perf-${embed.tradition}` : undefined}
          />
        </div>
      </div>
    </article>
  );
}
