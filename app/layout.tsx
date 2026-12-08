import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Providers } from "./providers";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl = "https://meron.im";
const title = "Meron: The one-in-a-melon open source and cross-platform email client";
const description =
  "A free, open source email client for macOS, Windows, Linux, iOS, and Android. Read mail as conversations, sort it on a Kanban board, automate it with rules, and encrypt it with OpenPGP. Your mail stays on your device.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  alternates: {
    types: {
      "application/rss+xml": "/feed.xml",
    },
  },
  openGraph: {
    title,
    description,
    url: siteUrl,
    siteName: "Meron",
    images: [{ url: "/screenshots/kanban-board.png", width: 2560, height: 1600 }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/screenshots/kanban-board.png"],
  },
};

export default async function RootLayout(
  props: {
    children: React.ReactNode;
    params: Promise<{ locale?: string }>;
  }
) {
  const params = await props.params;
  const locale = params?.locale || "en";
  return (
    <html lang={locale} suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <Providers>{props.children}</Providers>
      </body>
    </html>
  );
}
