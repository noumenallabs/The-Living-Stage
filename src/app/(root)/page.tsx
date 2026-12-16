import Link from "next/link";

// Static root fallback for `/` when served without edge redirects (e.g. `serve out`).
// Immediately redirects to `/en/` via meta refresh + inline script, with accessible fallback links.
export default function RootRedirectPage() {
  return (
    <main
      id="main-content"
      className="surface-stage flex min-h-svh flex-col items-center justify-center gap-6 px-6 py-24 text-center"
    >
      <script
        dangerouslySetInnerHTML={{
          __html: 'window.location.replace("/en/");',
        }}
      />
      <h1 className="display-serif text-3xl text-[var(--color-paper)] sm:text-5xl">
        The Living Stage
      </h1>
      <p className="text-sm text-[var(--color-paper)]/80">
        Redirecting to the English stage…
      </p>
      <nav aria-label="Choose language" className="flex flex-wrap justify-center gap-4">
        <Link href="/en/" className="stage-trigger" lang="en">
          Enter in English <span aria-hidden="true">→</span>
        </Link>
        <Link href="/te/" className="stage-trigger" lang="te">
          తెలుగులో ప్రవేశించండి <span aria-hidden="true">→</span>
        </Link>
      </nav>
    </main>
  );
}
