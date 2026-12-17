import { normalizeLocale } from "@/lib/i18n/strings";
import { loadMakingOf } from "@/lib/content/loader";
import { createRoomMetadata } from "@/lib/seo/site";
import { DesignSpecimen } from "@/components/making-of/DesignSpecimen";

// Spec v11 9.5: the making-of page: the idea, the research, the design, who made it, and which images and sounds are
// machine-made. The text comes from content/pages/making-of.json.

export const generateMetadata = createRoomMetadata({
  route: "/making-of",
  title: (s) => s.makingOfTitle,
  socialAlt: (s) => s.makingOfTitle,
});

export default async function MakingOfPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = normalizeLocale(raw);
  const page = loadMakingOf();

  return (
    <section className="bg-canvas px-4 pb-16 pt-28 text-fg sm:px-6 lg:pb-20 lg:pt-32">
      <div className="mx-auto flex max-w-3xl flex-col gap-14">
        <header className="flex flex-col gap-5 border-b border-line pb-8">
          <h1 className="hero-title display-serif text-4xl sm:text-6xl text-fg" lang={locale}>
            {page.title[locale]}
          </h1>
          <p className="text-lg text-fg-muted" lang={locale}>
            {page.intro[locale]}
          </p>
        </header>

        {page.sections.map((section) => (
          <section key={section.id} aria-labelledby={`making-of-${section.id}`} className="flex flex-col gap-5">
            <h2 id={`making-of-${section.id}`} className="mono-label text-accent" lang={locale}>
              {section.heading[locale]}
            </h2>
            {section.paragraphs.map((p, idx) => (
              <p key={idx} className="text-base leading-loose text-fg" lang={locale}>
                {p[locale]}
              </p>
            ))}
          </section>
        ))}

        <DesignSpecimen locale={locale} specimen={page.specimen} />
      </div>
    </section>
  );
}
