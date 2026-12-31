export const SITE_URL = "https://meron.im";
export const GITHUB_URL = "https://github.com/nonbili/meron";
export const SITE_REPO_URL = "https://github.com/nonbili/meron.im";
export const RELEASES_URL = "https://github.com/nonbili/meron/releases";
export const GNOME_REPO_URL = "https://github.com/nonbili/meron-lab";
export const CONTACT_EMAIL = "hi@meron.im";

type DonateLink = {
  label: string;
  url: string;
  kind: "sponsor" | "payment";
  /** Translation key for how often the service can take a donation. */
  frequency: "donate.monthlyOrOnce" | "donate.monthly" | "donate.once";
};

// The same links, in the same order, as the app's About dialog
// (meron-core/src/app/constants.json). Keep public/funding.json in step.
export const DONATE_LINKS: readonly DonateLink[] = [
  { label: "GitHub Sponsors", url: "https://github.com/sponsors/rnons", kind: "sponsor", frequency: "donate.monthlyOrOnce" },
  { label: "Liberapay", url: "https://liberapay.com/rnons", kind: "sponsor", frequency: "donate.monthly" },
  { label: "PayPal", url: "https://paypal.me/nonbili", kind: "payment", frequency: "donate.once" },
  { label: "Stripe", url: "https://donate.stripe.com/dRm8wP0PJ94K4F9a9P48003", kind: "payment", frequency: "donate.once" },
];


export type DownloadLink = {
  label: string;
  url: string;
  /** The processors it runs on, where a platform's packages differ. */
  arch?: string;
  /** Installs it, or runs the downloaded file, from a terminal. */
  command?: string;
};

// The `latest/download` path always resolves to the newest published release,
// so these never need bumping per version.
const latest = (repo: string, file: string) => `${repo}/releases/latest/download/${file}`;

const runAppImage = (file: string) => `chmod +x ${file}\n./${file}`;

const APP_STORE: DownloadLink = { label: "App Store", url: "https://apps.apple.com/us/app/meron-mail/id6782740236" };

/** The first link of each platform is the one to recommend. */
export const DOWNLOADS = {
  macOS: [
    APP_STORE,
    { label: "Apple silicon (.dmg)", url: latest(GITHUB_URL, "meron-darwin-arm64.dmg") },
    { label: "Intel (.dmg)", url: latest(GITHUB_URL, "meron-darwin-amd64.dmg") },
  ],
  Windows: [
    { label: "Microsoft Store", url: "https://apps.microsoft.com/detail/9pcjrrdcwd7x" },
    { label: "Installer (.exe)", url: latest(GITHUB_URL, "meron-windows-amd64.exe") },
    { label: "Portable (.zip)", url: latest(GITHUB_URL, "meron-windows-amd64-portable.zip") },
  ],
  Linux: [
    {
      label: "Flathub",
      url: "https://flathub.org/apps/jp.nonbili.meron",
      arch: "x86_64, ARM64",
      command: "flatpak install flathub jp.nonbili.meron",
    },
    { label: "Snap", url: "https://snapcraft.io/meron", arch: "x86_64", command: "sudo snap install meron" },
    { label: "AppImage", url: latest(GITHUB_URL, "meron-linux-amd64.AppImage"), arch: "x86_64", command: runAppImage("meron-linux-amd64.AppImage") },
    { label: "Tarball (.tar.gz)", url: latest(GITHUB_URL, "meron-linux-amd64.tar.gz"), arch: "x86_64", command: "tar -xzf meron-linux-amd64.tar.gz\n./meron" },
  ],
  iOS: [APP_STORE],
  Android: [
    { label: "Google Play", url: "https://play.google.com/store/apps/details?id=jp.nonbili.meron" },
    { label: "F-Droid", url: "https://f-droid.org/packages/jp.nonbili.meron/" },
  ],
} satisfies Record<string, readonly DownloadLink[]>;

/** Android releases on GitHub, which hold the APKs. Their file names carry the version, so none has a lasting link. */
export const ANDROID_RELEASES_URL = `${RELEASES_URL}?q=android%2F`;

const GNOME_FLATPAK_URL = "https://flatpak.meron.im/meron-gnome.flatpakref";

/** Meron GNOME is a separate app, with releases of its own. */
export const GNOME_DOWNLOADS: readonly DownloadLink[] = [
  {
    label: "Flatpak",
    url: GNOME_FLATPAK_URL,
    arch: "x86_64, ARM64",
    command: `flatpak install --user ${GNOME_FLATPAK_URL}`,
  },
  { label: "AppImage", url: latest(GNOME_REPO_URL, "meron-gnome-linux-amd64.AppImage"), arch: "x86_64" },
  { label: "Tarball (.tar.gz)", url: latest(GNOME_REPO_URL, "meron-gnome-linux-amd64.tar.gz"), arch: "x86_64" },
];

/** Whether a link gets a file, rather than opening a store page. */
export const isFile = (url: string) => url.includes("/releases/latest/download/") || url.endsWith(".flatpakref");
