---
name: production-deployment-gate
description: How a page or link is made preview/local-only (lib/deployment.ts), why the check must run per request, and what Next does to a notFound() page
metadata:
  type: reference
---

- `isProductionDeployment()` in `packages/web/lib/deployment.ts` is the single "is this the production deployment" check. Call it on the server: it decides from `VERCEL_ENV`, which the browser does not have (see [[deployment-dependent-links]] for passing the answer to client components). `NODE_ENV` cannot answer it: the preview site is a production build too. `app/sentry-test` asks a different question (dev only, 404 on preview as well), so it keeps its own `NODE_ENV` check.
- Decision: a page that must not exist on production calls `notFound()` in the component and exports `dynamic = 'force-dynamic'`. Both sites are built in CI and uploaded prebuilt, so a statically prerendered gate would depend on the build machine's environment; a per-request gate reads the running deployment's own `VERCEL_ENV`. One build started locally with `VERCEL_ENV=production` then `=preview` (`next start -p <port>`) answers 404 then 200, which is the quick way to prove a gate.
- The `(marketing)` pages are prerendered now (`●`), so `isProductionDeployment()` in the Footer, `getStoreLinks()` and the blog's scheduled-post check run at build (and on hourly revalidation) with the build's environment. That is right on Vercel, where preview and production are separate builds with their own `VERCEL_ENV`; a page that must follow the *running* deployment (the beta gate) keeps `force-dynamic`.
- A `notFound()` response drops the page's own `metadata` (title falls back to the root layout's) and Next adds `<meta name="robots" content="noindex">` by itself. The page-level `robots: noindex` metadata is a second line, not the only one.
- Do not add a removed URL to `robots.ts` `disallow`: crawlers must be able to fetch it to see the 404 and drop it. `sitemap.ts` is a hand-written list, so a gated page is simply never added.
- Tests: the global `next/navigation` mock in `vitest.setup.tsx` has a throwing `notFound`; a spec that needs to assert the call mocks it locally with `vi.hoisted`. Call the server component as a function (`expect(() => Page()).toThrow()`) to avoid React's render-error noise. Stub both env names, with `''` for "unset".
