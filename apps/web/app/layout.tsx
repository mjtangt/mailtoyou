import type { Metadata } from "next";
import { headers } from "next/headers";
import Script from "next/script";
import AdSenseLoader from "../components/AdSenseLoader";
import { Space_Grotesk, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const space = Space_Grotesk({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

// 根级 metadata - 仅用于非 [lang] 路由
export const metadata: Metadata = {
  title: {
    default: "MailToYou - Free Temporary Email Service | Disposable Email | 10 Minute Mail",
    template: "%s | MailToYou"
  },
  description: "Free temporary email service with instant disposable email addresses. Get a temp mail for 7 days, receive emails in real-time. No registration required. Perfect for protecting your privacy and avoiding spam.",
  metadataBase: new URL("https://m2u.io"),
  keywords: ["temporary email", "temp mail", "disposable email", "10 minute mail", "throwaway email", "edu email"],
  authors: [{ name: "MailToYou" }],
  creator: "MailToYou",
  publisher: "MailToYou",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || '',
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const analyticsScriptUrl = process.env.NEXT_PUBLIC_ANALYTICS_SCRIPT_URL?.trim();
  const analyticsWebsiteId = process.env.NEXT_PUBLIC_ANALYTICS_WEBSITE_ID?.trim();
  const shouldLoadAnalytics = Boolean(analyticsScriptUrl && analyticsWebsiteId);
  const headersList = await headers();
  const lang = headersList.get("x-lang") || "en";

  return (
    <html lang={lang} className={`${space.variable} ${mono.variable}`}>
      <head>
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        
        {/* SEO 优化 */}
        <meta name="theme-color" content="#0b0f14" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.svg" />
        
        {/* Preconnect to improve performance */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {shouldLoadAnalytics ? <link rel="dns-prefetch" href={analyticsScriptUrl} /> : null}


        
        {/* Critical CSS for faster FCP */}
        <style dangerouslySetInnerHTML={{__html: `
          body { background: rgb(33, 33, 33); color: #f2f2f2; margin: 0; font-family: system-ui, -apple-system, sans-serif; }
          .page { max-width: 980px; margin: 0 auto; padding: 40px 20px; }
        `}} />
      </head>
      <body>
        {children}
        <AdSenseLoader />
        {shouldLoadAnalytics ? (
          <Script
            src={analyticsScriptUrl}
            data-website-id={analyticsWebsiteId}
            strategy="afterInteractive"
          />
        ) : null}
      </body>
    </html>
  );
}
