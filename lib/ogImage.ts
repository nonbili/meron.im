import type { Locale } from "./i18n";

export const OG_IMAGE_SIZE = { width: 1200, height: 630 };

/** The link preview image that scripts/og-images.ts generates for a post or a docs page. */
export const ogImagePath = (kind: "blog" | "docs", slug: string, locale: Locale) =>
  `/og/${kind}/${slug}/${locale}.jpg`;
