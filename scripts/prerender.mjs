// Writes static HTML for every public page so crawlers and AI assistants can
// read the content without running JavaScript. Also writes 404.html and
// sitemap.xml. Run after `vite build` and the SSR build (see package.json).
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, "dist");
const ssrDir = path.join(root, "dist-ssr");

const { render, PAGE_PATHS, PUBLIC_PAGES, SITE_URL, FAQ_ITEMS } = await import(
  pathToFileURL(path.join(ssrDir, "entry-server.js")).href
);

const template = await readFile(path.join(dist, "index.html"), "utf8");

const escapeHtml = (text) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// Keeps "</script>" inside JSON from closing the tag.
const jsonLd = (data) =>
  `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;

const stripCode = (text) => text.replace(/`/g, "");

const siteGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "WaitForIt",
      url: `${SITE_URL}/`,
      logo: `${SITE_URL}/og-image.png`,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "WaitForIt",
      url: `${SITE_URL}/`,
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "SoftwareApplication",
      name: "WaitForIt",
      url: `${SITE_URL}/`,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Windows, macOS, Linux, Web",
      description: PUBLIC_PAGES.home.description,
      publisher: { "@id": `${SITE_URL}/#organization` },
      downloadUrl: "https://pypi.org/project/waitforit-tech/",
    },
  ],
};

const faqPage = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: stripCode(item.a) },
  })),
};

function setMeta(html, attr, key, value) {
  const pattern = new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`);
  if (!pattern.test(html)) throw new Error(`index.html has no ${attr}="${key}"`);
  return html.replace(pattern, `$1${escapeHtml(value)}$2`);
}

function page({ url, title, description, body, structuredData = [], noindex = false }) {
  let html = template;
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`);
  html = setMeta(html, "name", "description", description);
  html = setMeta(html, "property", "og:title", title);
  html = setMeta(html, "property", "og:description", description);
  html = setMeta(html, "name", "twitter:title", title);
  html = setMeta(html, "name", "twitter:description", description);
  const head = [];
  if (url) {
    html = setMeta(html, "property", "og:url", url);
    head.push(`<link rel="canonical" href="${url}" />`);
  }
  if (noindex) head.push(`<meta name="robots" content="noindex" />`);
  head.push(...structuredData.map(jsonLd));
  html = html.replace("</head>", `    ${head.join("\n    ")}\n  </head>`);
  if (!html.includes('<div id="root"></div>')) throw new Error("index.html has no empty #root");
  return html.replace('<div id="root"></div>', `<div id="root">${body}</div>`);
}

const sitemapEntries = [];
for (const [pageName, meta] of Object.entries(PUBLIC_PAGES)) {
  const route = PAGE_PATHS[pageName];
  const url = route === "/" ? `${SITE_URL}/` : `${SITE_URL}${route}`;
  const structuredData = pageName === "home" ? [siteGraph, faqPage] : [];
  const html = page({ url, ...meta, body: render(route), structuredData });
  // /features -> features.html, served at /features by Vercel's cleanUrls.
  const file = route === "/" ? "index.html" : `${route.slice(1)}.html`;
  await mkdir(path.dirname(path.join(dist, file)), { recursive: true });
  await writeFile(path.join(dist, file), html);
  sitemapEntries.push(url);
  console.log(`prerendered ${route} -> ${file}`);
}

await writeFile(
  path.join(dist, "404.html"),
  page({
    title: "Page not found - WaitForIt",
    description: "There is no page at this address.",
    body: render("/this-page-does-not-exist"),
    noindex: true,
  }),
);
console.log("prerendered 404.html");

// The app shell for signed-in and link-only pages (login, verify-email, ...).
await writeFile(
  path.join(dist, "app.html"),
  page({
    title: PUBLIC_PAGES.home.title,
    description: PUBLIC_PAGES.home.description,
    body: "",
    noindex: true,
  }),
);

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries.map((loc) => `  <url><loc>${loc}</loc></url>`).join("\n")}
</urlset>
`;
await writeFile(path.join(dist, "sitemap.xml"), sitemap);
console.log(`sitemap.xml: ${sitemapEntries.length} pages`);

await rm(ssrDir, { recursive: true, force: true });
