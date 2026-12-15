import type { Locale, UiStrings } from "@/lib/i18n/strings";
import type { TEmbed } from "@/lib/content/loader";
import { parseYouTubeId } from "@/lib/embeds/youtube";
import { EmbedFacade, type WatchForNote } from "@/components/islands/EmbedFacade";

interface PerformanceEntryProps {
  locale: Locale;
  strings: UiStrings;
  embed: TEmbed;
  traditionName: string;
}

type Bi = TEmbed["item"];

/** The text in the visitor's language, or English (tagged lang="en") when that is empty (spec 2.1). */
function pick(text: Bi, locale: Locale): { text: string; lang: string } {
  const own = text[locale].trim();
  return own ? { text: text[locale], lang: locale } : { text: text.en, lang: "en" };
}

/** One performance in the theatre: heading, summary, the embed (or a credit card if it cannot play), credits. */
export function PerformanceEntry({ locale, strings, embed, traditionName }: PerformanceEntryProps) {
  const item = pick(embed.item, locale);
  const summary = embed.summary ? pick(embed.summary, locale) : null;
  const videoId = parseYouTubeId(embed.url);
  const label = `${strings.embedPlay}: ${item.text} — ${embed.dancer}`;
  const watchFor: WatchForNote[] = embed.watchFor.map((w) => {
    const note = pick(w.note, locale);
    return { atSec: w.atSec, note: note.text, lang: note.lang };
  });

  return (
    <article id={`perf-${embed.tradition}`} className="flex flex-col gap-6 border-t border-[var(--color-line-stage)] py-10">
      <h2 className="display-serif text-3xl text-[var(--color-paper)] sm:text-4xl" lang={locale}>
        {traditionName}
      </h2>
      {summary ? (
        <p className="text-base text-[var(--color-paper)]/90" lang={summary.lang}>
          {summary.text}
        </p>
      ) : null}
      {videoId ? (
        <EmbedFacade locale={locale} strings={strings} videoId={videoId} label={label} watchFor={watchFor} />
      ) : null}
      <div className="flex flex-col gap-3 text-sm text-[var(--color-paper)]/90">
        <p className="display-serif text-xl text-[var(--color-paper)]" lang={item.lang}>
          {item.text}
        </p>
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
          <dt className="mono-label text-[var(--color-gold)]" lang={locale}>
            {strings.embedPerformedBy}
          </dt>
          <dd>{embed.dancer}</dd>
          {embed.accompanists && embed.accompanists.length > 0 ? (
            <>
              <dt className="mono-label text-[var(--color-gold)]" lang={locale}>
                {strings.embedAccompanists}
              </dt>
              <dd>{embed.accompanists.join(", ")}</dd>
            </>
          ) : null}
          <dt className="mono-label text-[var(--color-gold)]" lang={locale}>
            {strings.embedChannel}
          </dt>
          <dd>
            <a href={embed.channelUrl} target="_blank" rel="noopener" className="inline-flex min-h-11 min-w-11 items-center underline underline-offset-4">
              {embed.channel}
            </a>
          </dd>
        </dl>
        <p>
          <a href={embed.url} target="_blank" rel="noopener" className="hairline-btn text-sm" lang={locale}>
            {strings.embedWatchOnYouTube}
          </a>
        </p>
      </div>
    </article>
  );
}
