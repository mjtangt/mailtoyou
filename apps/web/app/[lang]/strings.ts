export type Lang = "en" | "zh";

export type PageSection = {
  heading: string;
  body: string;
  bullets?: string[];
};

type StaticPage = {
  title: string;
  description: string;
  sections: PageSection[];
};

type FaqPage = {
  title: string;
  description: string;
  intro: string;
};

export type Copy = {
  lang: Lang;
  meta: {
    title: string;
    description: string;
    keywords: string[];
    ogLocale: string;
  };
  brand: string;
  heroTitle: string;
  heroAccent: string;
  heroLead: string;
  addressLabel: string;
  addressLoading: string;
  expiresLabel: string;
  nav: {
    about: string;
    terms: string;
    privacy: string;
    howToUse: string;
    faq: string;
    blog: string;
  };
  actions: {
    copy: string;
    newRandom: string;
  };
  custom: {
    title: string;
    noteEnabled: string;
    noteDisabled: string;
    placeholder: string;
    create: string;
    open: string;
  };
  inbox: {
    title: string;
    empty: string;
    select: string;
    noSubject: string;
  };
  status: {
    creating: string;
    created: string;
    copied: string;
    newAddress: string;
    failed: string;
  };
  errors: {
    address_taken: string;
    invalid_domain: string;
    turnstile_failed: string;
    daily_limit_exceeded: string;
    rate_limited: string;
  };
  seo: {
    title: string;
    body: string;
  };
  features: {
    title: string;
    items: { title: string; body: string }[];
  };
  steps: {
    title: string;
    items: { title: string; body: string }[];
  };
  trust: {
    title: string;
    items: { value: string; label: string }[];
  };
  faq: { q: string; a: string }[];
  faqTitle: string;
  pages: {
    about: StaticPage;
    terms: StaticPage;
    privacy: StaticPage;
    howToUse: StaticPage;
    faq: FaqPage;
    blog: {
      title: string;
      description: string;
    };
  };
};

