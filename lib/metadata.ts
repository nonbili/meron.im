import type { Metadata } from "next";
import { Locale, defaultLocale, getTranslations, locales, localizePath } from "./i18n";
import { OG_IMAGE_SIZE } from "./ogImage";
import { DOWNLOADS, GITHUB_URL, SITE_URL } from "./site";

// WhatsApp drops preview images over 600 KB, so this is a small JPEG crop of the Kanban screenshot.
const defaultImage = "/og.jpg";

/** The BCP 47 tag for a locale, as `lang` and `hreflang` need it: zh_Hans is zh-Hans. */
export const languageTag = (locale: Locale) => locale.replace("_", "-");

type PageMetadata = {
  /** Path without a locale prefix, such as "/docs". */
  path: string;
  locale?: Locale;
  title: string;
  description: string;
  /** Title for link previews, when it differs from the page title. */
  socialTitle?: string;
  /** Link preview image, at OG_IMAGE_SIZE. */
  image?: string;
  publishedTime?: string;
  type?: "website" | "article";
  /** Advertise the blog's RSS feed. */
  feed?: boolean;
  /** False for pages that exist only in English. */
  localized?: boolean;
};

export function getPageMetadata({
  path,
  locale = defaultLocale,
  title,
  description,
  socialTitle = title,
  image = defaultImage,
  publishedTime,
  type = "website",
  feed = false,
  localized = true,
}: PageMetadata): Metadata {
  // English is served both with and without /en; localizePath picks the unprefixed URL.
  const url = localizePath(path, locale);
  return {
    title,
    description,
    alternates: {
      canonical: url,
      ...(localized && {
        languages: {
          ...Object.fromEntries(locales.map((l) => [languageTag(l), localizePath(path, l)])),
          "x-default": path,
        },
      }),
      ...(feed && { types: { "application/rss+xml": localizePath("/feed.xml", locale) } }),
    },
    openGraph: {
      title: socialTitle,
      description,
      url,
      siteName: "Meron",
      images: [{ url: image, ...OG_IMAGE_SIZE }],
      ...(type === "article" ? { type, publishedTime } : { type }),
    },
    twitter: { card: "summary_large_image", title: socialTitle, description, images: [image] },
  };
}

export function getHomeMetadata(locale: Locale = defaultLocale): Metadata {
  const { t } = getTranslations(locale);
  return getPageMetadata({
    path: "/",
    locale,
    title: t("meta.title"),
    description: homeDescription(locale),
    feed: true,
  });
}

function homeDescription(locale: Locale) {
  const { t } = getTranslations(locale);
  return locale === defaultLocale
    ? "A free, open source email client for macOS, Windows, Linux, iOS, and Android. Read mail as conversations, sort it on a Kanban board, automate it with rules, and encrypt it with OpenPGP. Your mail stays on your device."
    : t("hero.subtitle");
}

export function getSoftwareJsonLd(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "Meron",
    description: homeDescription(locale),
    inLanguage: languageTag(locale),
    url: new URL(localizePath("/", locale), SITE_URL).href,
    image: new URL(defaultImage, SITE_URL).href,
    applicationCategory: "CommunicationApplication",
    operatingSystem: "macOS, Windows, Linux, iOS, Android",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    license: `${GITHUB_URL}/blob/main/LICENSE`,
    publisher: { "@type": "Organization", name: "Nonbili Inc." },
    sameAs: [
      GITHUB_URL,
      // The store pages, not the files.
      ...new Set(Object.values(DOWNLOADS).flat().map((download) => download.url)
        .filter((url) => !url.startsWith(GITHUB_URL))),
    ],
  };
}
