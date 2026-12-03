import { PageView } from "../types";
import { GUIDES } from "../data/guides";

export const SITE_URL = "https://www.waitforit.tech";

// Every page with its own address. Detail pages are absent: they share the
// address of their list page and keep the URL the list page set.
export const PAGE_PATHS: Partial<Record<PageView, string>> = {
  home: "/",
  "why-waitforit": "/why",
  "how-it-works": "/how-it-works",
  features: "/features",
  developers: "/developers",
  roadmap: "/roadmap",
  blog: "/blog",
  about: "/about",
  contact: "/contact",
  "integration-guide": "/docs/cli",
  login: "/login",
  register: "/signup",
  "terminal-authorize": "/terminal/authorize",
  "verify-email": "/verify-email",
  "newsletter-confirm": "/newsletter/confirm",
  "newsletter-unsubscribe": "/newsletter/unsubscribe",
  dashboard: "/dashboard",
  profile: "/profile",
  capsules: "/capsules",
  logs: "/logs",
  articles: "/articles",
  settings: "/settings",
  ...Object.fromEntries(GUIDES.map((g) => [`guide:${g.slug}`, g.path])),
};

export interface PageMeta {
  title: string;
  description: string;
}

// Public marketing pages: prerendered to static HTML, listed in the sitemap.
export const PUBLIC_PAGES: Partial<Record<PageView, PageMeta>> = {
  home: {
    title: "WaitForIt - Engineering decision log for your terminal",
    description:
      "WaitForIt is a tool for logging engineering decisions, trade-offs and reasoning from your terminal, the web, or by voice, and turning them into a searchable engineering journal.",
  },
  "why-waitforit": {
    title: "Why WaitForIt - Keep the reasoning behind your code",
    description:
      "Code shows what changed, not why. WaitForIt records the decisions, trade-offs and rejected alternatives behind your work while you build.",
  },
  "how-it-works": {
    title: "How WaitForIt works - Log decisions with the wfi CLI",
    description:
      "Install the wfi CLI, log decisions as you work with wfi log, and WaitForIt groups related logs into technical articles and an engineering journal.",
  },
  features: {
    title: "Features - WaitForIt engineering decision log",
    description:
      "Terminal logging, voice and web capture, searchable decision history, and AI-written technical articles built from your own engineering logs.",
  },
  developers: {
    title: "WaitForIt for developers and engineering teams",
    description:
      "How backend, platform, AI engineers and engineering teams use WaitForIt to document why code changed and share engineering knowledge.",
  },
  roadmap: {
    title: "Roadmap - WaitForIt",
    description:
      "What WaitForIt has shipped and what is coming next, including team capsules and collaborative engineering journals.",
  },
  blog: {
    title: "Blog - WaitForIt engineering journals",
    description:
      "Technical articles written from real engineering logs: decisions, debugging sessions and trade-offs recorded with WaitForIt.",
  },
  about: {
    title: "About WaitForIt",
    description:
      "Why WaitForIt exists: to preserve engineering decisions, make expertise visible and keep team knowledge from fading.",
  },
  contact: {
    title: "Contact and FAQ - WaitForIt",
    description:
      "Questions about WaitForIt, the wfi CLI, pricing or teams. Read the FAQ or send us a message.",
  },
  "integration-guide": {
    title: "wfi CLI documentation - WaitForIt",
    description:
      "Install the WaitForIt CLI with pip, log in from your terminal, and record your first engineering decision with wfi log.",
  },
  ...Object.fromEntries(
    GUIDES.map((g) => [
      `guide:${g.slug}`,
      { title: `${g.title} - WaitForIt`, description: g.description },
    ]),
  ),
};

const PATH_TO_PAGE = new Map<string, PageView>(
  Object.entries(PAGE_PATHS).map(([page, path]) => [path, page as PageView]),
);

// Older or alternative spellings of an address.
const ALIASES: Record<string, PageView> = {
  "/why-waitforit": "why-waitforit",
  "/register": "register",
  "/integration-guide": "integration-guide",
  // Payment emails from the backend link here.
  "/billing": "settings",
};

export function normalizePath(pathname: string): string {
  const trimmed = pathname.replace(/\/+$/, "").replace(/\.html$/, "");
  return trimmed === "" ? "/" : trimmed;
}

/** The page for an address, or null when no page lives there. */
export function pageForPath(pathname: string): PageView | null {
  const path = normalizePath(pathname);
  return PATH_TO_PAGE.get(path) ?? ALIASES[path] ?? null;
}

export function pathForPage(page: PageView): string | undefined {
  return PAGE_PATHS[page];
}
