import { DonatePage } from "@/components/DonatePage";
import { defaultLocale, getTranslations } from "@/lib/i18n";
import { getPageMetadata } from "@/lib/metadata";

const { t } = getTranslations(defaultLocale);

export const metadata = getPageMetadata({
  path: "/donate",
  title: `${t("donate.title")}: Meron`,
  description: t("donate.intro"),
});

export default function DonateRoutePage() {
  return <DonatePage />;
}
