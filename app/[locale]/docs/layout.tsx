import { notFound } from "next/navigation";
import { DocsLayout } from "@/components/DocsLayout";
import { Locale, locales } from "@/lib/i18n";

export default async function LocalizedDocsRouteLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!locales.includes(locale as Locale)) notFound();
  return <DocsLayout locale={locale as Locale}>{children}</DocsLayout>;
}