const EN: Copy = {
  lang: "en",
  meta: {
    title: "MailToYou - Free Temporary Email & EDU Email | Disposable Inbox",
    description:
      "MailToYou provides free temporary email, temporary EDU email (.edu.kg), and disposable email services. No registration required! 10 minute mail, throwaway email, protect your privacy and avoid spam. Receive verification codes instantly.",
    keywords: [
      "temporary email",
      "temp mail",
      "disposable email",
      "edu email",
      "10 minute mail",
      "throwaway email",
      "temporary edu email",
      "free disposable email",
      "fake email",
      "one time email",
      "anonymous email",
      "verification code email",
      "edu.kg email",
      "temporary inbox"
    ],
    ogLocale: "en"
  },
  brand: "MailToYou",
  heroTitle: "Disposable inboxes",
  heroAccent: "that feel instant.",
  heroLead: "Auto-generated temp addresses with live updates. Keep it for 7 days, no sign-up.",
  addressLabel: "Your address",
  addressLoading: "Generating...",
  expiresLabel: "Expires",
  nav: {
    about: "About",
    terms: "Terms",
    privacy: "Privacy",
    howToUse: "How to use",
    faq: "FAQ",
    blog: "Blog"
  },
  actions: {
    copy: "Copy",
    newRandom: "New random"
  },
  custom: {
    title: "Create custom address",
    noteEnabled: "Click the button, enter a prefix, and choose a domain.",
    noteDisabled: "Click the button, enter a prefix, and choose a domain.",
    placeholder: "prefix",
    create: "Create",
    open: "Create custom"
  },
  inbox: {
    title: "Inbox",
    empty: "No messages yet.",
    select: "Select a message to read.",
    noSubject: "(no subject)"
  },
  status: {
    creating: "Creating...",
    created: "Created",
    copied: "Copied",
    newAddress: "New address generated",
    failed: "Failed"
  },
  errors: {
    address_taken: "Address already taken",
    invalid_domain: "Invalid domain",
    turnstile_failed: "Verification failed",
    daily_limit_exceeded: "Reached daily limit. Max 3 custom addresses per 24 hours",
    rate_limited: "Too many requests"
  },
  seo: {
    title: "Temporary email with live updates",
    body:
      "MailToYou offers disposable inboxes for registrations, trials, and privacy protection. Get a temp email address instantly, receive messages in real time, and avoid spam."
  },
  features: {
    title: "Why choose MailToYou",
    items: [
      {
        title: "Instant temp mail",
        body: "Generate a disposable email address in seconds. No signup required, and your mailbox stays active for 7 days."
      },
      {
        title: "EDU.KG + multiple domains",
        body: "Use temporary EDU.KG email and other trusted domains to pass verification and access student trials."
      },
      {
        title: "Real-time inbox",
        body: "Incoming messages appear instantly with live updates—ideal for OTPs and confirmation links."
      },
      {
        title: "Privacy-first retention",
        body: "Messages auto-delete after 24 hours, reducing data exposure while keeping your main inbox clean."
      }
    ]
  },
  steps: {
    title: "How it works",
    items: [
      {
        title: "Open the homepage",
        body: "A temporary email address is created automatically for you."
      },
      {
        title: "Use it for sign-ups",
        body: "Paste the address into any website or app to receive verification emails."
      },
      {
        title: "Read messages instantly",
        body: "Verification codes and links arrive in real time with no refresh needed."
      }
    ]
  },
  trust: {
    title: "Built for speed and privacy",
    items: [
      { value: "7 days", label: "Mailbox retention" },
      { value: "24h", label: "Auto-delete messages" },
      { value: "No", label: "Registration needed" },
      { value: "edu.kg", label: "EDU.KG domains" }
    ]
  },
  faq: [
    {
      q: "How long does a MailToYou address last?",
      a: "Addresses stay active for 7 days, and messages expire after 24 hours."
    },
    {
      q: "Do I need to register to use MailToYou?",
      a: "No registration is required. Generate an address instantly and start receiving emails."
    },
    {
      q: "Can I choose my own address?",
      a: "Yes. Use the custom address option (protected by Cloudflare Turnstile in production)."
    },
    {
      q: "Is MailToYou free?",
      a: "Yes. The service is free to use for temporary inboxes."
    },
    {
      q: "Does MailToYou support edu email addresses?",
      a: "Yes! MailToYou provides temporary EDU.KG email addresses (edu.kg domains) for educational testing and verification purposes. Perfect for student discount trials and educational platform sign-ups."
    },
    {
      q: "How does 10 minute mail work with MailToYou?",
      a: "While traditional 10 minute mail services expire quickly, MailToYou offers extended 7-day mailbox retention with 24-hour message storage, giving you more flexibility than standard 10 minute email services."
    },
    {
      q: "Is MailToYou safe for privacy protection?",
      a: "Absolutely. MailToYou protects your privacy by providing disposable email addresses that keep your real email private. Messages are automatically deleted after 24 hours, and mailboxes expire after 7 days, minimizing data retention."
    },
    {
      q: "Can I use MailToYou to avoid spam?",
      a: "Yes! Use MailToYou's throwaway email addresses for website registrations, online shopping, or any service that might send spam. Your temporary inbox keeps spam away from your primary email."
    },
    {
      q: "What's the difference between MailToYou and other temp mail services?",
      a: "MailToYou offers real-time email updates, longer retention (7 days vs typical 10 minutes), support for EDU.KG domains, custom address creation, and a clean, modern interface without intrusive ads."
    },
    {
      q: "Can I send emails from my temporary address?",
      a: "No. MailToYou is designed for receiving emails only. It's perfect for website verifications, one-time registrations, and receiving confirmation codes."
    },
    {
      q: "What happens to my emails after 24 hours?",
      a: "All messages are automatically and permanently deleted after 24 hours for privacy and security. Your mailbox address remains active for 7 days to receive new messages."
    },
    {
      q: "Can I use MailToYou for account verification?",
      a: "Yes! MailToYou is perfect for receiving verification emails, confirmation codes, password resets, and activation links. The real-time inbox updates ensure you get verification emails instantly."
    }
  ],
  faqTitle: "FAQ",
  pages: {
    about: {
      title: "About MailToYou",
      description: "MailToYou is a fast temporary email service for disposable inboxes, privacy protection, and EDU email use.",
      sections: [
        {
          heading: "What we do",
          body:
            "MailToYou creates a temporary inbox in seconds. Use it for sign-ups, trials, and verification emails without exposing your real address."
        },
        {
          heading: "Why it exists",
          body:
            "Spam often follows quick sign-ups. Disposable email keeps your primary inbox clean and protects your privacy with minimal data retention."
        },
        {
          heading: "How it works",
          body:
            "Your mailbox stays active for 7 days. Messages auto-delete after 24 hours, keeping the service lightweight and privacy-first."
        }
      ]
    },
    terms: {
      title: "Terms of Service",
      description: "Simple rules for using MailToYou responsibly and safely.",
      sections: [
        {
          heading: "Acceptable use",
          body: "Do not use the service for illegal activity, abuse, or to bypass security on third-party sites.",
          bullets: [
            "No phishing, malware, or fraud",
            "No abusive bulk email traffic",
            "Respect third-party terms"
          ]
        },
        {
          heading: "Availability & changes",
          body:
            "MailToYou is provided as-is and may change, throttle, or become unavailable at any time without notice."
        },
        {
          heading: "Liability & limits",
          body:
            "MailToYou is not responsible for lost emails, account lockouts, or any damages arising from use of temporary addresses."
        }
      ]
    },
    privacy: {
      title: "Privacy Policy",
      description: "How MailToYou handles data, retention, and user privacy.",
      sections: [
        {
          heading: "Data we process",
          body:
            "We store mailbox tokens, message metadata, and message content briefly to deliver your inbox and show messages." 
        },
        {
          heading: "Retention",
          body:
            "Mailboxes expire after 7 days by default. Messages are deleted automatically after 24 hours."
        },
        {
          heading: "Local storage",
          body:
            "We use local storage to keep your current mailbox token so you can reopen your inbox without logging in."
        }
      ]
    },
    howToUse: {
      title: "How to Use MailToYou",
      description: "Create a disposable inbox and receive verification emails in minutes.",
      sections: [
        {
          heading: "Get an address",
          body: "Open the homepage and your temporary address is created automatically."
        },
        {
          heading: "Receive emails",
          body: "Use the address on any website. New messages appear in real time." 
        },
        {
          heading: "Create a custom address",
          body: "Pick a prefix and select a domain to generate a custom address if enabled."
        }
      ]
    },
    faq: {
      title: "Frequently Asked Questions",
      description: "Quick answers about temporary email, disposable inboxes, EDU mail, and privacy.",
      intro: "Here are the most common questions about temp mail, retention, and usage limits."
    },
    blog: {
      title: "MailToYou Blog",
      description: "Guides on temporary email, disposable inboxes, privacy tips, and EDU email use."
    }
  }
};

