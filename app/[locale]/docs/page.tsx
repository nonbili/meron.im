import type { Metadata } from "next";
import { DocsIndex } from "@/components/DocsIndex";
import { Locale, locales } from "@/lib/i18n";

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata(
  props: { params: Promise<{ locale: string }> }
): Promise<Metadata> {
  const params = await props.params;
  const locale = (params.locale as Locale) || "en";

  return {
    title: "Docs: Meron",
    description:
      "Reference guides for getting the most out of Meron on desktop and mobile.",
    alternates: {
      canonical: `/${locale}/docs`,
    },
  };
}

export default async function LocalizedDocsIndexPage(
  props: { params: Promise<{ locale: string }> }
) {
  const params = await props.params;
  const locale = (params.locale as Locale) || "en";

  return <DocsIndex locale={locale} />;
}
