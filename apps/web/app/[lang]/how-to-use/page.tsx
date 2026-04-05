import { notFound } from "next/navigation";
import StaticPage from "../../../components/StaticPage";
import { getCopy, type Lang } from "../strings";
import { buildMetadata } from "../seo";
import { generateHowToSchema, generateBreadcrumbSchema, siteConfig } from "../../../lib/seo";

type PageProps = {
  params: Promise<{ lang: Lang }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { lang } = await params;
  if (lang !== "en" && lang !== "zh") return {};
  const copy = getCopy(lang);
  const page = copy.pages.howToUse;
  return buildMetadata({
    lang,
    title: page.title,
    description: page.description,
    keywords: copy.meta.keywords,
    path: "/how-to-use",
    ogLocale: copy.meta.ogLocale
  });
}

export default async function HowToUsePage({ params }: PageProps) {
  const { lang } = await params;
  if (lang !== "en" && lang !== "zh") {
    notFound();
  }
  const copy = getCopy(lang);
  const page = copy.pages.howToUse;
  const howToSchema = generateHowToSchema({
    name: page.title,
    description: page.description,
    steps: page.sections.map((s) => ({ name: s.heading, text: s.body }))
  });
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: lang === "zh" ? "首页" : "Home", url: `${siteConfig.url}/${lang}` },
    { name: page.title, url: `${siteConfig.url}/${lang}/how-to-use` }
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <StaticPage
        copy={copy}
        title={page.title}
        description={page.description}
        sections={page.sections}
        path="/how-to-use"
      />
    </>
  );
}
