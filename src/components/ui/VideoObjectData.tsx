// Spec v11 9.3: VideoObject structured data for one embedded performance, from the source's own details. No client code.
// uploadDate is omitted: the embed data does not store it, and it is not guessed.
import type { Locale } from "@/lib/i18n/strings";
import type { TEmbed } from "@/lib/content/loader";
import { pickText } from "@/lib/content/pick";
import { embedPlayerUrl, parseYouTubeId, posterUrl } from "@/lib/embeds/youtube";

export function videoObjectJson(embed: TEmbed, locale: Locale): object | null {
  const videoId = parseYouTubeId(embed.url);
  if (!videoId) return null;
  const item = pickText(embed.item, locale).text;
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: item,
    description: `Performance of ${item} by ${embed.dancer}, published on the ${embed.channel} channel.`,
    thumbnailUrl: posterUrl(videoId),
    embedUrl: embedPlayerUrl(videoId),
    contentUrl: embed.url,
    publisher: { "@type": "Organization", name: embed.channel, url: embed.channelUrl },
  };
}

export function VideoObjectData({ embed, locale }: { embed: TEmbed; locale: Locale }) {
  const data = videoObjectJson(embed, locale);
  if (!data) return null;
  // "<" is escaped so no text in the data can end the script element early.
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
