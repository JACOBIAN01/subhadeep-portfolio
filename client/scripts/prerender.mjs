// Post-build step: writes dist/work/<slug>/index.html for each case study with
// its own <title>, description, canonical and social tags, plus a <noscript>
// summary, so crawlers and link previewers that don't run JS see real content.
// The React app still takes over in the browser. Also regenerates sitemap.xml.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { CASE_META, SITE } from "../src/data/caseMeta.js";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const template = readFileSync("dist/index.html", "utf8");
const setMeta = (html, attr, key, value) =>
  html.replace(
    new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")[^"]*(")`, "s"),
    (_, a, b) => `${a}${esc(value)}${b}`
  );

// Build date (UTC), used as the sitemap's lastmod.
const today = new Date().toISOString().slice(0, 10);

const PAGES = CASE_META.map((c) => ({ ...c, path: `work/${c.slug}`, img: `/og/${c.slug}.png` }));

for (const c of PAGES) {
  const url = `${SITE}/${c.path}`;
  const title = `${c.title} | Subhadeep Ghorai`;
  let html = template
    .replace(/<title>.*?<\/title>/s, () => `<title>${esc(title)}</title>`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, (_, a, b) => `${a}${url}${b}`);
  html = setMeta(html, "name", "description", c.description);
  html = setMeta(html, "property", "og:url", url);
  html = setMeta(html, "property", "og:title", title);
  html = setMeta(html, "property", "og:description", c.description);
  const img = `${SITE}${c.img}`;
  html = setMeta(html, "property", "og:image", img);
  html = setMeta(html, "name", "twitter:image", img);
  html = setMeta(html, "name", "twitter:title", title);
  html = setMeta(html, "name", "twitter:description", c.description);
  // Replacement text is passed as a function so "$" in the text stays literal.
  html = html.replace(
    '<div id="root"></div>',
    () => `<div id="root"></div>\n    <noscript><h1>${esc(c.title)}</h1><p>${esc(c.description)}</p><p><a href="${SITE}/">Subhadeep Ghorai: portfolio</a></p></noscript>`
  );
  mkdirSync(`dist/${c.path}`, { recursive: true });
  writeFileSync(`dist/${c.path}/index.html`, html);
}

const urls = [
  { loc: `${SITE}/`, priority: "1.0" },
  ...PAGES.map((c) => ({ loc: `${SITE}/${c.path}`, priority: "0.8" })),
];
writeFileSync(
  "dist/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    urls
      .map(
        (u) =>
          `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${u.priority}</priority>\n  </url>`
      )
      .join("\n") +
    `\n</urlset>\n`
);
console.log(`prerendered ${CASE_META.length} case studies + sitemap`);
