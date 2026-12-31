import type { ComponentProps } from "react";
import Link from "next/link";
import { ArrowLeft, Download, Github } from "lucide-react";
import { Nav } from "./Nav";
import { Footer } from "./Footer";
import { sharedMdxComponents } from "./MdxComponents";
import { compileMdx } from "@/lib/mdx";
import { JsonLd } from "./JsonLd";
import { getBlogSource, getBlogJsonLd, formatBlogDate, getBlogIndexStrings } from "@/lib/blog";
import { Locale, defaultLocale, localizePath } from "@/lib/i18n";
import { GITHUB_URL, RELEASES_URL } from "@/lib/site";
import { notFound } from "next/navigation";

function ReleaseCTA({ heading, text, download, changelog, github, releasesUrl, locale }: {
  heading: string; text: string; download: string; changelog: string; github: string; locale: Locale;
  /** Where to download an app that has its own releases, instead of from the download page. */
  releasesUrl?: string;
}) {
  return (
    <section className="rounded-2xl border border-accent/15 bg-accent/5 p-6 sm:p-8">
      <h2 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">{heading}</h2>
      <p className="mt-2 text-muted">{text}</p>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Link href={releasesUrl ? `${releasesUrl}/latest` : localizePath("/download", locale)} className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-medium text-accent-foreground shadow-sm shadow-accent/15 transition-all hover:brightness-105 active:scale-[0.98]">
          <Download size={16} aria-hidden="true" />{download}
        </Link>
        <Link href={releasesUrl ?? "/changelog"} className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-foreground/20 hover:bg-background-subtle">{changelog}</Link>
        <a href={releasesUrl?.replace(/\/releases$/, "") ?? (RELEASES_URL || GITHUB_URL)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:border-foreground/20 hover:bg-background-subtle">
          <Github size={16} aria-hidden="true" />{github}
        </a>
      </div>
    </section>
  );
}

export async function BlogPost({ slug, locale = defaultLocale }: { slug: string; locale?: Locale }) {
  const document = getBlogSource(slug, locale);
  if (!document) notFound();
  const { post, source } = document;
  const Content = await compileMdx(source);
  const components = {
    ...sharedMdxComponents,
    ReleaseCTA: (props: Omit<ComponentProps<typeof ReleaseCTA>, "locale">) => <ReleaseCTA {...props} locale={locale} />,
  };
  return (
    <>
      <JsonLd data={getBlogJsonLd(post, locale)} />
      <Nav locale={locale} showLanguageSwitcher={true} />
      <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
        <div className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[520px] w-full max-w-7xl -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,var(--hero-glow),transparent_65%)]" />
        <div className="pointer-events-none absolute inset-0 -z-20 bg-grid opacity-50" />
        <article className="mx-auto max-w-3xl px-5 py-20 md:py-28">
          <div className="mb-8">
            <Link href={localizePath("/blog", locale)} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-foreground">
              <ArrowLeft size={15} aria-hidden="true" className="rtl:-scale-x-100" />{getBlogIndexStrings(locale).allPosts}
            </Link>
          </div>
          <header className="mb-12 border-b border-border/60 pb-8">
            <div className="flex flex-wrap items-center gap-3 text-sm text-muted">
              <span className="inline-flex items-center rounded-full border border-accent/15 bg-accent/10 px-2.5 py-0.5 text-xs font-semibold text-accent">{post.releaseBadge}</span>
              <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt, locale)}</time>
              <span aria-hidden="true">·</span><span>{post.readingTime}</span>
            </div>
            <h1 className="mt-4 text-balance text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl">{post.title}</h1>
            <p className="mt-5 text-pretty text-lg leading-relaxed text-muted">{post.summary}</p>
            {post.platformsSubtitle && <p className="mt-4 text-sm text-muted">{post.platformsSubtitle}</p>}
          </header>
          <div className="space-y-12 text-[16px] leading-relaxed text-muted/95"><Content components={components} /></div>
        </article>
      </main>
      <Footer locale={locale} />
    </>
  );
}
