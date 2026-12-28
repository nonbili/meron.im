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


// Direct binary downloads. The `latest/download` path always resolves to the
// newest published release, so these never need bumping per version.
const DOWNLOAD_BASE = "https://github.com/nonbili/meron/releases/latest/download";

type DownloadLink = {
  label: string;
  file?: string;
  url?: string;
};

export const DOWNLOADS: Record<"macOS" | "Windows" | "Linux" | "Mobile", readonly DownloadLink[]> = {
  macOS: [
    { label: "App Store", url: "https://apps.apple.com/us/app/meron-mail/id6782740236" },
    { label: "Apple silicon (.dmg)", file: "meron-darwin-arm64.dmg" },
    { label: "Intel (.dmg)", file: "meron-darwin-amd64.dmg" },
  ],
  Windows: [
    { label: "Microsoft Store", url: "https://apps.microsoft.com/detail/9pcjrrdcwd7x" },
    { label: "Installer (.exe)", file: "meron-windows-amd64.exe" },
    { label: "Portable (.zip)", file: "meron-windows-amd64-portable.zip" },
  ],
  Linux: [
    { label: "Flathub", url: "https://flathub.org/apps/jp.nonbili.meron" },
    { label: "Snap", url: "https://snapcraft.io/meron" },
    { label: "AppImage", file: "meron-linux-amd64.AppImage" },
    { label: "Tarball (.tar.gz)", file: "meron-linux-amd64.tar.gz" },
    // A separate app, with releases of its own.
    { label: "Meron GNOME", url: `${GNOME_REPO_URL}/releases/latest` },
  ],
  Mobile: [
    { label: "App Store", url: "https://apps.apple.com/us/app/meron-mail/id6782740236" },
    { label: "Google Play", url: "https://play.google.com/store/apps/details?id=jp.nonbili.meron" },
    { label: "F-Droid", url: "https://f-droid.org/packages/jp.nonbili.meron/" },
  ],
};

export const downloadUrl = (file: string) => `${DOWNLOAD_BASE}/${file}`;
