import { defaultLocale, getTranslations } from "@/lib/i18n";
import { getPageMetadata } from "@/lib/metadata";
import { TermsOfService } from "../[locale]/terms/page";

const { t } = getTranslations(defaultLocale);

export const metadata = getPageMetadata({
  path: "/terms",
  title: `${t("terms.title")}: Meron`,
  description: "The terms for using Meron, including its license and warranty disclaimer.",
});

export default function TermsPage() {
  return <TermsOfService locale={defaultLocale} />;
}
