import type { Metadata } from "next";
import Link from "next/link";
import styles from "./page.module.css";

interface Props {
  searchParams: Promise<{ url?: string }>;
}

export const metadata: Metadata = {
  title: "外部链接警告 - External Link Warning",
  robots: "noindex, nofollow",
};

export default async function LinkWarningPage({ searchParams }: Props) {
  const params = await searchParams;
  const targetUrl = params.url || "";

  // Validate URL
  let isValidUrl = false;
  let displayUrl = targetUrl;
  let parsedUrl: URL | null = null;

  try {
    parsedUrl = new URL(targetUrl);
    isValidUrl = ["http:", "https:"].includes(parsedUrl.protocol);
    displayUrl = parsedUrl.hostname + parsedUrl.pathname;
  } catch {
    isValidUrl = false;
  }

  return (
    <main className={styles.linkWarningPage}>
      <div className={styles.warningCard}>
        <div className={styles.warningIcon}>⚠️</div>
        
        <h1>外部链接警告</h1>
        <p className={styles.subtitle}>External Link Warning</p>

        {isValidUrl ? (
          <>
            <div className={styles.urlDisplay}>
              <strong>目标地址 / Target URL:</strong>
              <div className={styles.urlBox}>{displayUrl}</div>
            </div>

            <div className={styles.warningText}>
              <h2>🛡️ 安全提示 / Security Notice</h2>
              <ul>
                <li>
                  <strong>此链接来自邮件内容</strong>，可能指向钓鱼网站或恶意页面
                  <br />
                  <em>This link is from email content and may lead to phishing or malicious sites</em>
                </li>
                <li>
                  <strong>请勿输入密码、信用卡等敏感信息</strong>
                  <br />
                  <em>Do not enter passwords, credit cards, or sensitive information</em>
                </li>
                <li>
                  <strong>仔细核对域名是否为官方网站</strong>
                  <br />
                  <em>Carefully verify the domain name matches official websites</em>
                </li>
                <li>
                  <strong>本站不对目标网站的安全性负责</strong>
                  <br />
                  <em>We are not responsible for the security of the target site</em>
                </li>
              </ul>
            </div>

            <div className={styles.warningSigns}>
              <h3>🚨 常见钓鱼特征 / Common Phishing Signs:</h3>
              <ul>
                <li>拼写错误的域名 (amaz0n.com 而非 amazon.com)</li>
                <li>Misspelled domains (amaz0n.com instead of amazon.com)</li>
                <li>要求紧急操作 / Urgent action required</li>
                <li>承诺不切实际的奖励 / Unrealistic rewards promised</li>
                <li>要求提供账号密码 / Requesting account credentials</li>
              </ul>
            </div>

            <div className={styles.actionButtons}>
              <a
                href={targetUrl}
                target="_blank"
                rel="noopener noreferrer nofollow"
                className={`${styles.btn} ${styles.btnDanger}`}
              >
                ⚠️ 继续访问 / Continue Anyway
              </a>
              <Link href="/" className={`${styles.btn} ${styles.btnSafe}`}>
                ← 返回安全页面 / Go Back
              </Link>
            </div>

            <div className={styles.fullUrl}>
              <details>
                <summary>显示完整 URL / Show Full URL</summary>
                <code>{targetUrl}</code>
              </details>
            </div>
          </>
        ) : (
          <>
            <div className={styles.errorMessage}>
              <p>❌ 无效的 URL / Invalid URL</p>
              <p>未提供有效的目标链接。</p>
              <p>No valid target URL provided.</p>
            </div>
            <Link href="/" className={`${styles.btn} ${styles.btnSafe}`}>
              ← 返回首页 / Return Home
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
