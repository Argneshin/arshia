// ────────────────────────────────────────────────────────────────
//  This is the only file you need to edit.  تنها فایلی که لازمه تغییر بدی همینه.
//
//  - Text with { fa, en } is shown in the matching language.
//  - Leave a value as "" (empty) to hide that part of the page.
//  - Never put passwords, tokens or API keys here: this file is public.
//    Those go in Cloudflare as secrets (see README).
// ────────────────────────────────────────────────────────────────
export default {
  // ── Who you are ──
  name: "AsliCode", //      big title, browser tab, share preview
  shortName: "AsliCode", //  name under the icon when installed on a phone
  tagline: {
    fa: "اینجا همه‌ی لینک‌ها، ویدیوها و پروژه‌های من یک‌جا جمع شده",
    en: "All my links, videos and projects in one place"
  },
  description: {
    fa: "لینک‌ها، ویدیوها و پروژه‌های من",
    en: "My links, videos and projects"
  },
  signature: "built with love and caffeine", // small line at the bottom of the side bar
  cardSubtitle: "LINKS · VIDEOS · CODE", //     line on the visitor card image
  showCredit: true, //            small "made with AsliCode" link; false removes it

  // ── Search engines (SEO) and AI answer engines (GEO) ──
  // These fill <title>, the description, hreflang, structured data (schema.org),
  // /robots.txt, /sitemap.xml and /llms.txt. Write the name the way people
  // actually search for it — that is what decides whether you get found.
  seo: {
    siteUrl: "https://arshia.rrast.ir", // the real address; previews still point here
    fullName: { fa: "عرشیا محبی", en: "Arshia Mohebi" },
    jobTitle: { fa: "برنامه‌نویس و سازندهٔ محتوا", en: "Developer and content creator" },
    title: {
      fa: "عرشیا محبی (AsliCode) | لینک‌ها، پروژه‌های کد و ویدیوها",
      en: "Arshia Mohebi (AsliCode) | Links, code projects and videos"
    },
    description: {
      fa: "صفحهٔ رسمی عرشیا محبی — اصلی کد (AsliCode) و ارگنشین (Argneshin)؛ لینک‌ها، پروژه‌های کد، ویدیوها و راه‌های حمایت در یک جا.",
      en: "The official page of Arshia Mohebi — AsliCode and Argneshin. Every link, code project, video and way to support, in one place."
    },
    // Every spelling people use for you. Goes into schema.org alternateName,
    // the keyword list, and the visible "about" text below.
    names: ["عرشیا", "محبی", "عرشیا محبی", "اصلی", "اصلی کد", "ارگنشین", "ارگ نشین", "ارگ", "Arshia", "Mohebi", "Arshia Mohebi", "Asli", "Code", "AsliCode", "Asli Code", "Argneshin", "Arg"],
    keywords: ["عرشیا محبی", "عرشیا", "محبی", "اصلی کد", "اصلی", "کد", "ارگنشین", "ارگ نشین", "ارگ", "لینکدونی", "برنامه‌نویس ایرانی", "لینوکس", "کلادفلر", "AsliCode", "Arshia Mohebi", "Arshia", "Mohebi", "Asli", "Code", "Argneshin", "Arg", "link in bio", "developer"],
    sameAs: ["https://github.com/Argneshin", "https://t.me/isAsli", "https://instagram.com/BatVoid"],
    knowsAbout: ["Linux", "Cloudflare Workers", "JavaScript", "Python", "Web development", "Command line tools", "Link in bio pages"],
    // The paragraph on the page (also used by /llms.txt). Keep it factual:
    // answer engines quote these lines, so no claims you cannot back up.
    about: {
      fa: "من عرشیا محبی هستم؛ با نام اصلی کد (AsliCode) و نام کاربری ارگنشین (Argneshin) در گیت‌هاب شناخته می‌شوم. این‌جا صفحهٔ رسمی من است: لینک‌ها، پروژه‌های کد، ویدیوها و کانال‌هایم یک‌جا جمع شده‌اند. بیشتر روی لینوکس، ابزارهای آزاد و سرویس‌های کوچک و سریع روی کلادفلر کار می‌کنم و هر چیزی که می‌سازم را همین‌جا و در گیت‌هاب می‌گذارم.",
      en: "I'm Arshia Mohebi — known online as AsliCode and as Argneshin on GitHub. This is my official page: every link, code project, video and channel of mine in one place. I mostly work with Linux, open tools and small fast services on Cloudflare, and everything I build ends up here and on GitHub."
    }
  },

  // ── Languages ──
  languages: ["fa", "en"], //     ["fa"] or ["en"] for a single language (hides the switch)
  defaultLang: "fa",

  // ── Social accounts: username only, without @ or https:// ──
  // The four big tiles. "telegram", "YouTube"... are only samples: put your own, or "" to hide one.
  // Members / subscribers / stars are fetched automatically.
  social: {
    telegram: "isAsli", //      public channel username
    youtube: "", //        hidden
    instagram: "BatVoid",
    github: "", //          hidden
    featuredRepo: "R.RRast.ir" //       one of your GitHub repositories to show as a card, "" to hide it
  },

  // ── Any other link you want ──
  // id    : used in the address, so id "website" also works as your-site.com/website
  // icon  : code | globe | mail | chat | x | discord | linkedin | store | star
  // color : red,green,blue
  // handle: optional text with a copy button
  links: [
    { id: "website", label: { fa: "وب‌سایت", en: "Website" }, url: "https://Pages.RRast.ir", icon: "globe", color: "79,191,146", handle: "" }
  ],

  // ── Donation card ──
  donate: {
    enabled: true,
    title: { fa: "حمایت از من", en: "Support me" },
    goalName: { fa: "تجهیزات جدید", en: "New gear" }, // Reymit's own goal name wins when connected
    goal: 10000000, //            goal amount
    currency: { fa: "تومان", en: "Toman" },
    button: { label: { fa: "حمایت", en: "Donate" }, url: "https://daramet.com/AsliCode" }, // url "" hides the button
    crypto: { label: { fa: "کریپتو ⚡", en: "Crypto ⚡" }, url: "" },
    // Daramet (daramet.com) page. Its public embed endpoint feeds the totals below:
    // raised amount and number of donations are read from it, the goal stays as set above.
    daramet: { id: "63448", username: "AsliCode" }
  },

  // ── Turn parts of the page on / off ──
  sections: {
    videos: true, //        latest YouTube videos
    posts: true, //         latest Telegram channel posts
    project: true, //       featured GitHub project
    tip: true, //           Linux tip of the day (edit the tips in public/tips.js)
    guestbook: true,
    map: true, //           visitors globe
    snake: true, //         snake game with a shared leaderboard
    terminal: true,
    achievements: true,
    visitorCard: true,
    qr: true
  },

  // ── Look ──
  theme: {
    // null = colours follow the visitor's time of day.
    // For fixed colours: { a1: [47, 139, 255], a2: [139, 92, 246] }  (red, green, blue)
    accent: { a1: [79, 191, 146], a2: [165, 230, 200] }
  },
  hubCountry: "DE", //     lines on the globe fly to this country (two-letter code)
  hubLabel: "HQ",
  terminalUser: "guest", // shown as guest@aslicode in the terminal

  // ── Optional ──
  securityContact: "" //   "mailto:you@example.com" or "https://t.me/you", used in /.well-known/security.txt
};
