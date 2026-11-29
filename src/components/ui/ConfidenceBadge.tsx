import type { TClaim } from "@/lib/content/loader";

type Confidence = TClaim["confidence"];

const TONE: Record<Confidence, string> = {
  documented: "border-[var(--color-indigo)] text-[var(--color-indigo)]",
  "traditional-account": "border-dotted border-[var(--color-vermilion)] text-[var(--color-vermilion)]",
  disputed: "border-2 border-[var(--color-vermilion)] bg-[var(--color-vermilion)]/8 text-[var(--color-ink)]",
};

// Confidence tokens are content vocabulary. No te label exists yet (a Telugu reviewer must supply one),
// so the token is shown as-is and marked lang="en" rather than translated by hand.
export function ConfidenceBadge({ confidence }: { confidence: Confidence }) {
  return (
    <span
      lang="en"
      className={`mono-label inline-flex items-center border px-2 py-0.5 text-[0.66rem] ${TONE[confidence]}`}
    >
      {confidence}
    </span>
  );
}
