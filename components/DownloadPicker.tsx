"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Download, ExternalLink } from "lucide-react";
import { CopyCommand } from "./CopyCommand";
import { Panel, Tabs } from "./Tabs";
import { detectPlatform } from "@/lib/detectPlatform";
import {
  fetchChangelogReleases, latestReleases,
  type LatestReleases, type ReleasePlatform, type ReleaseTrack,
} from "@/lib/changelog";
import { isFile, type DownloadLink } from "@/lib/site";

/** One way to get Meron on a platform, such as the Flatpak on Linux. */
export type PackageTab = {
  /** Also the URL hash that opens it. */
  id: string;
  name: string;
  builds: readonly DownloadLink[];
  note?: string;
  guideUrl?: string;
  /** For an app with releases of its own. */
  track?: ReleaseTrack;
  changelog?: ReleasePlatform;
  releasesUrl?: string;
};

export type PlatformTab = {
  id: string;
  name: string;
  note?: string;
  /** The app whose version to show, if it is known. */
  track?: ReleaseTrack;
  changelog: ReleasePlatform;
  /** Its releases on GitHub, with older versions and other files. */
  releasesUrl?: string;
  /** Shown as tabs when there is more than one. */
  packages: PackageTab[];
};

type Labels = { platforms: string; download: string; changelog: string; guide: string; copy: string; copied: string };

function Build({ build: { label, url, arch, command }, labels }: { build: DownloadLink; labels: Labels }) {
  const Icon = isFile(url) ? Download : ExternalLink;
  return (
    <li className="rounded-2xl border border-border bg-card p-4 sm:p-5">
      <div className="flex items-center gap-4">
        <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3">
          <span className="font-semibold text-foreground">{label}</span>
          {arch && <span dir="ltr" className="text-sm text-muted">{arch}</span>}
        </span>
        <a
          href={url}
          aria-label={`${labels.download}: ${label}`}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-accent px-3.5 py-2 text-sm font-medium text-accent-foreground transition hover:brightness-110 active:scale-[0.98]"
        >
          {labels.download}
          <Icon size={15} aria-hidden="true" />
        </a>
      </div>
      {command && (
        <div className="mt-4">
          <CopyCommand command={command} copyLabel={labels.copy} copiedLabel={labels.copied} />
        </div>
      )}
    </li>
  );
}

function PackageContent({ item, labels }: { item: PackageTab; labels: Labels }) {
  return (
    <>
      {item.note && <p className="mb-5 text-pretty text-muted">{item.note}</p>}
      <ul className="space-y-3">
        {item.builds.map((build) => <Build key={build.url} build={build} labels={labels} />)}
      </ul>
      {item.guideUrl && (
        <a
          href={item.guideUrl}
          className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline hover:underline-offset-4"
        >
          {labels.guide}
          <ArrowRight size={14} aria-hidden="true" className="rtl:-scale-x-100" />
        </a>
      )}
    </>
  );
}

export function DownloadPicker({ platforms, language, labels }: {
  platforms: PlatformTab[];
  language: string;
  labels: Labels;
}) {
  const [platformId, setPlatformId] = useState(platforms[0].id);
  const [packageIds, setPackageIds] = useState<Record<string, string>>({});
  const [releases, setReleases] = useState<LatestReleases>({});

  useEffect(() => {
    /** Open the tab that the URL hash names. */
    function openHash() {
      const hash = window.location.hash.slice(1);
      const platform = platforms.find(({ id, packages }) => id === hash || packages.some((item) => item.id === hash));
      if (!platform) return false;
      setPlatformId(platform.id);
      if (platform.id !== hash) setPackageIds((ids) => ({ ...ids, [platform.id]: hash }));
      return true;
    }

    if (!openHash()) {
      const detected = detectPlatform();
      if (detected) setPlatformId(detected);
    }
    window.addEventListener("hashchange", openHash);
    return () => window.removeEventListener("hashchange", openHash);
  }, [platforms]);

  // Only in the browser: a build renders this page for every language, which
  // would use up GitHub's rate limit.
  useEffect(() => {
    const controller = new AbortController();
    fetchChangelogReleases({ maxPages: 1, signal: controller.signal })
      .then((live) => setReleases(latestReleases(live)))
      .catch(() => {
        // The page works without the versions.
      });
    return () => controller.abort();
  }, []);

  const setHash = (id: string) => window.history.replaceState(window.history.state, "", `#${id}`);
  const packageOf = (platform: PlatformTab) =>
    platform.packages.find(({ id }) => id === packageIds[platform.id]) ?? platform.packages[0];

  const platform = platforms.find(({ id }) => id === platformId)!;
  const selectedPackage = packageOf(platform);
  const track = selectedPackage.track ?? platform.track;
  const release = track && releases[track];
  const releasesUrl = selectedPackage.releasesUrl ?? platform.releasesUrl;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <Tabs
          label={labels.platforms}
          items={platforms}
          selected={platformId}
          onSelect={(id) => {
            setPlatformId(id);
            setHash(id);
          }}
          variant="pill"
        />
        <p className="flex flex-wrap items-center gap-x-2 text-sm text-muted">
          {release && (
            <>
              <span className="font-semibold text-foreground">{release.version}</span>
              <span aria-hidden="true">·</span>
              <time dateTime={release.publishedAt}>
                {new Intl.DateTimeFormat(language, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" })
                  .format(new Date(release.publishedAt))}
              </time>
              <span aria-hidden="true">·</span>
            </>
          )}
          <a
            href={`/changelog?platform=${selectedPackage.changelog ?? platform.changelog}`}
            className="text-accent underline decoration-accent/35 underline-offset-4 hover:decoration-accent"
          >
            {labels.changelog}
          </a>
          {releasesUrl && (
            <>
              <span aria-hidden="true">·</span>
              <a
                href={releasesUrl}
                className="text-accent underline decoration-accent/35 underline-offset-4 hover:decoration-accent"
              >
                GitHub
              </a>
            </>
          )}
        </p>
      </div>

      {platforms.map((item) => (
        <Panel key={item.id} id={item.id} active={item.id === platformId} className="mt-8">
          {item.note && <p className="mb-5 text-muted">{item.note}</p>}
          {item.packages.length === 1 ? (
            <PackageContent item={item.packages[0]} labels={labels} />
          ) : (
            <>
              <Tabs
                label={item.name}
                items={item.packages}
                selected={packageOf(item).id}
                onSelect={(id) => {
                  setPackageIds((ids) => ({ ...ids, [item.id]: id }));
                  setHash(id);
                }}
                variant="underline"
              />
              {item.packages.map((entry) => (
                <Panel key={entry.id} id={entry.id} active={entry.id === packageOf(item).id} className="pt-6">
                  <PackageContent item={entry} labels={labels} />
                </Panel>
              ))}
            </>
          )}
        </Panel>
      ))}
    </div>
  );
}
