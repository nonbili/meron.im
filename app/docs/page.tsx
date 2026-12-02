import type { Metadata } from "next";
import { DocsIndex } from "@/components/DocsIndex";
import { defaultLocale, getTranslations } from "@/lib/i18n";

const { t } = getTranslations(defaultLocale);

export const metadata: Metadata = {
  title: `${t("nav.docs")}: Meron`,
  description: t("docs.subtitle"),
  alternates: {
    canonical: "/docs",
  },
};

export default function DocsIndexPage() {
  return <DocsIndex locale="en" />;
}
