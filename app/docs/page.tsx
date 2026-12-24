import { DocsIndex } from "@/components/DocsIndex";
import { defaultLocale, getTranslations } from "@/lib/i18n";
import { getPageMetadata } from "@/lib/metadata";

const { t } = getTranslations(defaultLocale);

export const metadata = getPageMetadata({
  path: "/docs",
  title: `${t("nav.docs")}: Meron`,
  description: t("docs.subtitle"),
});

export default function DocsIndexPage() {
  return <DocsIndex locale="en" />;
}
