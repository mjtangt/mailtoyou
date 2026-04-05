import Link from "next/link";
import { notFound } from "next/navigation";
import { buildMetadata } from "../seo";
import { getCopy, type Lang } from "../strings";
import { getAllPosts } from "../../../lib/blog";

type PageProps = {
  params: Promise<{ lang: Lang }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { lang } = await params;
  if (lang !== "en" && lang !== "zh") return {};
  const copy = getCopy(lang);
  const page = copy.pages.blog;
  return buildMetadata({
    lang,
    title: page.title,
    description: page.description,
    keywords: copy.meta.keywords,
    path: "/blog",
    ogLocale: copy.meta.ogLocale
  });
}

export default async function BlogPage({ params }: PageProps) {
  const { lang } = await params;
  if (lang !== "en" && lang !== "zh") {
    notFound();
  }

  const copy = getCopy(lang);
  const posts = await getAllPosts(lang);
  const page = copy.pages.blog;
  const enPath = "/en/blog";
  const zhPath = "/zh/blog";
  const baseUrl = `https://m2u.io/${lang}/blog`;
  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: page.title,
    description: page.description,
    url: baseUrl,
    inLanguage: lang === "zh" ? "zh-CN" : "en",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: posts.map((post, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `https://m2u.io/${lang}/blog/${post.slug}`,
        name: post.title
      }))
    }
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: lang === "zh" ? "首页" : "Home",
        item: `https://m2u.io/${lang}`
      },
      {
        "@type": "ListItem",
        position: 2,
        name: lang === "zh" ? "博客" : "Blog",
        item: baseUrl
      }
    ]
  };

  return (
    <main className="page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      <header className="topbar">
        <Link href={`/${copy.lang}`} className="badge-link">
          <div className="badge">{copy.brand}</div>
        </Link>
        <nav className="lang-toggle" aria-label="Language">
          <Link href={enPath} className={copy.lang === "en" ? "active" : ""}>
            EN
          </Link>
          <Link href={zhPath} className={copy.lang === "zh" ? "active" : ""}>
            中文
          </Link>
        </nav>
      </header>

      <section className="content-card blog-hero">
        <h1 className="content-title">{page.title}</h1>
        <p className="content-lead">{page.description}</p>

        <div className="blog-grid">
          {posts.length === 0 ? (
            <div className="blog-empty">{copy.lang === "zh" ? "暂无文章" : "No posts yet."}</div>
          ) : (
            posts.map((post) => (
              <article key={post.slug} className="blog-card">
                <Link href={`/${lang}/blog/${post.slug}`} className="blog-card-link">
                  <h2>{post.title}</h2>
                  <p>{post.description}</p>
                </Link>
                <div className="blog-meta">
                  <time dateTime={post.date}>{post.date}</time>
                  <span className="reading-time">
                    {lang === "zh" ? `${post.readingTime} 分钟阅读` : `${post.readingTime} min read`}
                  </span>
                  {post.tags.length > 0 && (
                    <div className="tag-list">
                      {post.tags.map((tag) => (
                        <span key={tag} className="tag">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </section>

      <footer className="site-footer">
        <Link href={`/${copy.lang}/about-us`}>{copy.nav.about}</Link>
        <Link href={`/${copy.lang}/how-to-use`}>{copy.nav.howToUse}</Link>
        <Link href={`/${copy.lang}/faq`}>{copy.nav.faq}</Link>
        <Link href={`/${copy.lang}/blog`}>{copy.nav.blog}</Link>
        <Link href={`/${copy.lang}/privacy-policy`}>{copy.nav.privacy}</Link>
        <Link href={`/${copy.lang}/terms-of-service`}>{copy.nav.terms}</Link>
      </footer>
    </main>
  );
}
