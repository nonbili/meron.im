import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { DownloadPicker, type PackageTab, type PlatformTab } from "@/components/DownloadPicker";
import { platforms } from "@/components/platforms";
import { Locale, defaultLocale, getTranslations, localizePath } from "@/lib/i18n";
import { languageTag } from "@/lib/metadata";
import { ANDROID_RELEASES_URL, DOWNLOADS, GNOME_DOWNLOADS, GNOME_REPO_URL, RELEASES_URL } from "@/lib/site";

export function DownloadPage({ locale = defaultLocale }: { locale?: Locale }) {
  const { t } = getTranslations(locale);

  const [flathub, snap, appImage, tarball] = DOWNLOADS.Linux;
  const linuxGuide = localizePath("/docs/linux-install", locale);
  const linuxPackages: PackageTab[] = [
    { id: "flatpak", name: "Flatpak", builds: [flathub], guideUrl: `${linuxGuide}#flatpak` },
    { id: "snap", name: "Snap", builds: [snap], guideUrl: `${linuxGuide}#snap` },
    { id: "appimage", name: "AppImage", builds: [appImage], guideUrl: `${linuxGuide}#appimage` },
    { id: "tarball", name: "Tarball", builds: [tarball], guideUrl: `${linuxGuide}#appimage` },
    {
      id: "meron-gnome",
      name: "Meron GNOME",
      builds: GNOME_DOWNLOADS,
      note: t("download.gnomeNote"),
      guideUrl: localizePath("/docs/meron-gnome", locale),
      track: "gnome",
      changelog: "gnome",
      releasesUrl: `${GNOME_REPO_URL}/releases`,
    },
  ];

  const tabs = platforms.map(({ id, name, builds, noteKey }): PlatformTab => {
    const mobile = id === "ios" || id === "android";
    const packages: PackageTab[] = id === "linux" ? linuxPackages : [{
      id: `${id}-downloads`,
      name,
      builds: id === "android" ? [...builds, { label: "APK", url: ANDROID_RELEASES_URL }] : builds,
    }];
    return {
      id,
      name,
      note: noteKey && t(noteKey),
      // iOS releases are not on GitHub, so there is no version or link to show.
      track: id === "ios" ? undefined : id === "android" ? "android" : "desktop",
      changelog: mobile ? "mobile" : "desktop",
      releasesUrl: id === "ios" ? undefined : id === "android" ? ANDROID_RELEASES_URL : RELEASES_URL,
      packages,
    };
  });

  return (
    <>
      <Nav locale={locale} />
      <main className="relative min-h-screen bg-background text-foreground">
        <div className="absolute top-0 left-1/2 -z-10 h-[500px] w-full max-w-7xl -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,var(--hero-glow),transparent_60%)] opacity-70" />
        <div className="mx-auto max-w-4xl px-5 py-20 md:py-28">
          <header className="mb-12">
            <h1 className="text-balance text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
              {t("hero.download")}
            </h1>
            <p className="mt-5 max-w-2xl text-pretty text-lg leading-relaxed text-muted">
              {t("download.subtitle")}
            </p>
          </header>
          <DownloadPicker
            platforms={tabs}
            language={languageTag(locale)}
            labels={{
              platforms: t("nav.download"),
              download: t("nav.download"),
              changelog: t("releases.changelog"),
              guide: t("download.guide"),
              copy: t("download.copy"),
              copied: t("download.copied"),
            }}
          />
        </div>
      </main>
      <Footer locale={locale} />
    </>
  );
}
