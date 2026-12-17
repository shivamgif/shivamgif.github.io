import { notFound } from "next/navigation";
import { getDict, hasLocale, locales } from "@/lib/i18n";
import { projects } from "@/content/projects";
import { Hero } from "@/components/Hero";
import { WorkGallery } from "@/components/WorkGallery";
import { CVTimeline } from "@/components/CVTimeline";
import { Contact } from "@/components/Contact";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

// Sections carry data-pose: the fixed avatar stage (components/Stage.tsx) eases between their poses on scroll.
export default async function LocaleHome({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = await getDict(locale);
  const chronologicalProjects = [...projects].sort((a, b) => b.year - a.year);

  return (
    <>
      <Hero dict={dict} />

      <section id="cv" className="timeline">
        <h2 className="section-heading">{dict.cv.heading}</h2>
        <CVTimeline locale={locale} />
      </section>

      <WorkGallery projects={chronologicalProjects} locale={locale} dict={dict} />

      <section id="contact" data-pose="contact" className="panel">
        <Contact dict={dict} />
      </section>
    </>
  );
}
