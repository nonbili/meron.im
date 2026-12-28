import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Pencil } from "lucide-react";
import { Nav } from "./Nav";
import { Footer } from "./Footer";
import { DocsSidebar } from "./DocsSidebar";
import { sharedMdxComponents } from "./MdxComponents";
import { compileMdx } from "@/lib/mdx";
import { getDocSections, getDocSource } from "@/lib/docs";
import { Locale, defaultLocale, getTranslations, localizePath } from "@/lib/i18n";
import { SITE_REPO_URL } from "@/lib/site";

export async function DocsPage({ slug, locale = defaultLocale }: { slug: string; locale?: Locale }) {
  const document = getDocSource(slug, locale);
  if (!document) notFound();
  const { doc, source, file } = document;
  const sections = getDocSections(locale);
  const { t } = getTranslations(locale);
  const Content = await compileMdx(source);

  return (
    <>
      <Nav locale={locale} showLanguageSwitcher={true} />
      <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
        <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[520px] w-full max-w-7xl -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,var(--hero-glow),transparent_65%)]" />
        <div className="pointer-events-none absolute inset-0 -z-20 bg-grid opacity-50" />

        <div className="mx-auto max-w-6xl px-5 py-14 md:py-20 lg:flex lg:items-start lg:gap-12">
          <DocsSidebar sections={sections} currentSlug={doc.slug} locale={locale} />

          <article className="min-w-0 max-w-3xl flex-1">
            <div className="mb-8">
              <Link
                href={localizePath("/docs", locale)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-foreground"
              >
                <ArrowLeft size={15} aria-hidden="true" className="rtl:-scale-x-100" />
                {t("docs.allDocs")}
              </Link>
            </div>

            <header className="mb-12 border-b border-border/60 pb-8">
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
                <span className="inline-flex items-center rounded-full border border-accent/15 bg-accent/10 px-2.5 py-0.5 text-xs font-semibold text-accent">
                  {doc.section}
                </span>
              </div>
              <h1 className="mt-4 text-balance text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl">
                {doc.title}
              </h1>
              <p className="mt-5 text-pretty text-lg leading-relaxed text-muted">
                {doc.summary}
              </p>
            </header>

            <div className="space-y-12 text-[16px] leading-relaxed text-muted/95">
              <Content components={sharedMdxComponents} />
            </div>

            <footer className="mt-16 border-t border-border/60 pt-6">
              <a
                href={`${SITE_REPO_URL}/edit/main/${file}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-foreground"
              >
                <Pencil size={15} aria-hidden="true" />
                {t("docs.editOnGitHub")}
              </a>
            </footer>
          </article>
        </div>
      </main>
      <Footer locale={locale} />
    </>
  );
}
