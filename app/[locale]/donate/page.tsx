import type { Metadata } from "next";
import { DonatePage } from "@/components/DonatePage";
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
    path: "/donate",
    locale: locale as Locale,
    title: `${t("donate.title")}: Meron`,
    description: t("donate.intro"),
  });
}

export default async function LocalizedDonatePage(
  props: { params: Promise<{ locale: string }> }
) {
  const { locale } = await props.params;
  return <DonatePage locale={locale as Locale} />;
}
