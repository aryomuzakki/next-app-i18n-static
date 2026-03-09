# Next.js + next-intl Static Export (i18n)

A **statically exported** Next.js 16 application with full internationalization using **next-intl**, featuring the "as-needed" locale prefix pattern — the default locale (`en`) is served at `/` without prefix, while other locales use `/id`, `/ja`.

## Stack

- **Next.js 16.1.6** (App Router, Turbopack, `output: "export"`)
- **TypeScript**, **Tailwind CSS v4**, **ESLint**
- **Prettier** + `prettier-plugin-tailwindcss`
- **shadcn/ui** (Radix UI)
- **next-intl** (static i18n)
- **next-themes** (dark mode)
- **Zustand** (state management demo)

## Locales

| Locale | Language   | URL Pattern           |
| ------ | ---------- | --------------------- |
| `en`   | English    | `/` (no prefix)       |
| `id`   | Indonesian | `/id`, `/id/examples` |
| `ja`   | Japanese   | `/ja`, `/ja/examples` |

## Project Structure

```
src/
├── app/
│   ├── layout.tsx            ← Root layout (default locale, serves "/")
│   ├── page.tsx              ← Root home page (English, no prefix)
│   ├── examples/
│   │   └── page.tsx          ← Root examples page (English, no prefix)
│   ├── [locale]/
│   │   ├── layout.tsx        ← Locale layout with NextIntlClientProvider
│   │   ├── page.tsx          ← Locale home page ("/en", "/id", "/ja")
│   │   └── examples/
│   │       └── page.tsx      ← Locale examples page
│   └── globals.css           ← Tailwind + shadcn CSS variables + font imports
├── components/
│   ├── lang-switcher.tsx     ← Client-side language switcher (window.location)
│   ├── server-info.tsx       ← Server component (build-time rendered)
│   ├── counter.tsx           ← Client component (useState)
│   ├── counter-zustand.tsx   ← Client component (Zustand store)
│   ├── theme-provider.tsx    ← next-themes provider
│   └── theme-toggle.tsx      ← Light/dark/system toggle
├── i18n/
│   ├── routing.ts            ← Routing config (locales, defaultLocale)
│   ├── navigation.ts         ← Locale-aware Link, useRouter, etc.
│   ├── request.ts            ← Server request config (loads translation JSON)
│   └── locales/
│       ├── en.json           ← English translations
│       ├── id.json           ← Indonesian translations
│       └── ja.json           ← Japanese translations
├── store/
│   └── counter-store.ts      ← Zustand counter store
└── lib/
    └── utils.ts              ← shadcn cn() utility
```

## Key Files

| File                      | Purpose                                                   |
| ------------------------- | --------------------------------------------------------- |
| `next.config.ts`          | `output: "export"`, wrapped with `createNextIntlPlugin()` |
| `routing.ts`              | Defines supported locales and `localePrefix: "always"`    |
| `request.ts`              | Loads message JSON based on resolved locale               |
| `navigation.ts`           | Exports locale-aware `Link`, `useRouter`, etc.            |
| `app/layout.tsx`          | Root layout for default locale (no prefix)                |
| `app/[locale]/layout.tsx` | Locale layout with `NextIntlClientProvider`               |
| `lang-switcher.tsx`       | Client-side navigation between static locale pages        |

## How It Works

Since `output: "export"` generates **static HTML** (no Node.js server), the app uses a two-layer routing approach:

1. **`[locale]` routes** — `localePrefix: "always"` generates `/en`, `/id`, `/ja` folders via `generateStaticParams`
2. **Root-level routes** — Dedicated pages at `/` and `/examples` hardcoded to the default locale (`en`)
3. **Language switcher** — Uses `window.location.href` for full-page navigation (default locale → `/`, others → `/{locale}`)

> **Note:** Middleware (`proxy.ts`) is **not used** — it doesn't execute in static export. Cookie-based locale detection is also unavailable.

## Getting Started

```bash
# Install dependencies
bun install

# Development server
bun run dev

# Build static export
bun run build

# Preview the static build
bunx serve out
```

The static output is generated in the `out/` directory and can be deployed to any static hosting provider (Netlify, Cloudflare Pages, GitHub Pages, etc.).

## Build Output

```
Route (app)
┌ ○ /                    ← English (default, no prefix)
├ ● /[locale]            ← /en, /id, /ja
├ ● /[locale]/examples   ← /en/examples, /id/examples, /ja/examples
└ ○ /examples            ← English examples (no prefix)

○  (Static)  prerendered as static content
●  (SSG)     prerendered as static HTML (uses generateStaticParams)
```

## Adding a New Page

To add a new page (e.g., `/about`):

1. Create `src/app/[locale]/about/page.tsx` — the locale-prefixed version
2. Create `src/app/about/page.tsx` — the root version for the default locale (hardcode `locale = "en"`)
3. Add translation keys to all locale JSON files in `src/i18n/locales/`

## Adding a New Locale

1. Add the locale code to `locales` array in `src/i18n/routing.ts`
2. Create a new translation file in `src/i18n/locales/{locale}.json`
3. Add the locale label to `LangSwitcher` translations in all existing locale files
