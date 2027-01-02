import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { DocsInlineToc, DocsToc } from "./DocsToc";
import { sharedMdxComponents } from "./MdxComponents";
import { Heading, rehypeHeadings } from "@/lib/headings";
import { compileMdx } from "@/lib/mdx";
import { getDocSource } from "@/lib/docs";
import { Locale, defaultLocale, getTranslations } from "@/lib/i18n";
import { SITE_REPO_URL } from "@/lib/site";

export async function DocsPage({ slug, locale = defaultLocale }: { slug: string; locale?: Locale }) {
  const document = getDocSource(slug, locale);
  if (!document) notFound();
  const { doc, source, file } = document;
  const { t } = getTranslations(locale);
  const headings: Heading[] = [];
  const Content = await compileMdx(source, [[rehypeHeadings, headings]]);

  return (
    <div className="flex items-start gap-12">
      <article data-pagefind-body className="mx-auto min-w-0 max-w-3xl flex-1 py-8 lg:py-10">
        <header className="mb-10 border-b border-border/60 pb-8">
          <p data-pagefind-ignore className="text-sm font-semibold text-accent">{doc.section}</p>
          <h1 className="mt-2 text-balance text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {doc.title}
          </h1>
          <p className="mt-4 text-pretty text-lg leading-relaxed text-muted">{doc.summary}</p>
        </header>

        <DocsInlineToc label={t("docs.onThisPage")} headings={headings} />

        <div className="space-y-12 text-[16px] leading-relaxed text-muted/95 [&_[id]]:scroll-mt-24">
          <Content components={sharedMdxComponents} />
        </div>

        <footer data-pagefind-ignore className="mt-16 border-t border-border/60 pt-6">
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

      <DocsToc label={t("docs.onThisPage")} headings={headings} />
    </div>
  );
}
