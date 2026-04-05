import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/", "/link-warning/"]
      },
      {
        userAgent: "GPTBot",
        disallow: "/"
      }
    ],
    sitemap: "https://m2u.io/sitemap.xml"
  };
}
