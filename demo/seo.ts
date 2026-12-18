export type SeoRoute = "home" | "studio";

type SeoConfig = {
  title: string;
  description: string;
  path: string;
  image: string;
  imageAlt: string;
  type: "website" | "article";
  robots: string;
  structuredData: Record<string, unknown> | null;
};

export const SITE_URL = "https://chat-bubbles-five.vercel.app";
export const REPO_URL = "https://github.com/bettyhabtesh/chat-bubbles";
export const NPM_URL = "https://www.npmjs.com/package/expressive-chat-bubbles";
export const DEMO_URL = SITE_URL;
export const STUDIO_URL = `${SITE_URL}/#/studio`;
export const DEFAULT_OG_IMAGE =
  "https://raw.githubusercontent.com/bettyhabtesh/chat-bubbles/main/docs/images/hero.png";

const BASE_KEYWORDS =
  "React chat bubble library, React chat UI components, customizable React chat bubbles, animated chat bubbles for React, React messaging UI library, character-based chat bubbles, React chat bubble components, custom chat bubble themes, React chat UI design library, TypeScript";

const person = {
  "@type": "Person",
  "@id": "https://github.com/bettyhabtesh#person",
  name: "Betty Habtesh",
  url: "https://github.com/bettyhabtesh",
};

const website = {
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: `${SITE_URL}/`,
  name: "Expressive Chat Bubbles",
  description:
    "A customizable React library for expressive, character-based chat bubbles.",
  inLanguage: "en",
  publisher: { "@id": person["@id"] },
};

