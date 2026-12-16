"use client";

// Spec v11 2.4: a correction or removal form. Submitting builds a pre-filled GitHub issue and shows a real link to it.
// Without JavaScript the form still submits to GitHub's new-issue page, and the plain link below it does the same.
import { useState, type FormEvent } from "react";
import type { Locale, UiStrings } from "@/lib/i18n/strings";
import { CORRECTION_LABEL, correctionIssueUrl, ISSUE_NEW_URL } from "@/lib/corrections/issue";

export const CORRECTION_FORM_KEYS = [
  "correctionMissing",
  "correctionRoomOther",
  "correctionRoomLabel",
  "correctionAddressLabel",
  "correctionWhatLabel",
  "correctionSourceLabel",
  "correctionSubmit",
  "correctionIssueHelp",
  "correctionOpenIssue",
  "correctionNoJs",
] as const;

export type CorrectionFormStrings = Pick<UiStrings, (typeof CORRECTION_FORM_KEYS)[number]>;

export interface CorrectionRoom {
  /** The room's route key, or "other". */
  value: string;
  label: string;
  /** The room's absolute address in the visitor's language. */
  url: string;
}

const OTHER = "other";

export function CorrectionForm({ locale, strings, rooms }: { locale: Locale; strings: CorrectionFormStrings; rooms: CorrectionRoom[] }) {
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = String(form.get("room") ?? "");
    const address = String(form.get("address") ?? "").trim();
    const what = String(form.get("what") ?? "").trim();
    const source = String(form.get("source") ?? "").trim();
    const picked = rooms.find((r) => r.value === value);
    const isOther = value === OTHER;
    if (!what || (isOther && !address) || (!isOther && !picked)) {
      setLink(null);
      setError(strings.correctionMissing);
      return;
    }
    setError(null);
    setLink(
      correctionIssueUrl(
        isOther
          ? { room: strings.correctionRoomOther, pageUrl: address, what, source }
          : { room: picked!.label, pageUrl: picked!.url, what, source },
      ),
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <form
        onSubmit={onSubmit}
        action={ISSUE_NEW_URL}
        method="get"
        className="flex flex-col gap-5"
        lang={locale}
      >
        <input type="hidden" name="labels" value={CORRECTION_LABEL} />

        <label className="flex flex-col gap-2 text-sm text-[var(--color-body)]">
          <span className="mono-label text-xs text-[var(--color-indigo)]">{strings.correctionRoomLabel}</span>
          <select name="room" required defaultValue={rooms[0]?.value} className="paper-field">
            {rooms.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
            <option value={OTHER}>{strings.correctionRoomOther}</option>
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm text-[var(--color-body)]">
          <span className="mono-label text-xs text-[var(--color-indigo)]">{strings.correctionAddressLabel}</span>
          <input type="url" name="address" inputMode="url" className="paper-field" />
        </label>

        <label className="flex flex-col gap-2 text-sm text-[var(--color-body)]">
          <span className="mono-label text-xs text-[var(--color-indigo)]">{strings.correctionWhatLabel}</span>
          <textarea name="what" required rows={5} className="paper-field" />
        </label>

        <label className="flex flex-col gap-2 text-sm text-[var(--color-body)]">
          <span className="mono-label text-xs text-[var(--color-indigo)]">{strings.correctionSourceLabel}</span>
          <input type="text" name="source" className="paper-field" />
        </label>

        <div>
          <button type="submit" className="hairline-btn-paper px-5 text-sm font-medium">
            {strings.correctionSubmit}
          </button>
        </div>
      </form>

      {error ? (
        <p role="alert" className="text-sm text-[var(--color-vermilion)]">
          {error}
        </p>
      ) : null}

      {link ? (
        <div role="status" className="flex flex-col gap-3 border-l-2 border-[var(--color-gold)] pl-4 text-sm text-[var(--color-body)]">
          <p>{strings.correctionIssueHelp}</p>
          <a href={link} target="_blank" rel="noopener" className="stage-trigger-paper w-fit">
            {strings.correctionOpenIssue} <span aria-hidden="true">↗</span>
          </a>
        </div>
      ) : null}

      <p className="text-sm text-[var(--color-body)]">
        <a href={`${ISSUE_NEW_URL}?labels=${CORRECTION_LABEL}`} target="_blank" rel="noopener" className="stage-trigger-paper inline-flex min-h-[44px] items-center">
          {strings.correctionNoJs}
        </a>
      </p>
    </div>
  );
}
