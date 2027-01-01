"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, ChevronDown } from "lucide-react";

type SidebarLink = { href: string; title: string };
type SidebarProps = {
  label: string;
  index: SidebarLink;
  sections: { title: string; links: SidebarLink[] }[];
};

function SidebarLinks({ index, sections, pathname }: Omit<SidebarProps, "label"> & { pathname: string }) {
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

export function DocsSidebar({ label, index, sections }: SidebarProps) {
  // English pages are also served under /en, but links always point to the path without it.
  const pathname = usePathname().replace(/(\.html|\/)$/, "").replace(/^\/en(?=\/)/, "");
  const asideRef = useRef<HTMLElement>(null);

  // Bring the current page into view without scrolling the document.
  useEffect(() => {
    const aside = asideRef.current;
    const active = aside?.querySelector('[aria-current="page"]');
    if (!aside || !active) return;
    const view = aside.getBoundingClientRect();
    const link = active.getBoundingClientRect();
    if (link.top < view.top || link.bottom > view.bottom) {
      aside.scrollTop += link.top - view.top - view.height / 3;
    }
  }, [pathname]);

  return (
    <>
      {/* The key closes the menu after navigation, since the layout stays mounted. */}
      <details key={pathname} className="group mt-6 rounded-xl border border-border bg-card lg:hidden">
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

      <aside
        ref={asideRef}
        className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-64 shrink-0 overflow-y-auto overscroll-contain border-e border-border/60 py-8 pe-4 lg:block"
      >
        <nav aria-label={label}>
          <SidebarLinks index={index} sections={sections} pathname={pathname} />
        </nav>
      </aside>
    </>
  );
}
