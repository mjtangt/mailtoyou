import type { Metadata } from "next";
import type { Lang } from "./strings";

const SITE_URL = "https://m2u.io";
const OG_IMAGE = "https://m2u.io/og-image.svg";

export function buildMetadata(options: {
  lang: Lang;
  title: string;
  description: string;
  keywords?: string[];
  path?: string;
  ogLocale: string;
}): Metadata {
  const path = options.path ? (options.path.startsWith("/") ? options.path : `/${options.path}`) : "";
  const url = `${SITE_URL}/${options.lang}${path}`;

  return {
    title: options.title,
    description: options.description,
    keywords: options.keywords,
    metadataBase: new URL(SITE_URL),
    alternates: {
      canonical: url,
      languages: {
        en: `${SITE_URL}/en${path}`,
        zh: `${SITE_URL}/zh${path}`,
        "x-default": `${SITE_URL}/en${path}`
      }
    },
    openGraph: {
      title: options.title,
      description: options.description,
      url,
      siteName: "MailToYou",
      type: "website",
      locale: options.ogLocale === "zh" ? "zh_CN" : "en_US",
      images: [
        {
          url: OG_IMAGE,
          width: 1200,
          height: 630,
          alt: "MailToYou - Temporary Email Service"
        }
      ]
    },
    twitter: {
      card: "summary_large_image",
      title: options.title,
      description: options.description,
      images: [OG_IMAGE],
      creator: "@mailtoyou",
      site: "@mailtoyou"
    },
    robots: {
      index: true,
      follow: true,
      nocache: false,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}
