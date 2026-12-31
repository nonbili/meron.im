"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Download, ExternalLink } from "lucide-react";
import { CopyCommand } from "./CopyCommand";
import { Panel, Tabs } from "./Tabs";
import { detectPlatform } from "@/lib/detectPlatform";
import { isFile, type DownloadLink } from "@/lib/site";

const buttonClass = "flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition active:scale-[0.98]";
const secondaryClass = "bg-card text-foreground ring-1 ring-inset ring-border hover:ring-foreground/25";

/** The homepage's downloads: one platform at a time, starting with the visitor's own. */
export function DownloadTabs({ platforms, pageUrl, labels }: {
  platforms: {
    id: string;
    name: string;
    builds: readonly DownloadLink[];
    /** Another app for the platform, with a tab of its own on the download page. */
    otherApp?: { id: string; name: string };
  }[];
  /** The download page, which has every option. */
  pageUrl: string;
  labels: { platforms: string; all: string; copy: string; copied: string };
}) {
  const [selected, setSelected] = useState(platforms[0].id);

  useEffect(() => {
    const detected = detectPlatform();
    if (detected) setSelected(detected);
  }, []);

  return (
    <div className="flex flex-col items-center">
      <Tabs label={labels.platforms} items={platforms} selected={selected} onSelect={setSelected} variant="pill" />

      {/* Tall enough for Linux, so that switching does not move the page. */}
      <div className="mt-8 w-full sm:min-h-[7.5rem]">
        {platforms.map(({ id, builds, otherApp }) => (
          <Panel key={id} id={id} active={id === selected} className="">
            <ul className="flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap">
              {builds.map(({ label, url }, index) => {
                const Icon = isFile(url) ? Download : ExternalLink;
                return (
                  <li key={url}>
                    <a
                      href={url}
                      className={`${buttonClass} ${
                        index === 0
                          ? "bg-accent text-accent-foreground shadow-lg shadow-accent/20 hover:brightness-110"
                          : secondaryClass
                      }`}
                    >
                      {label}
                      <Icon size={16} aria-hidden="true" className={index === 0 ? undefined : "text-muted"} />
                    </a>
                  </li>
                );
              })}
              {otherApp && (
                <li>
                  <a href={`${pageUrl}#${otherApp.id}`} className={`${buttonClass} ${secondaryClass}`}>
                    {otherApp.name}
                    <ArrowRight size={16} aria-hidden="true" className="text-muted rtl:-scale-x-100" />
                  </a>
                </li>
              )}
            </ul>
            {builds[0].command && (
              <div className="mx-auto mt-5 max-w-md text-start">
                <CopyCommand command={builds[0].command} copyLabel={labels.copy} copiedLabel={labels.copied} />
              </div>
            )}
          </Panel>
        ))}
      </div>

      <a
        href={`${pageUrl}#${selected}`}
        className="mt-8 inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline hover:underline-offset-4"
      >
        {labels.all}
        <ArrowRight size={15} aria-hidden="true" className="rtl:-scale-x-100" />
      </a>
    </div>
  );
}
