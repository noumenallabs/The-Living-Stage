"use client";

import { useEffect, useState } from "react";

interface StatusAnnouncerProps {
  /** Radio group name to observe for selection changes. */
  radioName: string;
  /** Optional prefix announced before the selected label text. */
  prefix?: string;
}

/**
 * Lightweight progressive status announcer (role="status", aria-live="polite")
 * for pure-CSS radio switchers such as MudraConstellationSection and MudraStudio.
 */
export function StatusAnnouncer({ radioName, prefix }: StatusAnnouncerProps) {
  const [message, setMessage] = useState("");

  useEffect(() => {
    const onChange = (ev: Event) => {
      const target = ev.target;
      if (!(target instanceof HTMLInputElement)) return;
      if (target.type !== "radio" || target.name !== radioName) return;
      const label = target.closest("label") ?? document.querySelector<HTMLLabelElement>(`label[for="${target.id}"]`);
      const text = (label?.textContent ?? target.value).replace(/\s+/g, " ").trim();
      if (text) {
        setMessage(prefix ? `${prefix}: ${text}` : text);
      }
    };
    document.addEventListener("change", onChange);
    return () => document.removeEventListener("change", onChange);
  }, [radioName, prefix]);

  return (
    <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
      {message}
    </p>
  );
}
