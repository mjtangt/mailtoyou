import { notFound } from "next/navigation";
import StaticPage from "../../../components/StaticPage";
import { getCopy, type Lang } from "../strings";
import { buildMetadata } from "../seo";
import { generateFaqSchema, generateBreadcrumbSchema, siteConfig } from "../../../lib/seo";

type PageProps = {
  params: Promise<{ lang: Lang }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { lang } = await params;
  if (lang !== "en" && lang !== "zh") return {};
  const copy = getCopy(lang);
  const page = copy.pages.faq;
  return buildMetadata({
    lang,
    title: page.title,
    description: page.description,
    keywords: copy.meta.keywords,
    path: "/faq",
    ogLocale: copy.meta.ogLocale
  });
}

export default async function FaqPage({ params }: PageProps) {
  const { lang } = await params;
  if (lang !== "en" && lang !== "zh") {
    notFound();
  }
  const copy = getCopy(lang);
  const page = copy.pages.faq;
  const sections = [
    {
      heading: page.title,
      body: page.intro
    },
    ...copy.faq.map((item) => ({
      heading: item.q,
      body: item.a
    }))
  ];

  const faqSchema = generateFaqSchema(copy.faq);
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: lang === "zh" ? "首页" : "Home", url: `${siteConfig.url}/${lang}` },
    { name: page.title, url: `${siteConfig.url}/${lang}/faq` }
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <StaticPage
        copy={copy}
        title={page.title}
        description={page.description}
        sections={sections}
        path="/faq"
      />
    </>
  );
}
