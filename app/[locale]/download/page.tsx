import type { Metadata } from "next";
import { DownloadPage } from "@/components/DownloadPage";
import { Locale, getTranslations, locales } from "@/lib/i18n";
import { getPageMetadata } from "@/lib/metadata";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata(
  props: { params: Promise<{ locale: string }> }
): Promise<Metadata> {
  const { locale } = await props.params;
  const { t } = getTranslations(locale as Locale);
  return getPageMetadata({
    path: "/download",
    locale: locale as Locale,
    title: t("hero.download"),
    description: t("download.subtitle"),
  });
}

export default async function LocalizedDownloadPage(
  props: { params: Promise<{ locale: string }> }
) {
  const { locale } = await props.params;
  return <DownloadPage locale={locale as Locale} />;
}
