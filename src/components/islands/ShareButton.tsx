"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Share2 } from "@/components/ui/icons";
import type { Locale } from "@/lib/i18n/strings";
import { buildUpdatedUrl } from "@/lib/url/studyState";

interface ShareButtonProps {
  locale: Locale;
  shareLabel: string;
  shareCopied: string;
  shareFailed: string;
  title?: string;
  tone?: "stage" | "paper";
  /** Query parameters to ensure in the shared URL. */
  params?: Record<string, string | null | undefined>;
  /** Performance ID on multi-performance pages (/theatre/) so another entry's params are not copied. */
  perfId?: string;
  /** Optional fragment identifier (without '#') to include when sharing a specific section. */
  hash?: string;
  /** Optional custom button class override (defaults to hairline-btn / hairline-btn-paper). */
  className?: string;
}

type ShareStatus = "idle" | "copied" | "failed";

export function ShareButton({
  locale,
  shareLabel,
  shareCopied,
  shareFailed,
  title,
  tone = "stage",
  params,
  perfId,
  hash,
  className,
}: ShareButtonProps) {
  const [status, setStatus] = useState<ShareStatus>("idle");
  const timerRef = useRef<number>(0);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const flashStatus = (next: ShareStatus) => {
    window.clearTimeout(timerRef.current);
    setStatus(next);
    timerRef.current = window.setTimeout(() => setStatus("idle"), 2500);
  };

  const resolveShareUrl = (): string => {
    let href = window.location.href;
    if (perfId) {
      const current = new URL(href);
      if (current.searchParams.get("perf") !== perfId) {
        current.searchParams.delete("perf");
        current.searchParams.delete("t");
      }
      if (hash) {
        current.hash = hash;
      }
      href = current.toString();
    } else if (hash) {
      const current = new URL(href);
      current.hash = hash;
      href = current.toString();
    }
    return params ? buildUpdatedUrl(href, params) : href;
  };

  const handleShare = async () => {
    const url = resolveShareUrl();
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: title ?? document.title, url });
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;
        // Fall through to clipboard copy if Web Share is unavailable or rejected.
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      flashStatus("copied");
    } catch {
      flashStatus("failed");
    }
  };

  const btnClass = className ?? (tone === "paper" ? "hairline-btn-paper text-sm" : "hairline-btn text-sm");
  const visibleLabel = status === "copied" ? shareCopied : status === "failed" ? shareFailed : shareLabel;

  return (
    <span className="inline-flex items-center">
      <button type="button" onClick={() => void handleShare()} className={btnClass} lang={locale} data-share-button="">
        {status === "copied" ? (
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span>{visibleLabel}</span>
      </button>
      <span className="sr-only" role="status" aria-live="polite" lang={locale}>
        {status === "copied" ? shareCopied : status === "failed" ? shareFailed : ""}
      </span>
    </span>
  );
}
