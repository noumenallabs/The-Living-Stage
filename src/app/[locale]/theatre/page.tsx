import type { Metadata } from "next";
import { pageTitle } from "@/lib/i18n/pageTitle";
import { LOCALES, getStrings, normalizeLocale } from "@/lib/i18n/strings";
import {
  collectSourcesForClaimIds,
  getMediaById,
  isStudyRevoked,
  loadAllMudras,
  loadAllTalas,
  loadAllTraditions,
  loadStudyById,
  resolveClaim,
} from "@/lib/content/loader";
import { NAVARASA_CATALOG } from "@/lib/navarasa/catalog";
import { StudyPlayer, type StudyBundle } from "@/components/islands/StudyPlayer";
import type { LocalizedLabels, ResolvedContextClaim } from "@/components/islands/AnnotationRail";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

const TRADITION_ORDER = [
  "kuchipudi",
  "bharatanatyam",
  "kathak",
  "odissi",
  "kathakali",
  "mohiniyattam",
  "manipuri",
  "sattriya",
] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);
  return { title: pageTitle(strings.navStudy, strings) };
}

export default async function TheatrePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const strings = getStrings(locale);

  const traditions = new Map(loadAllTraditions().map((t) => [t.id, t]));
  const labels: LocalizedLabels = {
    mudras: Object.fromEntries(loadAllMudras().map((m) => [m.id, m.name])),
    talas: Object.fromEntries(
      loadAllTalas().map((t) => [t.id, { en: t.name.en, te: t.name.te, beats: t.beats }])
    ),
    rasas: Object.fromEntries(NAVARASA_CATALOG.map((r) => [r.id, r.name])),
  };

  const bundles: StudyBundle[] = [];
  for (const tid of TRADITION_ORDER) {
    const study = loadStudyById(tid);
    if (!study) continue;
    const revoked = isStudyRevoked(study);
    const media = revoked ? null : (getMediaById(study.mediaId) ?? null);
    const stagePlate = revoked
      ? null
      : (getMediaById(`plate-${tid}`) ?? getMediaById("stage-theatre") ?? null);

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

    const tr = traditions.get(tid);
    bundles.push({
      study,
      traditionName: tr?.name ?? { en: tid, te: tid },
      media,
      stagePlate,
      revoked,
      contextClaims,
      sources: collectSourcesForClaimIds(claimIds),
    });
  }

  const first = bundles[0]!;

  return (
    <section className="surface-stage px-4 pb-12 pt-24 sm:px-6 lg:pb-16 lg:pt-28">
      <div className="mx-auto max-w-7xl">
        <StudyPlayer
          locale={locale}
          strings={strings}
          study={first.study}
          media={first.media}
          stagePlate={first.stagePlate}
          revoked={first.revoked}
          contextClaims={first.contextClaims}
          sources={first.sources}
          bundles={bundles}
          labels={labels}
        />
      </div>
    </section>
  );
}
