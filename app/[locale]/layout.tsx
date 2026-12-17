import type { Metadata } from "next";
import { Baloo_2 } from "next/font/google";
import Link from "next/link";
import { notFound } from "next/navigation";
import "../globals.css";
import { hasLocale, locales, getDict, type Locale } from "@/lib/i18n";
import { Chrome } from "@/components/Chrome";
import { Stage } from "@/components/Stage";
import { FooterYear } from "@/components/FooterYear";

// One chunky family for all four languages: it covers Devanagari too.
const title = Baloo_2({
  variable: "--font-title",
  subsets: ["latin", "latin-ext", "devanagari"],
  display: "swap",
});

const SITE_URL = "https://shivamgif.github.io";

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = await getDict(locale);

  const languages = Object.fromEntries(
    locales.map((l) => [l, `${SITE_URL}/${l}/`])
  );

  return {
    metadataBase: new URL(SITE_URL),
    title: dict.meta.title,
    description: dict.meta.description,
    alternates: {
      canonical: `${SITE_URL}/${locale}/`,
      languages: { ...languages, "x-default": `${SITE_URL}/en/` },
    },
    openGraph: {
      title: dict.meta.title,
      description: dict.meta.description,
      url: `${SITE_URL}/${locale}/`,
      siteName: "Shivam Singh Rajput",
      locale,
      type: "website",
      images: [{ url: `${SITE_URL}/myphoto.webp`, width: 800, height: 1345 }],
    },
    twitter: {
      card: "summary",
      title: dict.meta.title,
      description: dict.meta.description,
      images: [`${SITE_URL}/myphoto.webp`],
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(locale)) notFound();
  const dict = await getDict(locale);

  return (
    <html
      lang={locale}
      className={`${title.variable} h-full antialiased`}
    >
      <body className="relative flex min-h-full flex-col">
        <a
          href="#work"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[10000] focus:rounded-full focus:bg-accent focus:px-5 focus:py-2 focus:font-bold focus:text-white"
        >
          Skip to content
        </a>
        <Stage />
        <Chrome dict={dict} locale={locale as Locale} />
        <div className="relative z-10 flex min-h-screen flex-col">
          <main className="flex-1">{children}</main>
          <footer className="px-[9vw] pb-6 text-xs md:pb-28 text-dim">
            <div className="flex flex-wrap gap-x-6 gap-y-1 max-md:text-blush">
              <span>
                © <FooterYear /> Shivam Singh Rajput
              </span>
              <span>{dict.footer.built}</span>
              <Link href="/catalog/" className="underline underline-offset-4">{dict.footer.catalog}</Link>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
