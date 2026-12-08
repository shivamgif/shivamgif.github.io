import { notFound } from "next/navigation";
import { getDict, hasLocale, locales } from "@/lib/i18n";
import { projects } from "@/content/projects";
import { Hero } from "@/components/Hero";
import { About } from "@/components/About";
import { SectionHeading } from "@/components/SectionHeading";
import { WorkGallery } from "@/components/WorkGallery";
import { CVTimeline } from "@/components/CVTimeline";
import { Contact } from "@/components/Contact";
import { Marquee } from "@/components/Marquee";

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
      <About heading={dict.about.heading} body={dict.about.body} />

      <section id="cv" data-pose="cv" className="px-6 pt-[12vh]">
        <SectionHeading num="01 /" label={dict.cv.heading} className="ml-auto sm:mr-[6vw]" />
        <CVTimeline locale={locale} />
      </section>

      <WorkGallery projects={chronologicalProjects} locale={locale} dict={dict} />

      <div className="relative -rotate-2 py-10">
        <Marquee text="DESIGN IS DEAD • I WILL SURVIVE • NO RULES • " speed={15} />
      </div>

      <section id="contact" data-pose="contact" className="flex min-h-[90vh] flex-col items-center justify-center px-6 pb-[30vh]">
        <SectionHeading num="03 /" label={dict.contact.heading} />
        <Contact dict={dict} />
      </section>
    </>
  );
}
