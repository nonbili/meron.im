import fs from "node:fs";
import path from "node:path";
import { close, createIndex } from "pagefind";
import { getDocSlugs } from "@/lib/docs";
import { locales, localizePath } from "@/lib/i18n";

// Pagefind also ships ready-made interfaces, which components/DocsSearch.tsx replaces.
const UNUSED_FILE = /^pagefind-(ui|modular-ui|component-ui|highlight)\./;

/**
 * Pagefind links a result to a heading only if the heading itself has an id, but
 * `<PostSection id>` keeps the id on the section. Move it to the heading in the indexed copy.
 */
function moveSectionIds(html: string) {
  return html.replace(
    /(<section\b[^>]*?) id="([^"]*)"([^>]*>)(<h[23]\b)(?![^>]* id=)/g,
    '$1$3$4 id="$2"',
  );
}

/** Indexes the exported docs by language into `/pagefind`. Returns the number of pages. */
export async function generateSearchIndex(outDir: string): Promise<number> {
  const { index, errors } = await createIndex();
  if (!index) throw new Error(`Pagefind: ${errors.join(", ")}`);

  try {
    // localizePath gives English pages their unprefixed URL, so the /en copies are left out.
    const urls = locales.flatMap((locale) => getDocSlugs().map((slug) => localizePath(`/docs/${slug}`, locale)));
    await Promise.all(urls.map(async (url) => {
      const html = fs.readFileSync(path.join(outDir, `${url}.html`), "utf8");
      if (!html.includes("data-pagefind-body")) throw new Error(`${url}: no data-pagefind-body`);
      const result = await index.addHTMLFile({ url, content: moveSectionIds(html) });
      if (result.errors.length > 0) throw new Error(`${url}: ${result.errors.join(", ")}`);
    }));

    const output = await index.getFiles();
    if (output.errors.length > 0) throw new Error(`Pagefind: ${output.errors.join(", ")}`);
    const searchDir = path.join(outDir, "pagefind");
    fs.rmSync(searchDir, { recursive: true, force: true });
    for (const file of output.files) {
      if (UNUSED_FILE.test(file.path)) continue;
      const target = path.join(searchDir, file.path);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, file.content);
    }
    return urls.length;
  } finally {
    await close();
  }
}
