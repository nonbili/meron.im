// Runs after `vite build` to finish the static export in dist/client.
import fs from "node:fs";
import path from "node:path";
import { generateRssFeed } from "@/lib/rss";
import { defaultLocale, locales } from "@/lib/i18n";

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

// Keep vinext's build manifests out of the deployed assets.
write(".assetsignore", [".vite", "vinext-client-entry-manifest.json"].join("\n") + "\n");
