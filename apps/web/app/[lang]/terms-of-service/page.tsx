import { notFound } from "next/navigation";
import StaticPage from "../../../components/StaticPage";
import { getCopy, type Lang } from "../strings";
import { buildMetadata } from "../seo";
import { generateBreadcrumbSchema, siteConfig } from "../../../lib/seo";

type PageProps = {
  params: Promise<{ lang: Lang }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { lang } = await params;
  if (lang !== "en" && lang !== "zh") return {};
  const copy = getCopy(lang);
  const page = copy.pages.terms;
  return buildMetadata({
    lang,
    title: page.title,
    description: page.description,
    keywords: copy.meta.keywords,
    path: "/terms-of-service",
    ogLocale: copy.meta.ogLocale
  });
}

export default async function TermsPage({ params }: PageProps) {
  const { lang } = await params;
  if (lang !== "en" && lang !== "zh") {
    notFound();
  }
  const copy = getCopy(lang);
  const page = copy.pages.terms;
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: lang === "zh" ? "首页" : "Home", url: `${siteConfig.url}/${lang}` },
    { name: page.title, url: `${siteConfig.url}/${lang}/terms-of-service` }
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <StaticPage
        copy={copy}
        title={page.title}
        description={page.description}
        sections={page.sections}
        path="/terms-of-service"
      />
    </>
  );
}
