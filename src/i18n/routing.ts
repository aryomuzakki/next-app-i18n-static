import { defineRouting } from "next-intl/routing";

export const locales = ["en", "id", "ja"] as const;
export const defaultLocale = "en" as const;

export type Locale = (typeof locales)[number];

export const routing = defineRouting({
  locales,
  defaultLocale,

  // The "as-needed" URL pattern (no prefix for default locale) is achieved
  // by having root-level pages that render the default locale content.
  localePrefix: "as-needed",
});
