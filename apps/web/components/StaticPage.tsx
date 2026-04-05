import Link from "next/link";
import type { Copy, PageSection } from "../app/[lang]/strings";

type StaticPageProps = {
  copy: Copy;
  title: string;
  description: string;
  sections: PageSection[];
  path: string;
};

export default function StaticPage({ copy, title, description, sections, path }: StaticPageProps) {
  const normalizePath = path.startsWith("/") ? path : `/${path}`;
  const enPath = `/en${normalizePath}`;
  const zhPath = `/zh${normalizePath}`;

  return (
    <main className="page">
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

      <article className="content-card">
        <h1 className="content-title">{title}</h1>
        <p className="content-lead">{description}</p>

        <div className="content-body">
          {sections.map((section) => (
            <section key={section.heading} className="content-section">
              <h2>{section.heading}</h2>
              <p>{section.body}</p>
              {section.bullets && (
                <ul>
                  {section.bullets.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </article>

      <footer className="site-footer">
        <nav>
          <Link href={`/${copy.lang}/about-us`}>{copy.nav.about}</Link>
          <Link href={`/${copy.lang}/how-to-use`}>{copy.nav.howToUse}</Link>
          <Link href={`/${copy.lang}/faq`}>{copy.nav.faq}</Link>
          <Link href={`/${copy.lang}/blog`}>{copy.nav.blog}</Link>
          <Link href={`/${copy.lang}/privacy-policy`}>{copy.nav.privacy}</Link>
          <Link href={`/${copy.lang}/terms-of-service`}>{copy.nav.terms}</Link>
        </nav>
      </footer>
    </main>
  );
}
