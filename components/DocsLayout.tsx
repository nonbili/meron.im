import type { ReactNode } from "react";
import { DocsSidebar } from "./DocsSidebar";
import { Footer } from "./Footer";
import { ImageLightbox } from "./ImageLightbox";
import { Nav } from "./Nav";
import { getDocSections } from "@/lib/docs";
import { Locale, defaultLocale, getTranslations, localizePath } from "@/lib/i18n";

export function DocsLayout({ locale = defaultLocale, children }: { locale?: Locale; children: ReactNode }) {
  const { t } = getTranslations(locale);
  const sections = getDocSections(locale).map((section) => ({
    title: section.title,
    links: section.pages.map((page) => ({
      href: localizePath(`/docs/${page.slug}`, locale),
      title: page.title,
    })),
  }));

  return (
    <>
      <Nav locale={locale} showLanguageSwitcher={true} wide />
      {/* Hiding overflow here would stop the sidebar and table of contents from sticking. */}
      <main className="min-h-screen bg-background text-foreground">
        <div className="mx-auto max-w-[88rem] px-5 sm:px-6 lg:flex lg:items-start">
          <DocsSidebar
            label={t("docs.eyebrow")}
            index={{ href: localizePath("/docs", locale), title: t("docs.allDocs") }}
            sections={sections}
            search={{
              label: t("docs.search"),
              noResults: t("docs.searchNoResults"),
              unavailable: t("docs.searchUnavailable"),
              close: t("docs.searchClose"),
            }}
          />
          <div className="min-w-0 flex-1 lg:ps-10 xl:ps-12">{children}</div>
        </div>
      </main>
      <Footer locale={locale} />
      <ImageLightbox />
    </>
  );
}
