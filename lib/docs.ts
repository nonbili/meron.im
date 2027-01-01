import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { cache } from "react";
import type { Metadata } from "next";
import { Locale, defaultLocale, getTranslations } from "./i18n";
import { getPageMetadata } from "./metadata";
import { ogImagePath } from "./ogImage";

export type DocPage = {
  slug: string;
  title: string;
  summary: string;
  section: string;
  order: number;
};

export type DocSection = {
  title: string;
  pages: DocPage[];
};

const contentDirectory = path.join(process.cwd(), "content/docs");

// Sections shown first and last, by their English name. The rest follow alphabetically in between.
const leadingSections = ["Accounts", "Mail", "Calendar and tasks", "Mobile", "AI assistants", "Self-hosting"];
const trailingSections = ["Community", "About"];

function compareSections(a: string, b: string): number {
  const rank = (section: string) => {
    const leading = leadingSections.indexOf(section);
    if (leading !== -1) return leading;
    const trailing = trailingSections.indexOf(section);
    return trailing === -1 ? leadingSections.length : leadingSections.length + 1 + trailing;
  };
  return rank(a) - rank(b) || a.localeCompare(b);
}

export function getDocSlugs(): string[] {
  if (!fs.existsSync(contentDirectory)) return [];
  return fs.readdirSync(contentDirectory, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && fs.existsSync(path.join(contentDirectory, entry.name, `${defaultLocale}.mdx`)))
    .map((entry) => entry.name);
}

const readDoc = cache((slug: string, locale: Locale) => {
  // Only read discovered docs; route parameters never become arbitrary file paths.
  if (!getDocSlugs().includes(slug)) return undefined;
  const translatedPath = path.join(contentDirectory, slug, `${locale}.mdx`);
  const filename = fs.existsSync(translatedPath)
    ? translatedPath
    : path.join(contentDirectory, slug, `${defaultLocale}.mdx`);
  const { data, content } = matter(fs.readFileSync(filename, "utf8"));
  const required = ["title", "summary", "section"];
  for (const key of required) {
    if (typeof data[key] !== "string" || !data[key].trim()) {
      throw new Error(`${filename}: frontmatter requires a nonempty ${key}`);
    }
  }
  if (typeof data.order !== "number" || !Number.isFinite(data.order)) {
    throw new Error(`${filename}: frontmatter requires a numeric order`);
  }
  if (data.slug !== undefined && data.slug !== slug) {
    throw new Error(`${filename}: slug must match its directory name`);
  }
  const doc: DocPage = {
    slug,
    title: data.title,
    summary: data.summary,
    section: data.section,
    order: data.order,
  };
  return { doc, source: content, file: path.relative(process.cwd(), filename) };
});

export function getDocSource(slug: string, locale: Locale = defaultLocale) {
  return readDoc(slug, locale);
}

export function getDocPage(slug: string, locale: Locale = defaultLocale): DocPage | undefined {
  return readDoc(slug, locale)?.doc;
}

export function getDocPages(locale: Locale = defaultLocale): readonly DocPage[] {
  // Compare English section names, so every language shows the same order.
  const englishSection = (doc: DocPage) => readDoc(doc.slug, defaultLocale)!.doc.section;
  return getDocSlugs()
    .map((slug) => readDoc(slug, locale)!.doc)
    .sort((a, b) => compareSections(englishSection(a), englishSection(b)) || a.order - b.order || a.title.localeCompare(b.title));
}

export function getDocSections(locale: Locale = defaultLocale): readonly DocSection[] {
  // Group by English section name, so a page not translated yet stays with its section.
  const groups = new Map<string, DocSection>();
  for (const page of getDocPages(locale)) {
    const section = readDoc(page.slug, defaultLocale)!.doc.section;
    const group = groups.get(section) ?? { title: page.section, pages: [] };
    // Prefer a translated title over an untranslated page's English one.
    if (group.title === section) group.title = page.section;
    group.pages.push(page);
    groups.set(section, group);
  }
  return Array.from(groups.values());
}

export function getDocMetadata(doc: DocPage, locale?: Locale): Metadata {
  const { t } = getTranslations(locale ?? defaultLocale);
  return getPageMetadata({
    path: `/docs/${doc.slug}`,
    locale,
    title: `${doc.title}: Meron ${t("nav.docs")}`,
    socialTitle: doc.title,
    description: doc.summary,
    image: ogImagePath("docs", doc.slug, locale ?? defaultLocale),
    type: "article",
  });
}
