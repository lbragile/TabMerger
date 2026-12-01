---
name: static-pages-locale-root-404
description: How the public pages are prerendered (<html> in app/[locale]/layout.tsx + next/root-params), the (unlocalized) second root layout, global-not-found for unmatched URLs, which 404s still SSR as Next's empty error shell, and the traps (root og image, requestLocale getter, heredoc backslashes)
metadata:
  type: reference
---

Measured on Next 16.4.6 + next-intl 4.14.9 (Turbopack, `next build` + `next start` in the
worktree), 2026-11.

- **Shape that prerenders:** no `app/layout.tsx`. `app/[locale]/layout.tsx` is the root layout
  and renders `components/layout/RootDocument.tsx` with `params.locale`; `i18n/request.ts` reads
  `locale()` from `next/root-params` first. `app/(unlocalized)/layout.tsx` is a second root layout
  (same RootDocument) for `/auth/*` and `/sentry-test`, locale negotiated per request. Route table
  went from ○8/●0/ƒ56 to ○8/●16/ƒ40 (1062 prerendered HTML pages). `setRequestLocale` is no longer
  needed anywhere.
- **404s:** with `<html>` below `app/`, unmatched URLs need `experimental.globalNotFound` +
  `app/global-not-found.tsx` (full document; dynamic, so it can read the proxy's locale header and
  answer `/es/nope` in Spanish). `notFound()` thrown inside a page renders the root layout's
  `not-found.tsx` only after hydration: the SSR HTML is Next's `<html id="__next_error__">` shell
  (React SSR has no error boundaries). That was **already true with `<html>` in `app/layout.tsx`**
  (unknown share slug, blog page past the end), so it is not a regression; a page with
  `dynamicParams = false` (blog posts) now gets the full global 404 instead. Each root layout needs
  its own `not-found.tsx` and `error.tsx` (`app/error.tsx` above two root layouts would render
  outside `<html>`).
- **Root og/twitter image trap:** `app/opengraph-image.png` is merged into the `app/` segment's
  metadata, and a child root layout's `openGraph`/`twitter` object replaces it whole, so every page
  without its own images lost them. `siteMetadata()` now names the images explicitly.
- **Client-side visitor browser:** a prerendered page can't read the User-Agent. Server components
  render one variant per browser through `byVisitorBrowser(render)` (plain server module) and the
  client `ForVisitorBrowser` picks with `useDetectedBrowser` (`useSyncExternalStore`, Chrome on
  the server). A helper exported from a 'use client' file can't be called from a server component.
- **Contact page:** `useSearchParams()` in a static page bails out to the Suspense fallback at
  build time; a fallback of `null` drops the form from the HTML, so the fallback is the same form
  without the query.
- **Date-dependent pages:** a scheduled blog post is decided at render time; the blog layout's
  `revalidate = 3600` regenerates it. Paged listings use `generateStaticParams() { return [] }`
  (rendered and cached on first visit, `dynamicParams` on): a past-the-end 404 and the page-1
  redirect are cached too.
- **requestLocale getter trap:** in `getRequestConfig`, destructuring `async ({ requestLocale })`
  calls next-intl's getter, which reads `headers()` at once. Take `params` and read
  `params.requestLocale` only on the fallback path.
- **Testing:** `next/root-params` is a compiler placeholder that throws when imported: mock it with
  `vi.doMock('next/root-params', () => ({ locale: async () => value }))`. Test RootDocument as an
  element tree (`await RootDocument(...)`), not with RTL (an `<html>` in a div). `next/font` mocks
  must not use `font-*` variable names: `cn()` (tailwind-merge) drops them next to `font-sans`.
  `@next/next/no-head-element` only exempts files under `app/`, so `<head>` in a shared document
  component needs a disable comment.
- **Finding what forces dynamic:** `export const dynamic = 'error'` on one page and build; the
  error names the API. `__tests__/static-rendering.test.ts` guards the known causes.
- **Shell trap:** a `cat <<'EOF'` chained after `&&` in this environment halved `\\` in a regex
  (`[\\/]` became `[\/]`); write test files with the Write tool. See [[windows-shell-edit-scripts]].

Related: [[i18n-next-intl]], [[i18n-unsegmented-routes]], [[error-pages-next16]], [[social-preview-metadata-base]], [[visitor-browser-install-order]].
