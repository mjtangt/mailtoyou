import type { MetadataRoute } from "next";
import { getAllPosts } from "../lib/blog";
import type { Lang } from "./[lang]/strings";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = "https://m2u.io";
  const languages: Lang[] = ["en", "zh"];
  const paths = ["", "/about-us", "/how-to-use", "/faq", "/privacy-policy", "/terms-of-service", "/blog"];

  const now = new Date();

  const blogEntries: MetadataRoute.Sitemap = (await Promise.all(
    languages.map(async (lang) => {
      const posts = await getAllPosts(lang);
      return posts.map((post): MetadataRoute.Sitemap[number] => ({
        url: `${baseUrl}/${lang}/blog/${post.slug}`,
        lastModified: new Date(post.date),
        changeFrequency: "monthly",
        priority: 0.7,
        alternates: {
          languages: {
            en: `${baseUrl}/en/blog/${post.slug}`,
            zh: `${baseUrl}/zh/blog/${post.slug}`,
          }
        }
      }));
    })
  )).flat();

  const coreEntries: MetadataRoute.Sitemap = languages.flatMap((lang) =>
    paths.map((path) => {
      const changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] =
        path === "" ? "daily" : "weekly";

      return {
        url: `${baseUrl}/${lang}${path}`,
        lastModified: now,
        changeFrequency,
        priority: path === "" ? 1.0 : path === "/faq" || path === "/how-to-use" ? 0.9 : 0.7,
        alternates: {
          languages: {
            en: `${baseUrl}/en${path}`,
            zh: `${baseUrl}/zh${path}`,
          }
        }
      };
    })
  );

  // Add root URL entry
  const rootEntry: MetadataRoute.Sitemap[number] = {
    url: baseUrl,
    lastModified: now,
    changeFrequency: "daily",
    priority: 1.0,
    alternates: {
      languages: {
        en: `${baseUrl}/en`,
        zh: `${baseUrl}/zh`,
        "x-default": `${baseUrl}/en`,
      }
    }
  };

  return [rootEntry, ...coreEntries, ...blogEntries];
}
