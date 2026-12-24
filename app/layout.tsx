import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { DocumentLanguage } from "@/components/DocumentLanguage";
import { defaultLocale } from "@/lib/i18n";
import { getHomeMetadata } from "@/lib/metadata";
import { SITE_URL } from "@/lib/site";
import { Providers } from "./providers";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  ...getHomeMetadata(),
  // Every page sets its own; inheriting these would point it at the homepage.
  alternates: null,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={defaultLocale} suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <DocumentLanguage />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
