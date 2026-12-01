import { notFound } from "next/navigation";
import { DocsPage } from "@/components/DocsPage";
import { Locale, locales } from "@/lib/i18n";
import { getDocSlugs, getDocPage, getDocMetadata } from "@/lib/docs";

type Params = { locale: string; slug: string };

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.flatMap((locale) => getDocSlugs().map((slug) => ({ locale, slug })));
}

function validateLocale(locale: string): Locale {
  if (!locales.includes(locale as Locale)) notFound();
  return locale as Locale;
}

export async function generateMetadata({ params }: { params: Promise<Params> }) {
  const { locale: inputLocale, slug } = await params;
  const locale = validateLocale(inputLocale);
  const doc = getDocPage(slug, locale);
  if (!doc) notFound();
  return getDocMetadata(doc, locale);
}

export default async function LocalizedDocRoutePage({ params }: { params: Promise<Params> }) {
  const { locale, slug } = await params;
  return <DocsPage slug={slug} locale={validateLocale(locale)} />;
}
