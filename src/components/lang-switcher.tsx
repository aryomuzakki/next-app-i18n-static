"use client";

import { useLocale, useTranslations } from "next-intl";
import { routing, defaultLocale, type Locale } from "@/i18n/routing";

export default function LangSwitcher() {
  const locale = useLocale();
  const t = useTranslations("LangSwitcher");

  function buildLocalePath(targetLocale: string) {
    // Get the current pathname from window.location
    const fullPath = window.location.pathname;

    // Strip the current locale prefix to get the "raw" path
    let rawPath = fullPath;
    for (const loc of routing.locales) {
      if (fullPath === `/${loc}` || fullPath.startsWith(`/${loc}/`)) {
        rawPath = fullPath.slice(`/${loc}`.length) || "/";
        break;
      }
    }

    // For the default locale, serve from root (no prefix)
    if (targetLocale === defaultLocale) {
      return rawPath === "/" ? "/" : rawPath;
    }

    // For other locales, add the locale prefix
    return rawPath === "/" ? `/${targetLocale}` : `/${targetLocale}${rawPath}`;
  }

  function handleChange(newLocale: string) {
    if (newLocale === locale) return;
    window.location.href = buildLocalePath(newLocale);
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-muted-foreground text-sm font-medium">{t("label")}:</span>
      <div className="flex gap-1">
        {routing.locales.map(loc => (
          <button
            key={loc}
            onClick={() => handleChange(loc)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              loc === locale
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
            }`}
          >
            {t(loc as Locale)}
          </button>
        ))}
      </div>
    </div>
  );
}
