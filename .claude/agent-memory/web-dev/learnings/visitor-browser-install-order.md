---
name: visitor-browser-install-order
description: Install CTAs lead with the visitor's browser via a server-side UA sniff (lib/visitorBrowser.ts); the page reads headers() and passes a `browser` prop so components stay sync and RTL-testable; labels are per-browser message keys
metadata:
  type: reference
---

- `lib/installBrowser.ts` (pure, client-safe; re-exported by `lib/visitorBrowser.ts`, which adds the `headers()` reader): `detectInstallBrowser(ua)` (`Edg/` before `Firefox/`, else Chrome, incl. bots/missing header), `orderInstallBrowsers(primary)`, async `getVisitorBrowser()` reading `headers()`. The UA only selects one of three fixed values; it is never echoed.
- Decision (since the marketing pages are prerendered): only per-request pages (dashboard, `share/[slug]`) await `getVisitorBrowser()`. Prerendered pages leave `browser` unset on `Hero`/`FinalCta`/`SwitchingFromOneTab`; those render one variant per browser with `byVisitorBrowser()` and the client `ForVisitorBrowser` shows the detected one (Chrome in the HTML). The pricing page passes `installLinks` (all three) to `PricingTableForVisitor`, which picks with `useDetectedBrowser`. Tests vary it with `vi.spyOn(navigator, 'userAgent', 'get')`. Components stay sync so `render(<Hero />)` still works.
- Labels: one message key per browser (`home.hero.installFirefox`, `featuresPage.addToEdge`, ...) mapped with a `{ chrome: 'installChrome', ... } as const satisfies Record<InstallBrowser, string>` table, so `t(MAP[browser])` stays type-checked against the catalog. No English browser-name map in code.
- A page that becomes async to read headers can't keep `useTranslations` (hooks don't run in async components, and tests call `await Page()` outside React): switch it to `getTranslations`, or keep the hook in a child component (home page `HomeJsonLd`). See [[i18n-next-intl]].
- Reading `headers()` makes the page render per request (Next sends `private, no-store`, so no CDN `Vary: User-Agent` concern); never do it on a marketing page (`__tests__/static-rendering.test.ts`).
- vitest.setup mocks `next/headers` with an empty `Headers` (Chrome). A test that varies the UA mocks it itself with a `vi.hoisted` holder; async pages render with `render(await Page())`.
- Browser icons have `role="img"` + `aria-label`, so a link's accessible name is "Chrome Install for Chrome — free": exact `getByRole('link', { name: '...' })` fails. Match on `textContent` instead (`installLinkNames` in `__tests__/visitorBrowser.test.tsx`).
- `PricingCard`'s free-plan click pushes internal install links (the Firefox beta guide) with the `@/i18n/navigation` router so the locale prefix survives; its `/auth/*` pushes keep the plain `next/navigation` router (no prefixed version).
- The blog never reads the header (it would make the page per-request): its CTA and browser switcher read `navigator.userAgent` after hydration through `useSyncExternalStore` (server snapshot Chrome).
