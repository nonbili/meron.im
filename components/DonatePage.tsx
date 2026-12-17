import Link from "next/link";
import { CreditCard, ExternalLink, Heart } from "lucide-react";
import { Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { Locale, defaultLocale, getTranslations, localizePath } from "@/lib/i18n";
import { DONATE_LINKS } from "@/lib/site";

export function DonatePage({ locale = defaultLocale }: { locale?: Locale }) {
  const { t } = getTranslations(locale);

  return (
    <>
      <Nav locale={locale} />
      <main className="relative min-h-screen bg-background text-foreground">
        <div className="absolute top-0 left-1/2 -z-10 h-[500px] w-full max-w-7xl -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,var(--hero-glow),transparent_60%)] opacity-70" />
        <div className="mx-auto max-w-3xl px-5 py-20 md:py-28">
          <header className="mb-10">
            <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
              {t("donate.title")}
            </h1>
            <p className="mt-5 text-pretty text-lg leading-relaxed text-muted">
              {t("donate.intro")}
            </p>
          </header>

          <ul className="grid gap-4 sm:grid-cols-2">
            {DONATE_LINKS.map((link) => {
              // Payment services get a card; sponsoring platforms a heart, as in the app.
              const Icon = link.kind === "payment" ? CreditCard : Heart;
              return (
                <li key={link.url}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex h-full items-center gap-4 rounded-2xl border border-border bg-card/80 p-5 shadow-sm transition-all duration-200 hover:border-foreground/20 hover:shadow-md"
                  >
                    <Icon size={22} aria-hidden="true" className="shrink-0 text-accent" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-bold text-foreground transition-colors group-hover:text-accent">
                        {link.label}
                      </span>
                      <span className="mt-0.5 block text-sm text-muted">{t(link.frequency)}</span>
                    </span>
                    <ExternalLink size={16} aria-hidden="true" className="shrink-0 text-muted" />
                  </a>
                </li>
              );
            })}
          </ul>

          <p className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-muted">
            <Link href={localizePath("/docs/contributing", locale)} className="text-accent hover:underline">
              {t("donate.contribute")}
            </Link>
            <Link href={localizePath("/docs/about", locale)} className="text-accent hover:underline">
              {t("donate.about")}
            </Link>
          </p>
        </div>
      </main>
      <Footer locale={locale} />
    </>
  );
}
