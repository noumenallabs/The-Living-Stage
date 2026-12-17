// Spec v11 9.3: one designed share image per room. Drawn with next/og at build time (static export), from the room
// name in the display font on the stage colour, with a thin gold rule. No figures, no AI dancers.
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { CSSProperties } from "react";
import { SHARE_IMAGE_SIZE, SHARE_TOKENS } from "./tokens";
import { getStrings, normalizeLocale, type Locale, type UiStrings } from "@/lib/i18n/strings";

export const SHARE_IMAGE_TYPE = "image/png";

const FONT_DIR = path.join(process.cwd(), "scripts", "share-images", "fonts");

export interface ShareCardText {
  locale: Locale;
  /** The room's name, in the locale's language. */
  title: string;
  /** A short line under the rule, in the locale's language. */
  subtitle: string;
  /** The site name, shown small at the top. */
  eyebrow: string;
}

async function loadFont(file: string): Promise<ArrayBuffer> {
  const buf = await readFile(path.join(FONT_DIR, file));
  return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength) as ArrayBuffer;
}

export async function renderShareCard({ locale, title, subtitle, eyebrow }: ShareCardText): Promise<ImageResponse> {
  const [serif, telugu] = await Promise.all([loadFont("cormorant-400.ttf"), loadFont("telugu-400.ttf")]);
  const isTelugu = locale === "te";
  const titleSize = title.length > 22 ? 84 : title.length > 14 ? 104 : 128;
  const frame: CSSProperties = {
    width: "100%",
    height: "100%",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    padding: "72px 88px",
    background: SHARE_TOKENS.stageDeep,
    color: SHARE_TOKENS.paper,
  };
  return new ImageResponse(
    (
      <div style={frame} lang={locale}>
        <div
          style={{
            display: "flex",
            fontFamily: isTelugu ? "Telugu" : "Serif",
            fontSize: 26,
            letterSpacing: 5,
            textTransform: "uppercase",
            color: SHARE_TOKENS.goldBright,
          }}
        >
          {eyebrow}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
          <div
            style={{
              display: "flex",
              fontFamily: isTelugu ? "Telugu" : "Serif",
              fontSize: titleSize,
              lineHeight: 1.12,
              color: SHARE_TOKENS.paper,
            }}
          >
            {title}
          </div>
          <div style={{ display: "flex", width: 168, height: 2, background: SHARE_TOKENS.gold }} />
          <div
            style={{
              display: "flex",
              fontFamily: isTelugu ? "Telugu" : "Serif",
              fontSize: 34,
              color: SHARE_TOKENS.paper,
            }}
          >
            {subtitle}
          </div>
        </div>
      </div>
    ),
    {
      ...SHARE_IMAGE_SIZE,
      fonts: [
        { name: "Serif", data: serif, weight: 400, style: "normal" },
        { name: "Telugu", data: telugu, weight: 400, style: "normal" },
      ],
    },
  );
}

export interface StaticShareCardOptions {
  titleKey: keyof UiStrings;
  eyebrowKey?: keyof UiStrings;
  subtitleKey?: keyof UiStrings;
}

/** Builds the Next.js GET handler for a static room's build-time share.png route. */
export function createStaticShareCardHandler({
  titleKey,
  eyebrowKey = "siteTitle",
  subtitleKey = "siteTagline",
}: StaticShareCardOptions) {
  return async function GET(_request: Request, { params }: { params: Promise<{ locale: string }> }) {
    const { locale: raw } = await params;
    const locale = normalizeLocale(raw);
    const strings = getStrings(locale);
    return renderShareCard({
      locale,
      eyebrow: strings[eyebrowKey],
      title: strings[titleKey],
      subtitle: strings[subtitleKey],
    });
  };
}
