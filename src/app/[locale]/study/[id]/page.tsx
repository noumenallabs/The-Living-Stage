import { notFound } from "next/navigation";
import { getStrings, normalizeLocale } from "@/lib/i18n/strings";
import {
  collectSourcesForClaimIds,
  getMediaById,
  isStudyRevoked,
  loadAllStudies,
  loadStudyById,
  resolveClaim,
} from "@/lib/content/loader";
import { StudyPlayer } from "@/components/islands/StudyPlayer";
import type { ResolvedContextClaim } from "@/components/islands/AnnotationRail";

export function generateStaticParams() {
  return loadAllStudies().map((s) => ({ id: s.id }));
}

export default async function StudyPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale: raw, id } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  const study = loadStudyById(id);
  if (!study) notFound();

  const revoked = isStudyRevoked(study);
  const media = revoked ? null : (getMediaById(study.mediaId) ?? null);

  const claimIds: string[] = [];
  for (const ann of study.annotations) {
    if (ann.layer === "context") claimIds.push(...ann.claims);
    if (ann.layer === "mudra") claimIds.push(ann.meaningClaimId);
  }

  const contextClaims: Record<string, ResolvedContextClaim> = {};
  for (const cid of claimIds) {
    const claim = resolveClaim(cid);
    if (claim) {
      contextClaims[cid] = { id: cid, en: claim.text.en, te: claim.text.te };
    }
  }
  const sources = collectSourcesForClaimIds(claimIds);

  return (
    <section className="surface-stage px-4 pb-16 pt-24 sm:px-6 lg:pb-20 lg:pt-28">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 border-b border-[var(--color-line-stage)] pb-6">
          <p className="mono-label text-[var(--color-gold)]">
            {study.tradition} · {study.item.raga ?? ""}
          </p>
          <h1 className="hero-title display-serif mt-2 text-3xl sm:text-5xl text-[var(--color-paper)]" lang={locale}>
            {study.item.name[locale]}
          </h1>
          {study.item.composer ? (
            <p className="mt-2 text-sm text-[var(--color-paper)]/80">{study.item.composer}</p>
          ) : null}
        </header>

        <StudyPlayer
          locale={locale}
          strings={strings}
          study={study}
          media={media}
          revoked={revoked}
          contextClaims={contextClaims}
          sources={sources}
        />
      </div>
    </section>
  );
}