const software = {
  "@type": "SoftwareSourceCode",
  "@id": `${SITE_URL}/#software`,
  name: "Expressive Chat Bubbles",
  alternateName: "expressive-chat-bubbles",
  description:
    "A customizable React library for expressive, character-based chat bubbles. It includes built-in character themes, customizable bubble designs, a visual Bubble Studio, and support for developers creating their own bubble styles.",
  url: `${SITE_URL}/`,
  codeRepository: REPO_URL,
  programmingLanguage: [
    { "@type": "ComputerLanguage", name: "TypeScript" },
    { "@type": "ComputerLanguage", name: "React" },
  ],
  runtimePlatform: "React 18+",
  license: "https://opensource.org/licenses/MIT",
  version: "1.0.5",
  author: { "@id": person["@id"] },
  image: DEFAULT_OG_IMAGE,
  keywords: [
    "React chat bubble library",
    "React chat UI components",
    "customizable React chat bubbles",
    "animated chat bubbles for React",
    "React messaging UI library",
    "character-based chat bubbles",
    "TypeScript",
  ],
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

const app = {
  "@type": "SoftwareApplication",
  "@id": `${SITE_URL}/#app`,
  name: "Expressive Chat Bubbles",
  applicationCategory: "DeveloperApplication",
  operatingSystem: "Web",
  description:
    "A customizable React library for expressive, character-based chat bubbles.",
  url: `${SITE_URL}/`,
  downloadUrl: NPM_URL,
  softwareVersion: "1.0.5",
  license: "https://opensource.org/licenses/MIT",
  author: { "@id": person["@id"] },
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

export const FAQ_ITEMS: Array<{ question: string; answer: string }> = [
  {
    question: "What is Expressive Chat Bubbles?",
    answer:
      "Expressive Chat Bubbles is an open-source React chat bubble library for building expressive, character-based messaging UI. It gives you ready-made React chat bubble components, built-in character themes, and a visual Bubble Studio for custom designs.",
  },
  {
    question: "How do I install Expressive Chat Bubbles?",
    answer:
      "Install the package with npm using: npm install expressive-chat-bubbles. Then import the ChatBubble component and the package stylesheet into your React app.",
  },
  {
    question: "How do I use it with React?",
    answer:
      "Import { ChatBubble } from \"expressive-chat-bubbles\" and import \"expressive-chat-bubbles/style.css\". Render <ChatBubble variant=\"chombe\">Hello!</ChatBubble> in any React 18+ component, and use the side prop for incoming or outgoing messages.",
  },
  {
    question: "Can I create custom chat bubble designs?",
    answer:
      "Yes. You can customize bubbles with props like background, textColor, borderRadius, padding, and maxWidth, register reusable styles with registerBubbleStyle(), or design a custom look visually in Bubble Studio.",
  },
  {
    question: "Can I upload my own character assets?",
    answer:
      "Yes. Bubble Studio lets you upload PNG, JPG, JPEG, and WebP image assets, position them on the bubble, and preview the result before exporting or saving your design.",
  },
  {
    question: "Does it support TypeScript?",
    answer:
      "Yes. Expressive Chat Bubbles ships with TypeScript types, including exported prop and style types, so it works well in TypeScript React projects.",
  },
  {
    question: "Can I customize bubble themes?",
    answer:
      "Yes. You can choose from built-in character themes, switch variants with a prop, let users pick a theme with BubbleThemeProvider and the theme picker, or create your own custom chat bubble themes.",
  },
  {
    question: "Is it free and open source?",
    answer:
      "Yes. Expressive Chat Bubbles is free to use and open source under the MIT license. The source code is available on GitHub and the package is published on npm.",
  },
];

function faqSchema() {
  return {
    "@type": "FAQPage",
    "@id": `${SITE_URL}/#faq`,
    url: `${SITE_URL}/`,
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

function breadcrumb(items: Array<{ name: string; path: string }>) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

const CONFIG: Record<SeoRoute, SeoConfig> = {
  home: {
    title: "Expressive Chat Bubbles | React Chat Bubble Library for Custom Messaging UI",
    description:
      "Expressive Chat Bubbles is a React chat bubble library for customizable, animated, character-based messaging UI. Build React chat interfaces with themes, TypeScript support, and Bubble Studio.",
    path: "/",
    image: DEFAULT_OG_IMAGE,
    imageAlt:
      "Expressive Chat Bubbles React chat bubble component library preview showing character-based message bubbles",
    type: "website",
    robots:
      "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1",
    structuredData: {
      "@context": "https://schema.org",
      "@graph": [website, software, app, person, faqSchema(), breadcrumb([{ name: "Home", path: "/" }])],
    },
  },
  studio: {
    title: "Bubble Studio | Custom React Chat Bubble Designer",
    description:
      "Design custom React chat bubbles in Bubble Studio. Upload character assets, position decorations, preview messages, and export a reusable chat bubble style.",
    path: "/#/studio",
    image: "https://raw.githubusercontent.com/bettyhabtesh/chat-bubbles/main/docs/images/bubble-studio.png",
    imageAlt:
      "Bubble Studio visual editor for designing custom React chat bubble components and character decorations",
    type: "website",
    robots:
      "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1",
    structuredData: {
      "@context": "https://schema.org",
      "@graph": [
        website,
        software,
        person,
        {
          "@type": "WebPage",
          "@id": `${STUDIO_URL}#webpage`,
          url: STUDIO_URL,
          name: "Bubble Studio | Custom React Chat Bubble Designer",
          description:
            "Design custom React chat bubbles in Bubble Studio. Upload character assets, position decorations, preview messages, and export a reusable chat bubble style.",
          isPartOf: { "@id": `${SITE_URL}/#website` },
          about: { "@id": `${SITE_URL}/#software` },
        },
        breadcrumb([
          { name: "Home", path: "/" },
          { name: "Bubble Studio", path: "/#/studio" },
        ]),
      ],
    },
  },
};

function upsertMeta(
  selector: string,
  attributes: Record<string, string>,
  content: string,
) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement("meta");
    Object.entries(attributes).forEach(([k, v]) => el!.setAttribute(k, v));
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

function absoluteUrl(path: string): string {
  if (path.startsWith("http")) return path;
  return `${SITE_URL}${path}`;
}

export function applySeo(route: SeoRoute) {
  const config = CONFIG[route];
  const url = absoluteUrl(config.path);

  document.title = config.title;

  upsertMeta('meta[name="description"]', { name: "description" }, config.description);
  upsertMeta('meta[name="keywords"]', { name: "keywords" }, BASE_KEYWORDS);
  upsertMeta('meta[name="robots"]', { name: "robots" }, config.robots);
  upsertMeta('meta[name="googlebot"]', { name: "googlebot" }, config.robots);
  upsertMeta('meta[name="twitter:card"]', { name: "twitter:card" }, "summary_large_image");
  upsertMeta('meta[name="twitter:title"]', { name: "twitter:title" }, config.title);
  upsertMeta('meta[name="twitter:description"]', { name: "twitter:description" }, config.description);
  upsertMeta('meta[name="twitter:image"]', { name: "twitter:image" }, config.image);
  upsertMeta('meta[name="twitter:image:alt"]', { name: "twitter:image:alt" }, config.imageAlt);

  upsertMeta('meta[property="og:type"]', { property: "og:type" }, config.type);
  upsertMeta('meta[property="og:site_name"]', { property: "og:site_name" }, "Expressive Chat Bubbles");
  upsertMeta('meta[property="og:locale"]', { property: "og:locale" }, "en_US");
  upsertMeta('meta[property="og:title"]', { property: "og:title" }, config.title);
  upsertMeta('meta[property="og:description"]', { property: "og:description" }, config.description);
  upsertMeta('meta[property="og:url"]', { property: "og:url" }, url);
  upsertMeta('meta[property="og:image"]', { property: "og:image" }, config.image);
  upsertMeta('meta[property="og:image:alt"]', { property: "og:image:alt" }, config.imageAlt);

  upsertLink("canonical", url);

  const existing = document.head.querySelector<HTMLScriptElement>(
    'script[data-seo="structured-data"]',
  );
  if (config.structuredData) {
    const script = existing ?? document.createElement("script");
    script.type = "application/ld+json";
    script.setAttribute("data-seo", "structured-data");
    script.text = JSON.stringify(config.structuredData);
    if (!existing) document.head.appendChild(script);
  } else if (existing) {
    existing.remove();
  }
}