const ZH: Copy = {
  lang: "zh",
  meta: {
    title: "MailToYou - 临时教育邮箱 (EDU.KG) | 免费临时邮箱 | 10分钟邮箱",
    description:
      "MailToYou 提供免费临时邮箱、临时教育邮箱(edu.kg邮箱)服务。支持10分钟邮箱、一次性邮箱、虚拟邮箱。无需注册,即刻使用!保护隐私,避免垃圾邮件,临时注册账号的最佳选择。实时接收验证码邮件。",
    keywords: [
      "临时邮箱",
      "临时教育邮箱",
      "EDU.KG邮箱",
      "10分钟邮箱",
      "一次性邮箱",
      "虚拟邮箱",
      "免费邮箱",
      "临时注册邮箱",
      "临时邮件地址",
      "一次性邮件地址",
      "验证码邮箱",
      "edu邮箱",
      "学生优惠邮箱",
      "垃圾邮件防护"
    ],
    ogLocale: "zh"
  },
  brand: "MailToYou",
  heroTitle: "即开即用的临时邮箱",
  heroAccent: "收信速度快。",
  heroLead: "自动生成邮箱地址，实时收信。有效期 7 天，无需注册。",
  addressLabel: "你的邮箱地址",
  addressLoading: "生成中...",
  expiresLabel: "到期时间",
  nav: {
    about: "关于我们",
    terms: "服务条款",
    privacy: "隐私政策",
    howToUse: "使用指南",
    faq: "常见问题",
    blog: "博客"
  },
  actions: {
    copy: "复制",
    newRandom: "换一个随机地址"
  },
  custom: {
    title: "创建自定义地址",
    noteEnabled: "点击按钮，输入前缀并选择域名。",
    noteDisabled: "点击按钮，输入前缀并选择域名。",
    placeholder: "前缀",
    create: "创建",
    open: "自定义邮箱"
  },
  inbox: {
    title: "收件箱",
    empty: "还没有邮件。",
    select: "请选择一封邮件阅读。",
    noSubject: "（无主题）"
  },
  status: {
    creating: "创建中...",
    created: "创建成功",
    copied: "已复制",
    newAddress: "已生成新地址",
    failed: "失败"
  },
  errors: {
    address_taken: "地址已被占用",
    invalid_domain: "无效的域名",
    turnstile_failed: "验证失败",
    daily_limit_exceeded: "已达当日最大限制,24小时最多创建3个自定义地址",
    rate_limited: "请求过于频繁"
  },
  seo: {
    title: "支持 10 分钟邮箱与一次性邮箱",
    body:
      "MailToYou 提供临时邮箱、EDU 邮箱与一次性邮箱，适合注册、试用与隐私保护。无需注册，打开即用，实时收信避免垃圾邮件。"
  },
  features: {
    title: "为什么选择 MailToYou",
    items: [
      {
        title: "秒级生成临时邮箱",
        body: "打开即用，无需注册。邮箱地址保留 7 天，随时可用。"
      },
      {
        title: "支持 EDU.KG 与多域名",
        body: "临时 edu.kg 教育邮箱与多域名选择，轻松通过验证与试用。"
      },
      {
        title: "实时收信",
        body: "验证码与确认邮件即时到达，无需刷新页面。"
      },
      {
        title: "隐私优先",
        body: "邮件 24 小时自动删除，保护隐私，避免主邮箱被垃圾邮件打扰。"
      }
    ]
  },
  steps: {
    title: "使用方法",
    items: [
      {
        title: "打开首页",
        body: "系统会自动生成一个临时邮箱地址。"
      },
      {
        title: "用于注册或验证",
        body: "将地址填写到目标网站，用于收取验证码或确认链接。"
      },
      {
        title: "实时查看邮件",
        body: "邮件实时更新，立即获取验证信息。"
      }
    ]
  },
  trust: {
    title: "速度与隐私兼顾",
    items: [
      { value: "7 天", label: "邮箱保留期" },
      { value: "24 小时", label: "邮件自动删除" },
      { value: "无需", label: "注册" },
      { value: "edu.kg", label: "EDU.KG 邮箱" }
    ]
  },
  faq: [
    {
      q: "邮箱地址能用多久？",
      a: "邮箱地址有效期为 7 天，邮件内容 24 小时后自动清理。"
    },
    {
      q: "需要注册才能使用吗？",
      a: "不需要。打开即用，自动生成临时邮箱地址。"
    },
    {
      q: "可以自定义邮箱前缀吗？",
      a: "可以。生产环境下由 Cloudflare Turnstile 保护。"
    },
    {
      q: "MailToYou 是免费的吗？",
      a: "是的，临时邮箱服务完全免费。"
    },
    {
      q: "支持教育邮箱（EDU.KG邮箱）吗？",
      a: "支持！MailToYou 提供临时 edu.kg 教育邮箱地址，适用于学生优惠测试、教育平台注册验证等场景。"
    },
    {
      q: "10分钟邮箱和MailToYou有什么区别？",
      a: "传统10分钟邮箱很快过期，而 MailToYou 提供7天邮箱保留期和24小时邮件存储，比普通10分钟邮箱更灵活实用。"
    },
    {
      q: "使用临时邮箱安全吗？会泄露隐私吗？",
      a: "非常安全。MailToYou 通过一次性邮箱地址保护您的真实邮箱隐私。邮件24小时后自动删除，邮箱7天后过期，最大程度减少数据保留风险。"
    },
    {
      q: "可以用来防止垃圾邮件吗？",
      a: "可以！在网站注册、网购、订阅服务时使用 MailToYou 的虚拟邮箱地址，垃圾邮件不会进入您的主邮箱，保持收件箱干净整洁。"
    },
    {
      q: "MailToYou 和其他临时邮箱有什么优势？",
      a: "MailToYou 提供实时收信、更长保留期（7天 vs 常见的10分钟）、支持 EDU.KG 教育邮箱、自定义地址、简洁无广告的现代化界面。"
    },
    {
      q: "可以用临时邮箱发送邮件吗？",
      a: "不可以。MailToYou 仅支持接收邮件，适合网站验证、一次性注册、接收确认码等场景。"
    },
    {
      q: "24小时后邮件会怎样？",
      a: "所有邮件在24小时后会被自动永久删除，保护隐私和安全。您的邮箱地址会继续保留7天以接收新邮件。"
    },
    {
      q: "可以用于账号验证吗？",
      a: "完全可以！MailToYou 非常适合接收验证邮件、确认码、密码重置链接和激活邮件。实时收件箱更新确保您立即收到验证邮件。"
    }
  ],
  faqTitle: "常见问题",
  pages: {
    about: {
      title: "关于 MailToYou",
      description: "MailToYou 是一个快速、隐私友好的临时邮箱与一次性邮箱服务。",
      sections: [
        {
          heading: "我们做什么",
          body:
            "MailToYou 提供即开即用的一次性邮箱，用于注册、试用与接收验证码，避免暴露真实邮箱。"
        },
        {
          heading: "为什么要用临时邮箱",
          body:
            "快速注册后经常会收到垃圾邮件。临时邮箱能保护隐私，让主邮箱更干净。"
        },
        {
          heading: "工作机制",
          body:
            "邮箱默认保留 7 天，邮件 24 小时后自动清理，降低长期存储带来的隐私风险。"
        }
      ]
    },
    terms: {
      title: "服务条款",
      description: "使用 MailToYou 的基本规则与注意事项。",
      sections: [
        {
          heading: "合理使用",
          body: "禁止用于违法、滥用或绕过第三方安全策略的行为。",
          bullets: [
            "禁止钓鱼、木马、诈骗",
            "禁止滥发垃圾邮件",
            "遵守第三方服务条款"
          ]
        },
        {
          heading: "服务可用性与变更",
          body:
            "服务按现状提供，可能随时调整、限流或暂停，恕不另行通知。"
        },
        {
          heading: "责任限制",
          body:
            "因使用临时邮箱导致的邮件丢失或账号问题，MailToYou 不承担责任。"
        }
      ]
    },
    privacy: {
      title: "隐私政策",
      description: "MailToYou 如何处理数据、保留期限与隐私保护。",
      sections: [
        {
          heading: "我们处理的数据",
          body:
            "系统会短期保存邮箱 token、邮件元信息与内容，用于展示收件箱。"
        },
        {
          heading: "保留时间",
          body:
            "邮箱默认 7 天过期，邮件内容 24 小时后自动删除。"
        },
        {
          heading: "本地存储",
          body:
            "浏览器会保存当前邮箱 token，方便你刷新后继续查看，无需注册登录。"
        }
      ]
    },
    howToUse: {
      title: "如何使用 MailToYou",
      description: "几步获取临时邮箱并接收验证码邮件。",
      sections: [
        {
          heading: "获取邮箱",
          body: "打开首页会自动生成一个临时邮箱地址。"
        },
        {
          heading: "接收邮件",
          body: "把地址填到需要注册的站点，邮件会实时出现。"
        },
        {
          heading: "自定义地址",
          body: "填写前缀并选择域名即可生成自定义地址（如已开启）。"
        }
      ]
    },
    faq: {
      title: "常见问题",
      description: "关于临时邮箱、一次性邮箱、EDU 邮箱与隐私的快速解答。",
      intro: "下面是关于使用限制、保留时间与安全性的常见问题。"
    },
    blog: {
      title: "MailToYou 博客",
      description: "临时邮箱与一次性邮箱使用指南、隐私技巧、EDU 邮箱相关内容。"
    }
  }
};

export function getCopy(lang: Lang): Copy {
  return lang === "zh" ? ZH : EN;
}
