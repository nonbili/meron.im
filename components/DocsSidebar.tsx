import Link from "next/link";
import { BookOpen, ChevronDown } from "lucide-react";
import { DocSection } from "@/lib/docs";
import { Locale, getTranslations, localizePath } from "@/lib/i18n";

function SidebarLinks({
  sections,
  currentSlug,
  locale,
}: {
  sections: readonly DocSection[];
  currentSlug: string;
  locale: Locale;
}) {
  return (
    <div className="space-y-6">
      {sections.map((section) => (
        <div key={section.title}>
          <p className="mb-2 px-2.5 text-xs font-semibold uppercase tracking-wider text-muted">
            {section.title}
          </p>
          <ul className="space-y-1">
            {section.pages.map((page) => {
              const active = page.slug === currentSlug;
              return (
                <li key={page.slug}>
                  <Link
                    href={localizePath(`/docs/${page.slug}`, locale)}
                    aria-current={active ? "page" : undefined}
                    className={`block rounded-lg px-2.5 py-1.5 text-sm transition-colors ${
                      active
                        ? "bg-accent/10 font-semibold text-accent"
                        : "font-medium text-muted hover:bg-background-subtle hover:text-foreground"
                    }`}
                  >
                    {page.title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function DocsSidebar({
  sections,
  currentSlug,
  locale,
}: {
  sections: readonly DocSection[];
  currentSlug: string;
  locale: Locale;
}) {
  const { t } = getTranslations(locale);
  const docsLabel = t("docs.eyebrow");

  return (
    <>
      <div className="mb-8 lg:hidden">
        <details className="group rounded-xl border border-border bg-card/80">
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-medium text-foreground [&::-webkit-details-marker]:hidden">
            <span className="inline-flex items-center gap-2">
              <BookOpen size={15} aria-hidden="true" className="text-accent" />
              {docsLabel}
            </span>
            <ChevronDown
              size={16}
              aria-hidden="true"
              className="text-muted transition-transform duration-200 group-open:rotate-180"
            />
          </summary>
          <nav
            aria-label={docsLabel}
            className="border-t border-border/60 px-3 py-3"
          >
            <SidebarLinks sections={sections} currentSlug={currentSlug} locale={locale} />
          </nav>
        </details>
      </div>

      <aside className="hidden w-60 shrink-0 lg:sticky lg:top-24 lg:block">
        <nav aria-label={docsLabel}>
          <SidebarLinks sections={sections} currentSlug={currentSlug} locale={locale} />
        </nav>
      </aside>
    </>
  );
}
