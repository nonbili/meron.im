import type { Metadata } from "next";
import { DocsIndex } from "@/components/DocsIndex";
import { Locale, getTranslations, locales } from "@/lib/i18n";
import { getPageMetadata } from "@/lib/metadata";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata(
  props: { params: Promise<{ locale: string }> }
): Promise<Metadata> {
  const params = await props.params;
  const locale = (params.locale as Locale) || "en";
  const { t } = getTranslations(locale);

  return getPageMetadata({
    path: "/docs",
    locale,
    title: `${t("nav.docs")}: Meron`,
    description: t("docs.subtitle"),
  });
}

export default async function LocalizedDocsIndexPage(
  props: { params: Promise<{ locale: string }> }
) {
  const params = await props.params;
  const locale = (params.locale as Locale) || "en";

  return <DocsIndex locale={locale} />;
}
