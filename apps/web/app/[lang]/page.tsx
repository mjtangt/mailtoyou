import MailboxPage from "../../components/MailboxPage";
import { getCopy, type Lang } from "./strings";
import { notFound } from "next/navigation";
import { buildMetadata } from "./seo";

type PageProps = {
  params: Promise<{ lang: Lang }>;
};

export function generateStaticParams() {
  return [{ lang: "en" }, { lang: "zh" }];
}

export async function generateMetadata({ params }: PageProps) {
  const { lang } = await params;

  if (lang !== "en" && lang !== "zh") {
    return {};
  }

  const copy = getCopy(lang);

  return {
    ...buildMetadata({
      lang,
      title: copy.meta.title,
      description: copy.meta.description,
      keywords: copy.meta.keywords,
      ogLocale: copy.meta.ogLocale
    })
  };
}

export default async function Page({ params }: PageProps) {
  const { lang } = await params;
  if (lang !== "en" && lang !== "zh") {
    notFound();
  }
  const copy = getCopy(lang);
  const baseUrl = `https://m2u.io/${lang}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: copy.brand,
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Web",
      url: baseUrl,
      inLanguage: lang === "zh" ? "zh-CN" : "en",
      description: copy.meta.description,
      browserRequirements: "Requires JavaScript. Requires HTML5.",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD"
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: copy.brand,
      url: "https://m2u.io",
      inLanguage: lang === "zh" ? "zh-CN" : "en",
      description: copy.meta.description
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "MailToYou",
      url: "https://m2u.io",
      logo: "https://m2u.io/og-image.svg",
      description: copy.meta.description,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        availableLanguage: ["English", "Chinese"]
      }
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: lang === "zh" ? "首页" : "Home",
          item: baseUrl
        }
      ]
    }
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd)
        }}
      />
      <MailboxPage copy={copy} />
    </>
  );
}
