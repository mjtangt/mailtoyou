import Link from "next/link";
import { notFound } from "next/navigation";
import { buildMetadata } from "../../seo";
import { getCopy, type Lang } from "../../strings";
import { getAllPosts, getPostBySlug } from "../../../../lib/blog";

type PageProps = {
  params: Promise<{ lang: Lang; slug: string }>;
};

export async function generateStaticParams() {
  const posts = await Promise.all([
    getAllPosts("en"),
    getAllPosts("zh")
  ]);

  return posts.flatMap((list, index) =>
    list.map((post) => ({
      lang: index === 0 ? "en" : "zh",
      slug: post.slug
    }))
  );
}

export async function generateMetadata({ params }: PageProps) {
  const { lang, slug } = await params;
  if (lang !== "en" && lang !== "zh") return {};
  const post = await getPostBySlug(lang, slug);
  if (!post) return {};
  const copy = getCopy(lang);

  return buildMetadata({
    lang,
    title: post.title,
    description: post.description,
    keywords: [...copy.meta.keywords, ...post.tags],
    path: `/blog/${post.slug}`,
    ogLocale: copy.meta.ogLocale
  });
}

export default async function BlogPostPage({ params }: PageProps) {
  const { lang, slug } = await params;
  if (lang !== "en" && lang !== "zh") {
    notFound();
  }

  const copy = getCopy(lang);
  const post = await getPostBySlug(lang, slug);
  const posts = await getAllPosts(lang);

  if (!post) {
    notFound();
  }

  const relatedPosts = posts
    .filter((candidate) => candidate.slug !== post.slug)
    .filter((candidate) => candidate.tags.some((tag) => post.tags.includes(tag)))
    .slice(0, 3);

  const baseUrl = `https://m2u.io/${lang}/blog/${post.slug}`;
  const wordCount = post.contentHtml.replace(/<[^>]*>/g, '').split(/\s+/).filter(Boolean).length;
  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    inLanguage: lang === "zh" ? "zh-CN" : "en",
    wordCount,
    timeRequired: `PT${post.readingTime}M`,
    image: "https://m2u.io/og-image.svg",
    author: {
      "@type": "Organization",
      name: "MailToYou",
      url: "https://m2u.io"
    },
    publisher: {
      "@type": "Organization",
      name: "MailToYou",
      logo: {
        "@type": "ImageObject",
        url: "https://m2u.io/og-image.svg"
      }
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": baseUrl
    },
    keywords: post.tags.join(", ")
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
        item: `https://m2u.io/${lang}/blog`
      },
      {
        "@type": "ListItem",
        position: 3,
        name: post.title,
        item: baseUrl
      }
    ]
  };

  return (
    <main className="page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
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
          <Link href={`/en/blog/${post.slug}`} className={copy.lang === "en" ? "active" : ""}>
            EN
          </Link>
          <Link href={`/zh/blog/${post.slug}`} className={copy.lang === "zh" ? "active" : ""}>
            中文
          </Link>
        </nav>
      </header>

      <article className="content-card blog-article">
        <h1 className="content-title">{post.title}</h1>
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
        <div className="blog-body" dangerouslySetInnerHTML={{ __html: post.contentHtml }} />
      </article>

      {relatedPosts.length > 0 ? (
        <section className="content-card blog-hero">
          <h2 className="content-title">{lang === "zh" ? "相关推荐" : "Related Guides"}</h2>
          <div className="blog-grid">
            {relatedPosts.map((related) => (
              <article key={related.slug} className="blog-card">
                <Link href={`/${lang}/blog/${related.slug}`} className="blog-card-link">
                  <h3>{related.title}</h3>
                  <p>{related.description}</p>
                </Link>
                <div className="blog-meta">
                  <time dateTime={related.date}>{related.date}</time>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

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
