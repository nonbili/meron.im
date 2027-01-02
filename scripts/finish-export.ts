// Runs after `vite build` to finish the static export in dist/client.
import fs from "node:fs";
import path from "node:path";
import { getBlogPosts } from "@/lib/blog";
import { getDocSlugs } from "@/lib/docs";
import { defaultLocale, locales, localizePath, textDirection } from "@/lib/i18n";
import { languageTag } from "@/lib/metadata";
import { generateRssFeed } from "@/lib/rss";
import { SITE_URL } from "@/lib/site";
import { generateOgImages } from "./og-images";
import { generateSearchIndex } from "./search-index";

const outDir = path.resolve(process.argv[2] ?? "dist/client");

function write(file: string, contents: string) {
  const target = path.join(outDir, file);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, contents);
}

// vinext's static export skips route handlers, so write the feeds that
// app/**/rss.xml and app/**/feed.xml serve in development.
for (const feed of ["/rss.xml", "/feed.xml"] as const) {
  write(feed, generateRssFeed(defaultLocale, feed));
  for (const locale of locales) {
    write(`${locale}${feed}`, generateRssFeed(locale, feed));
  }
}

// The root layout has no locale, so every page is exported as lang="en".
for (const locale of locales) {
  if (locale === defaultLocale) continue;
  const pages = fs.globSync([`${locale}.html`, `${locale}/**/*.html`], { cwd: outDir });
  if (pages.length === 0) throw new Error(`No exported pages for ${locale}`);
  for (const page of pages) {
    const html = fs.readFileSync(path.join(outDir, page), "utf8");
    const localized = html.replace(/<html lang="[^"]*"/, `<html lang="${languageTag(locale)}" dir="${textDirection(locale)}"`);
    if (localized === html) throw new Error(`${page}: could not set <html lang>`);
    write(page, localized);
  }
}

// The canonical URLs only: /en/* duplicates the unprefixed English pages. The
// pages carry their own hreflang links, so the sitemap does not repeat them.
const localizedPages: { path: string; lastmod?: string }[] = [
  ...["/", "/blog", "/docs", "/download", "/donate", "/privacy", "/terms"].map((path) => ({ path })),
  ...getDocSlugs().map((slug) => ({ path: `/docs/${slug}` })),
  ...getBlogPosts().map((post) => ({ path: `/blog/${post.slug}`, lastmod: post.publishedAt })),
];
const sitemapEntries = [
  { path: "/changelog" },
  ...locales.flatMap((locale) =>
    localizedPages.map((page) => ({ ...page, path: localizePath(page.path, locale) }))),
] as { path: string; lastmod?: string }[];
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries.map(({ path, lastmod }) =>
  `<url><loc>${new URL(path, SITE_URL).href}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}</url>`).join("\n")}
</urlset>
`);

// Link preview images and the docs search index exist only in the export, not in development.
const [imageCount, indexedCount] = await Promise.all([generateOgImages(outDir), generateSearchIndex(outDir)]);
console.log(`Generated ${imageCount} link preview images and indexed ${indexedCount} docs pages`);

// Keep vinext's build manifests out of the deployed assets.
write(".assetsignore", [".vite", "vinext-client-entry-manifest.json"].join("\n") + "\n");
