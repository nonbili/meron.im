"use client";

import { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Heading } from "@/lib/headings";

// A heading counts as current once it is this close to the top, just below the site header.
const ACTIVE_OFFSET = 120;

function useActiveHeading(headings: readonly Heading[]): string | undefined {
  const [activeId, setActiveId] = useState<string>();

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const { scrollHeight } = document.documentElement;
      const atBottom = window.scrollY > 0 && window.innerHeight + window.scrollY >= scrollHeight - 2;
      const current = atBottom
        ? headings.at(-1)
        : headings.findLast(({ id }) => {
            const element = document.getElementById(id);
            return element && element.getBoundingClientRect().top <= ACTIVE_OFFSET;
          });
      setActiveId(current?.id);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [headings]);

  return activeId;
}

function TocLinks({ headings, activeId }: { headings: readonly Heading[]; activeId?: string }) {
  return (
    <ul className="border-s border-border text-sm">
      {headings.map(({ id, text, depth }) => (
        <li key={id}>
          <a
            href={`#${id}`}
            aria-current={id === activeId ? "location" : undefined}
            className={`-ms-px block border-s py-1 transition-colors ${depth === 3 ? "ps-7" : "ps-4"} ${
              id === activeId
                ? "border-accent font-medium text-accent"
                : "border-transparent text-muted hover:border-muted hover:text-foreground"
            }`}
          >
            {text}
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Pinned on the right on wide screens. */
export function DocsToc({ label, headings }: { label: string; headings: readonly Heading[] }) {
  const activeId = useActiveHeading(headings);

  return (
    <aside className="sticky top-16 hidden max-h-[calc(100dvh-4rem)] w-56 shrink-0 overflow-y-auto overscroll-contain py-10 xl:block">
      {headings.length > 0 && (
        <nav aria-label={label}>
          <p className="mb-3 text-sm font-semibold text-foreground">{label}</p>
          <TocLinks headings={headings} activeId={activeId} />
        </nav>
      )}
    </aside>
  );
}

/** Collapsed above the content where there is no room on the right. */
export function DocsInlineToc({ label, headings }: { label: string; headings: readonly Heading[] }) {
  if (headings.length === 0) return null;

  return (
    <details data-pagefind-ignore className="group mb-10 rounded-xl border border-border bg-card xl:hidden">
      <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-medium text-foreground [&::-webkit-details-marker]:hidden">
        {label}
        <ChevronDown
          size={16}
          aria-hidden="true"
          className="text-muted transition-transform duration-200 group-open:rotate-180"
        />
      </summary>
      <nav aria-label={label} className="border-t border-border/60 px-4 py-3">
        <TocLinks headings={headings} />
      </nav>
    </details>
  );
}
