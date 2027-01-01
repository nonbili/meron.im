import Link from "next/link";
import { DocsToc } from "./DocsToc";
import { Heading } from "@/lib/headings";
import { Locale, defaultLocale, getTranslations, localizePath } from "@/lib/i18n";
import { getDocSections } from "@/lib/docs";

export function DocsIndex({ locale = defaultLocale }: { locale?: Locale }) {
  const { t } = getTranslations(locale);
  const sections = getDocSections(locale).map((section) => ({
    ...section,
    id: section.title.toLowerCase().replace(/\s+/g, "-"),
  }));
  const headings: Heading[] = sections.map(({ id, title }) => ({ id, text: title, depth: 2 }));

  return (
    <div className="flex items-start gap-12">
      <div className="mx-auto min-w-0 max-w-3xl flex-1 py-8 lg:py-10">
        <header className="mb-10 border-b border-border/60 pb-8">
          <h1 className="text-balance text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t("docs.eyebrow")}
          </h1>
          <p className="mt-4 text-pretty text-lg leading-relaxed text-muted">{t("docs.subtitle")}</p>
        </header>

        <div className="space-y-12">
          {sections.map((section) => (
            <section key={section.id} aria-labelledby={section.id}>
              <h2 id={section.id} className="mb-4 scroll-mt-24 text-xl font-bold tracking-tight">
                {section.title}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {section.pages.map((page) => (
                  <Link
                    key={page.slug}
                    href={localizePath(`/docs/${page.slug}`, locale)}
                    className="group rounded-xl border border-border bg-card p-5 transition-colors hover:border-accent/50"
                  >
                    <h3 className="font-semibold text-foreground transition-colors group-hover:text-accent">
                      {page.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{page.summary}</p>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>

      <DocsToc label={t("docs.onThisPage")} headings={headings} />
    </div>
  );
}
