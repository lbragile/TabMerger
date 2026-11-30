---
name: on-demand-static-pages-500
description: a page whose generateStaticParams can return [] 500s (DYNAMIC_SERVER_USAGE) on demand because the root layout reads headers; setRequestLocale does not help
metadata:
  type: project
---

`app/layout.tsx` calls next-intl's `getLocale()`, which reads a request header, so every page must
render per request. Next only works that out when it prerenders at least one path. A page whose
`generateStaticParams` returns `[]` (with `dynamicParams` true) builds as ● and every on-demand URL,
including `notFound()` and `permanentRedirect()`, fails with DYNAMIC_SERVER_USAGE. Which mode it
gets depends on data at build time (e.g. whether scheduled posts have gone live).

**Why:** the blog's `/page/<n>` routes returned 500 in production once the blog grew past 10 live
posts after a deploy. `setRequestLocale` in the page does not fix it (the root layout reads first).

**How to apply:** such a page needs `dynamic = 'force-dynamic'` or `dynamicParams = false`;
`__tests__/on-demand-routes.test.ts` guards it. `next dev` never reproduces it: use `next build` +
`next start`, with `generateStaticParams` temporarily returning `[]`. Production signature: 500 with
`Cache-Control: public, max-age=0, must-revalidate` (healthy pages send `private, no-store`). Strip
Sentry and analytics keys from a copied `.env.local` first. In Playwright, `request` keeps cookies,
so ask unprefixed paths before localized ones (`NEXT_LOCALE` makes the proxy redirect).
