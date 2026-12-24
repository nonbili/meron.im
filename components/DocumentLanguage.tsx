"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { defaultLocale, locales, type Locale } from "@/lib/i18n";

/**
 * Keeps <html lang> right after client-side navigation between locales. The root
 * layout has no locale; scripts/finish-export.ts sets it in the exported HTML.
 */
export function DocumentLanguage() {
  const segment = usePathname().split("/")[1];

  useEffect(() => {
    const locale = locales.includes(segment as Locale) ? segment : defaultLocale;
    document.documentElement.lang = locale.replace("_", "-");
  }, [segment]);

  return null;
}
