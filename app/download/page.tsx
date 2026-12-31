import { DownloadPage } from "@/components/DownloadPage";
import { defaultLocale, getTranslations } from "@/lib/i18n";
import { getPageMetadata } from "@/lib/metadata";

const { t } = getTranslations(defaultLocale);

export const metadata = getPageMetadata({
  path: "/download",
  title: t("hero.download"),
  description: t("download.subtitle"),
});

export default function DownloadRoutePage() {
  return <DownloadPage />;
}
