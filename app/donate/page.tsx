import type { Metadata } from "next";
import { DonatePage } from "@/components/DonatePage";
import { defaultLocale, getTranslations } from "@/lib/i18n";

const { t } = getTranslations(defaultLocale);

export const metadata: Metadata = {
  title: `${t("donate.title")}: Meron`,
  description: t("donate.intro"),
  alternates: { canonical: "/donate" },
};

export default function DonateRoutePage() {
  return <DonatePage />;
}
