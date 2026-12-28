import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { Footer } from "@/components/Footer";
import { Nav } from "@/components/Nav";
import { Locale, defaultLocale, getTranslations, localizePath } from "@/lib/i18n";
import { getDocSections } from "@/lib/docs";

export function DocsIndex({ locale = defaultLocale }: { locale?: Locale }) {
  const sections = getDocSections(locale);
  const { t } = getTranslations(locale);

  return (
    <>
      <Nav locale={locale} showLanguageSwitcher={true} />
      <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
        <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[520px] w-full max-w-7xl -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,var(--hero-glow),transparent_65%)]" />
        <div className="pointer-events-none absolute inset-0 -z-20 bg-grid opacity-50" />

        <section className="mx-auto max-w-4xl px-5 py-20 md:py-28">
          <header className="mx-auto mb-14 max-w-2xl text-center">
            <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-accent/15 bg-accent/10 px-3 py-1 text-xs font-semibold text-accent">
              <BookOpen size={13} aria-hidden="true" />
              <span>{t("docs.eyebrow")}</span>
            </div>
            <h1 className="text-balance text-4xl font-extrabold tracking-tight sm:text-5xl">
              {t("nav.docs")}
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-pretty text-[17px] leading-relaxed text-muted">
              {t("docs.subtitle")}
            </p>
          </header>

          <div className="space-y-12">
            {sections.map((section) => (
              <section key={section.title} aria-labelledby={`section-${section.title}`}>
                <h2
                  id={`section-${section.title}`}
                  className="mb-4 text-sm font-semibold uppercase tracking-wider text-muted"
                >
                  {section.title}
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {section.pages.map((page) => (
                    <article
                      key={page.slug}
                      className="group overflow-hidden rounded-2xl border border-border bg-card/80 shadow-sm transition-all duration-200 hover:border-foreground/20 hover:shadow-md"
                    >
                      <Link
                        href={localizePath(`/docs/${page.slug}`, locale)}
                        className="flex h-full flex-col justify-between p-6"
                      >
                        <div>
                          <h3 className="text-xl font-bold tracking-tight text-foreground transition-colors group-hover:text-accent">
                            {page.title}
                          </h3>
                          <p className="mt-2.5 text-sm leading-relaxed text-muted">
                            {page.summary}
                          </p>
                        </div>
                        <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent">
                          {t("docs.readMore")}
                          <ArrowRight
                            size={15}
                            aria-hidden="true"
                            className="transition-transform duration-200 group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
                          />
                        </div>
                      </Link>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </section>
      </main>
      <Footer locale={locale} />
    </>
  );
}
