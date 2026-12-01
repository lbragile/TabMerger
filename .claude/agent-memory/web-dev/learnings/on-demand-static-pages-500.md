---
name: on-demand-static-pages-500
description: historical — while the root layout read headers, a page whose generateStaticParams returned [] 500ed (DYNAMIC_SERVER_USAGE) on demand; how to reproduce such on-demand-only failures
metadata:
  type: project
---

**Historical (fixed by the static-pages restructure, [[static-pages-locale-root-404]]):** the paged
blog listings now use `generateStaticParams() { return [] }` on purpose. Back then, `app/layout.tsx`
called next-intl's `getLocale()`, which reads a request header, so every page had to
render per request. Next only works that out when it prerenders at least one path. A page whose
`generateStaticParams` returns `[]` (with `dynamicParams` true) builds as ● and every on-demand URL,
including `notFound()` and `permanentRedirect()`, fails with DYNAMIC_SERVER_USAGE. Which mode it
gets depends on data at build time (e.g. whether scheduled posts have gone live).

**Why:** the blog's `/page/<n>` routes returned 500 in production once the blog grew past 10 live
posts after a deploy. `setRequestLocale` in the page does not fix it (the root layout reads first).

**How to apply:** such a page needs `dynamic = 'force-dynamic'` or `dynamicParams = false`;
the old guard was replaced by `__tests__/static-rendering.test.ts`. The repro method still applies to any page that is static at build but reads request data on demand. `next dev` never reproduces it: use `next build` +
`next start`, with `generateStaticParams` temporarily returning `[]`. Production signature: 500 with
`Cache-Control: public, max-age=0, must-revalidate` (healthy pages send `private, no-store`). Strip
Sentry and analytics keys from a copied `.env.local` first. In Playwright, `request` keeps cookies,
so ask unprefixed paths before localized ones (`NEXT_LOCALE` makes the proxy redirect).
