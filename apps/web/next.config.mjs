const defaultApiBase = process.env.NODE_ENV === "production"
  ? "https://api.m2u.io"
  : "http://localhost:3001";
const apiBase = process.env.NEXT_PUBLIC_API_BASE_URL || defaultApiBase;
let apiOrigin = apiBase;
try {
  apiOrigin = new URL(apiBase).origin;
} catch {
  // Keep the raw value if it isn't a valid URL.
}

const analyticsScriptUrl = process.env.NEXT_PUBLIC_ANALYTICS_SCRIPT_URL || "";
let analyticsOrigin = "";
if (analyticsScriptUrl) {
  try {
    analyticsOrigin = new URL(analyticsScriptUrl).origin;
  } catch {
    // Keep empty when analytics URL is invalid.
  }
}

const scriptSrcOrigins = [
  "https://challenges.cloudflare.com",
  "https://pagead2.googlesyndication.com",
  "https://googleads.g.doubleclick.net",
  "https://www.googletagmanager.com",
  "https://fundingchoicesmessages.google.com",
  "https://ep2.adtrafficquality.google"
];
if (analyticsOrigin) scriptSrcOrigins.push(analyticsOrigin);

const connectSrcOrigins = [
  "https://challenges.cloudflare.com",
  "https://csi.gstatic.com",
  "https://pagead2.googlesyndication.com",
  "https://googleads.g.doubleclick.net",
  "https://ep1.adtrafficquality.google",
  "https://ep2.adtrafficquality.google",
  "https://fundingchoicesmessages.google.com",
  "https://api.m2u.io",
  apiOrigin
];
if (analyticsOrigin) connectSrcOrigins.push(analyticsOrigin);

/** @type {import("next").NextConfig} */
const nextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  // SEO optimization
  compress: true,
  poweredByHeader: false,
  generateEtags: true,
  // Image optimization
  images: {
    unoptimized: false,
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  // Headers for security and SEO
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff"
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN"
          },
          {
            key: "X-XSS-Protection",
            value: "1; mode=block"
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin"
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()"
          },
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              // script-src: 允许 Next.js 需要的内联脚本和外部脚本
              `script-src 'self' 'unsafe-inline' 'unsafe-eval' ${scriptSrcOrigins.join(" ")}`,
              `script-src-elem 'self' 'unsafe-inline' ${scriptSrcOrigins.join(" ")}`,
              // style-src: 允许内联样式（Next.js需要）
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              // font-src: 字体资源
              "font-src 'self' data: https://fonts.gstatic.com",
              // img-src: 允许所有HTTPS图片和data URIs
              "img-src 'self' data: https: http:",
              // connect-src: API连接
              `connect-src 'self' ${connectSrcOrigins.join(" ")}`,
              // frame-src: 允许iframe
              "frame-src 'self' https://challenges.cloudflare.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://ep2.adtrafficquality.google https://www.google.com",
              // object-src: 禁用插件
              "object-src 'none'",
              // base-uri: 限制base标签
              "base-uri 'self'",
              // form-action: 限制表单提交
              "form-action 'self'",
              // frame-ancestors: 防止被嵌入到其他网站
              "frame-ancestors 'self'",
              // upgrade-insecure-requests: 自动升级HTTP到HTTPS
              "upgrade-insecure-requests"
            ].join("; ")
          }
        ]
      },
      // Cache static content pages
      {
        source: "/:lang(en|zh)/(about-us|faq|how-to-use|privacy-policy|terms-of-service)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800"
          }
        ]
      },
      // Cache blog pages
      {
        source: "/:lang(en|zh)/blog/:slug*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=86400, stale-while-revalidate=604800"
          }
        ]
      }
    ];
  },
  // Redirects for old URLs if needed
  async redirects() {
    return [
      {
        source: "/favicon.ico",
        destination: "/favicon.svg",
        permanent: true
      }
    ];
  }
};

export default nextConfig;
