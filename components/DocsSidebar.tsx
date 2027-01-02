"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ChevronDown } from "lucide-react";
import { DocsSearchButton, DocsSearchDialog, type DocsSearchStrings } from "./DocsSearch";

type SidebarLink = { href: string; title: string };
type SidebarProps = {
  label: string;
  index: SidebarLink;
  sections: { title: string; links: SidebarLink[] }[];
  search: DocsSearchStrings;
};

function SidebarLinks({ index, sections, pathname }: Omit<SidebarProps, "label" | "search"> & { pathname: string }) {
  const renderLink = ({ href, title }: SidebarLink) => {
    const active = href === pathname;
    return (
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={`block rounded-lg px-2.5 py-1.5 text-sm transition-colors ${
          active
            ? "bg-accent/10 font-semibold text-accent"
            : "font-medium text-muted hover:bg-background-subtle hover:text-foreground"
        }`}
      >
        {title}
      </Link>
    );
  };

  return (
    <div className="space-y-6">
      {renderLink(index)}
      {sections.map((section) => (
        <div key={section.title}>
          <p className="mb-1.5 px-2.5 text-sm font-semibold text-foreground">{section.title}</p>
          <ul className="space-y-0.5">
            {section.links.map((link) => (
              <li key={link.href}>{renderLink(link)}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function DocsSidebar({ label, index, sections, search }: SidebarProps) {
  // English pages are also served under /en, but links always point to the path without it.
  const pathname = usePathname().replace(/(\.html|\/)$/, "").replace(/^\/en(?=\/)/, "");
  const scrollRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDialogElement>(null);
  const openSearch = () => searchRef.current?.showModal();

  // Bring the current page into view without scrolling the document.
  useEffect(() => {
    const scroller = scrollRef.current;
    const active = scroller?.querySelector('[aria-current="page"]');
    if (!scroller || !active) return;
    const view = scroller.getBoundingClientRect();
    const link = active.getBoundingClientRect();
    if (link.top < view.top || link.bottom > view.bottom) {
      scroller.scrollTop += link.top - view.top - view.height / 3;
    }
  }, [pathname]);

  return (
    <>
      <DocsSearchDialog dialogRef={searchRef} strings={search} />
      <DocsSearchButton label={search.label} onClick={openSearch} className="mt-6 lg:hidden" />

      {/* The key closes the menu after navigation, since the layout stays mounted. */}
      <details key={pathname} className="group mt-3 rounded-xl border border-border bg-card lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-medium text-foreground [&::-webkit-details-marker]:hidden">
          <span className="inline-flex items-center gap-2">
            <BookOpen size={15} aria-hidden="true" className="text-accent" />
            {label}
          </span>
          <ChevronDown
            size={16}
            aria-hidden="true"
            className="text-muted transition-transform duration-200 group-open:rotate-180"
          />
        </summary>
        <nav aria-label={label} className="border-t border-border/60 px-3 py-3">
          <SidebarLinks index={index} sections={sections} pathname={pathname} />
        </nav>
      </details>

      <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-64 shrink-0 flex-col border-e border-border/60 pt-8 lg:flex">
        <div className="pb-4 pe-4">
          <DocsSearchButton label={search.label} onClick={openSearch} />
        </div>
        <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-8 pe-4">
          <nav aria-label={label}>
            <SidebarLinks index={index} sections={sections} pathname={pathname} />
          </nav>
        </div>
      </aside>
    </>
  );
}
