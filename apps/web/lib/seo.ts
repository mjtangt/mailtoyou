/**
 * SEO Configuration and utilities
 */

export const siteConfig = {
  name: "MailToYou",
  description: "MailToYou provides free temporary email, temporary EDU email, and disposable email services. No registration required!",
  url: "https://m2u.io",
  ogImage: "https://m2u.io/og-image.svg",
  links: {
    twitter: "https://twitter.com/mailtoyou",
    github: "https://github.com/mailtoyou"
  }
};

export const seoMetadata = {
  en: {
    title: "MailToYou - Temporary EDU Email | Free Disposable Email",
    description: "MailToYou provides free temporary email, temporary EDU email (.edu), and disposable email services. No registration required! 10 minute mail, throwaway email, protect your privacy and avoid spam.",
    keywords: [
      "temporary email",
      "temp mail",
      "disposable email",
      "edu email",
      "10 minute mail",
      "throwaway email",
      "temporary EDU mail",
      "free temp mail",
      "one time email",
      "anonymous email"
    ]
  },
  zh: {
    title: "MailToYou - 临时教育邮箱 (EDU) | 免费临时邮箱 | 10分钟邮箱",
    description: "MailToYou 提供免费临时邮箱、临时教育邮箱(.edu邮箱)服务。支持10分钟邮箱、一次性邮箱、虚拟邮箱。无需注册,即刻使用!保护隐私,避免垃圾邮件,临时注册账号的最佳选择。",
    keywords: [
      "临时邮箱",
      "临时教育邮箱",
      "EDU邮箱",
      "10分钟邮箱",
      "一次性邮箱",
      "虚拟邮箱",
      "免费邮箱",
      "临时注册邮箱",
      "虚拟邮箱地址",
      "临时邮件地址"
    ]
  }
};

/**
 * Generate JSON-LD schema for FAQPage
 */
export function generateFaqSchema(faqItems: Array<{ q: string; a: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a
      }
    }))
  };
}

/**
 * Generate JSON-LD schema for Organization
 */
export function generateOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "MailToYou",
    url: siteConfig.url,
    logo: siteConfig.ogImage,
    description: siteConfig.description,
    sameAs: [siteConfig.links.twitter, siteConfig.links.github]
  };
}

/**
 * Generate JSON-LD schema for WebSite
 */
export function generateWebsiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "MailToYou",
    url: siteConfig.url,
    inLanguage: ["en", "zh-CN"]
  };
}

/**
 * Generate JSON-LD schema for Service
 */
export function generateServiceSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Temporary Email Service",
    description: "Free temporary email and disposable email service",
    provider: {
      "@type": "Organization",
      name: "MailToYou",
      url: siteConfig.url
    },
    areaServed: "Worldwide",
    serviceType: "Email",
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD"
    }
  };
}

/**
 * Generate JSON-LD schema for BreadcrumbList
 */
export function generateBreadcrumbSchema(items: Array<{ name: string; url: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url
    }))
  };
}

/**
 * Generate JSON-LD schema for HowTo
 */
export function generateHowToSchema(params: {
  name: string;
  description: string;
  steps: Array<{ name: string; text: string }>;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: params.name,
    description: params.description,
    step: params.steps.map((step, index) => ({
      "@type": "HowToStep",
      position: index + 1,
      name: step.name,
      text: step.text
    }))
  };
}

/**
 * Generate JSON-LD schema for Article/BlogPosting
 */
export function generateArticleSchema(params: {
  title: string;
  description: string;
  url: string;
  datePublished: string;
  dateModified: string;
  lang: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: params.title,
    description: params.description,
    url: params.url,
    datePublished: params.datePublished,
    dateModified: params.dateModified,
    inLanguage: params.lang,
    author: {
      "@type": "Organization",
      name: "MailToYou"
    },
    publisher: {
      "@type": "Organization",
      name: "MailToYou",
      logo: {
        "@type": "ImageObject",
        url: siteConfig.ogImage
      }
    }
  };
}
