import Image from "next/image";
import { Locale, getTranslations, localizePath } from "@/lib/i18n";
import { DownloadTabs } from "./DownloadTabs";
import { platforms } from "./platforms";

export function Download({ locale = "en" }: { locale?: Locale }) {
  const { t } = getTranslations(locale);

  return (
    <section id="download" className="relative overflow-hidden border-t border-border/80">
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: "radial-gradient(60% 90% at 50% 100%, var(--hero-glow) 0%, transparent 100%)" }}
      />
      <div className="mx-auto max-w-4xl px-5 py-24 text-center md:py-28">
        <Image src="/meron.png" alt="" width={72} height={72} className="mx-auto rounded-2xl" />
        <h2 className="mt-6 text-balance text-4xl font-bold tracking-tight text-foreground md:text-5xl">
          {t("download.title")}
        </h2>
        <p className="mx-auto mb-10 mt-4 max-w-xl text-pretty text-base text-muted sm:text-[17px]">
          {t("download.subtitle")}
        </p>
        <DownloadTabs
          platforms={platforms.map(({ id, name, builds }) => ({
            id,
            name,
            builds,
            otherApp: id === "linux" ? { id: "meron-gnome", name: "Meron GNOME" } : undefined,
          }))}
          pageUrl={localizePath("/download", locale)}
          labels={{
            platforms: t("nav.download"),
            all: t("download.allOptions"),
            copy: t("download.copy"),
            copied: t("download.copied"),
          }}
        />
      </div>
    </section>
  );
}
