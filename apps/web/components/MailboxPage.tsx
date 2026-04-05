import Link from "next/link";
import type { Copy } from "../app/[lang]/strings";
import ErrorBoundary from "./ErrorBoundary";
import MailboxClient from "./MailboxClient";

export default function MailboxPageWithErrorBoundary({ copy }: { copy: Copy }) {
  return (
    <div className="app-container">
      {/* 顶部导航 */}
      <header className="header">
        <div className="header-content">
          <Link href={`/${copy.lang}`} className="badge-link">
            <div className="badge">{copy.brand}</div>
          </Link>
          <nav className="lang-switch" aria-label="Language">
            <Link href="/en" className={copy.lang === "en" ? "active" : ""}>
              EN
            </Link>
            <Link href="/zh" className={copy.lang === "zh" ? "active" : ""}>
              中文
            </Link>
          </nav>
        </div>
      </header>

      {/* 主内容区 */}
      <main className="main-content">
        <div className="content-wrapper">
          {/* Hero 区域 */}
          <section className="hero-section">
            <h1 className="hero-title">
              <span className="hero-title-main">{copy.heroTitle}</span>
              <span className="hero-title-accent">{copy.heroAccent}</span>
            </h1>
            <p className="hero-subtitle">{copy.heroLead}</p>
          </section>

          <ErrorBoundary>
            <MailboxClient copy={copy} />
          </ErrorBoundary>

          {/* 信任与关键数据 */}
          <section className="trust-section lazy-section">
            <h2>{copy.trust.title}</h2>
            <div className="trust-grid">
              {copy.trust.items.map((item, index) => (
                <div key={index} className="trust-item">
                  <div className="trust-value">{item.value}</div>
                  <div className="trust-label">{item.label}</div>
                </div>
              ))}
            </div>
          </section>

          {/* 使用步骤 */}
          <section className="steps-section lazy-section">
            <h2>{copy.steps.title}</h2>
            <div className="steps-grid">
              {copy.steps.items.map((item, index) => (
                <div key={index} className="step-item">
                  <div className="step-index">{index + 1}</div>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 功能特点 */}
          <section className="features-section lazy-section">
            <h2>{copy.features.title}</h2>
            <div className="features-grid">
              {copy.features.items.map((item, index) => (
                <div key={index} className="feature-item">
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* SEO 文案块 */}
          <section className="seo-section lazy-section">
            <div className="seo-card">
              <h2>{copy.seo.title}</h2>
              <p>{copy.seo.body}</p>
              <nav className="seo-links">
                <Link href={`/${copy.lang}/how-to-use`}>{copy.nav.howToUse}</Link>
                <Link href={`/${copy.lang}/blog`}>{copy.nav.blog}</Link>
                <Link href={`/${copy.lang}/faq`}>{copy.nav.faq}</Link>
              </nav>
            </div>
          </section>

          {/* FAQ */}
          <section className="faq-section lazy-section">
            <h2>{copy.faqTitle}</h2>
            <div className="faq-list">
              {copy.faq.slice(0, 6).map((item, index) => (
                <details key={index} className="faq-item">
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
            <Link href={`/${copy.lang}/faq`} className="faq-view-all">
              {copy.lang === "zh" ? "查看所有常见问题 →" : "View all FAQ →"}
            </Link>
          </section>
        </div>
      </main>

      {/* 底部 */}
      <footer className="footer">
        <div className="footer-content">
          <nav className="footer-nav">
            <Link href={`/${copy.lang}/about-us`}>{copy.nav.about}</Link>
            <Link href={`/${copy.lang}/how-to-use`}>{copy.nav.howToUse}</Link>
            <Link href={`/${copy.lang}/faq`}>{copy.nav.faq}</Link>
            <Link href={`/${copy.lang}/blog`}>{copy.nav.blog}</Link>
            <Link href={`/${copy.lang}/privacy-policy`}>{copy.nav.privacy}</Link>
            <Link href={`/${copy.lang}/terms-of-service`}>{copy.nav.terms}</Link>
          </nav>
          <p className="footer-text">© 2026 {copy.brand}</p>
        </div>
      </footer>
    </div>
  );
}
