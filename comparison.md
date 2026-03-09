# Comparison: Server-Based vs Static Export i18n Setup

This document explains the differences between the original **server-based** next-intl setup and the current **static export** setup.

## Overview

| Aspect                 | Server-Based (Original)                               | Static Export (Current)                       |
| ---------------------- | ----------------------------------------------------- | --------------------------------------------- |
| **`output`**           | Not set (default server mode)                         | `"export"`                                    |
| **Deployment**         | Requires Node.js server                               | Any static hosting (CDN, GitHub Pages, etc.)  |
| **Middleware**         | ✅ `proxy.ts` handles locale detection & rewrites     | ❌ No middleware (deleted)                    |
| **`localePrefix`**     | `"as-needed"` (middleware-driven)                     | `"always"` (all locale folders generated)     |
| **Locale cookies**     | ✅ Server reads/writes cookies for locale persistence | ❌ No cookies (no server)                     |
| **Default locale URL** | `/` (middleware rewrites `/en` → `/`)                 | `/` (root-level pages serve default locale)   |
| **Other locale URLs**  | `/id`, `/ja` (middleware rewrites)                    | `/id`, `/ja` (static folders)                 |
| **Language switching** | `useRouter().replace()` (client-side routing)         | `window.location.href` (full page navigation) |
| **Fonts**              | `next/font/google` (optimized at build time)          | CSS `@import url()` (loaded at runtime)       |
| **`headers()` API**    | ✅ Available (dynamic)                                | ❌ Not available (no server)                  |
| **Image Optimization** | ✅ Server-side optimization                           | ❌ `images: { unoptimized: true }`            |
| **Response headers**   | Custom security headers via `next.config.ts`          | Must be configured at hosting level           |
| **Build output**       | `.next/` directory                                    | `out/` directory (plain HTML/CSS/JS)          |

---

## Architecture Difference

### Server-Based (Original)

```
Request → Middleware (proxy.ts) → Locale Detection → Rewrite → [locale] Layout → Page
```

- Middleware intercepts every request
- Detects locale from cookies / Accept-Language header / URL
- Rewrites URL internally (e.g., `/` → `/en` behind the scenes)
- `localePrefix: "as-needed"` hides `/en` prefix via server rewrites

### Static Export (Current)

```
Request → Static HTML file → Client-side Hydration
```

```
out/
├── index.html          ← "/" (English, root-level pages)
├── examples.html       ← "/examples" (English)
├── en.html             ← "/en" (also English, via [locale])
├── id.html             ← "/id" (Indonesian)
├── ja.html             ← "/ja" (Japanese)
├── en/examples.html    ← "/en/examples"
├── id/examples.html    ← "/id/examples"
└── ja/examples.html    ← "/ja/examples"
```

- No server, no middleware — pre-rendered HTML served directly
- Two sets of pages: root-level (default locale) + `[locale]` (all locales)
- Language switcher uses `window.location.href` for full-page navigation

---

## File-by-File Changes

### Deleted

| File           | Why                                     |
| -------------- | --------------------------------------- |
| `src/proxy.ts` | Middleware doesn't run in static export |

### New Files

| File                        | Purpose                                                      |
| --------------------------- | ------------------------------------------------------------ |
| `src/app/layout.tsx`        | Root layout for `/` — hardcoded to default locale (`en`)     |
| `src/app/page.tsx`          | Root home page for `/` — renders English content             |
| `src/app/examples/page.tsx` | Root examples page for `/examples` — renders English content |

### Modified Files

| File                               | Change                                                                          |
| ---------------------------------- | ------------------------------------------------------------------------------- |
| `next.config.ts`                   | Added `output: "export"`, `images: { unoptimized: true }`, removed `headers()`  |
| `src/i18n/routing.ts`              | Changed `localePrefix` from `"as-needed"` → `"always"`, removed `localeCookie`  |
| `src/app/[locale]/layout.tsx`      | Removed `next/font/google` imports (Geist fonts)                                |
| `src/app/globals.css`              | Added Google Fonts via CSS `@import url()`, updated `--font-sans`/`--font-mono` |
| `src/components/lang-switcher.tsx` | Replaced `useRouter`/`usePathname` with `window.location` navigation            |
| `src/components/server-info.tsx`   | Removed `headers()` call (dynamic API unavailable)                              |

---

## Trade-offs

### What You Gain

- **Zero server costs** — deploy to any CDN or static hosting for free
- **Faster TTFB** — pre-built HTML served directly from edge
- **Simpler infrastructure** — no Node.js runtime needed
- **Easy deployment** — just upload the `out/` folder

### What You Lose

- **No automatic locale detection** — no middleware to read Accept-Language or cookies
- **Full page reloads on language switch** — `window.location` instead of client-side routing
- **No `next/font` optimization** — fonts loaded via CSS `@import` instead of inlined
- **No dynamic APIs** — `headers()`, `cookies()`, server actions not available
- **No Image Optimization** — all images served unoptimized
- **Duplicate pages** — root-level pages mirror `[locale]` pages for the default locale
- **No custom response headers** — security headers must be set at hosting level (e.g., `_headers` file for Netlify/Cloudflare)

---

## When to Use Which

| Use **Server-Based** when...                    | Use **Static Export** when...                   |
| ----------------------------------------------- | ----------------------------------------------- |
| You need automatic locale detection             | You want zero-cost static hosting               |
| You want seamless client-side route transitions | Your content doesn't need server-side logic     |
| You use dynamic APIs (headers, cookies, etc.)   | You want the fastest possible page loads        |
| You need server actions or API routes           | You're deploying to GitHub Pages, CDN, etc.     |
| You need optimized images                       | You don't mind full page reloads on lang switch |
