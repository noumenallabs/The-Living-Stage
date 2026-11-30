import type { Metadata } from "next";
import { pageTitle } from "@/lib/i18n/pageTitle";
import { notFound } from "next/navigation";
import { getStrings, normalizeLocale } from "@/lib/i18n/strings";
import {
  collectSourcesForClaimIds,
  getMediaById,
  isStudyRevoked,
  loadAllMudras,
  loadAllStudies,
  loadAllTalas,
  loadStudyById,
  resolveClaim,
} from "@/lib/content/loader";
import { NAVARASA_CATALOG } from "@/lib/navarasa/catalog";
import { StudyPlayer } from "@/components/islands/StudyPlayer";
import type { LocalizedLabels, ResolvedContextClaim } from "@/components/islands/AnnotationRail";

export function generateStaticParams() {
  return loadAllStudies().map((s) => ({ id: s.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { locale: raw, id } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  return { title: pageTitle(loadStudyById(id)?.item.name[locale], strings) };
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
  const stagePlate = revoked
    ? null
    : (getMediaById(`plate-${study.tradition}`) ?? getMediaById("stage-theatre") ?? null);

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

  const labels: LocalizedLabels = {
    mudras: Object.fromEntries(loadAllMudras().map((m) => [m.id, m.name])),
    talas: Object.fromEntries(
      loadAllTalas().map((t) => [t.id, { en: t.name.en, te: t.name.te, beats: t.beats }])
    ),
    rasas: Object.fromEntries(NAVARASA_CATALOG.map((r) => [r.id, r.name])),
  };

  return (
    <section className="surface-stage px-4 pb-16 pt-28 sm:px-6 lg:pb-20 lg:pt-32">
      <div className="mx-auto max-w-7xl">
        <StudyPlayer
          locale={locale}
          strings={strings}
          study={study}
          media={media}
          stagePlate={stagePlate}
          revoked={revoked}
          contextClaims={contextClaims}
          sources={sources}
          labels={labels}
        />
      </div>
    </section>
  );
}
