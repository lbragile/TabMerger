# TabMerger

[![CI](https://img.shields.io/github/actions/workflow/status/lbragile/TabMerger/ci.yml?branch=main&label=CI&style=flat-square&logo=github)](https://github.com/lbragile/TabMerger/actions) [![Coverage](https://img.shields.io/codecov/c/github/lbragile/TabMerger/main?label=coverage&style=flat-square&logo=codecov)](https://app.codecov.io/gh/lbragile/TabMerger/tree/main) [![Latest release](https://img.shields.io/github/v/release/lbragile/TabMerger?sort=semver&label=release&style=flat-square)](https://github.com/lbragile/TabMerger/releases/latest) [![semantic-release: conventional commits](https://img.shields.io/badge/semantic--release-conventional-e10079?logo=semantic-release&style=flat-square)](https://github.com/semantic-release/semantic-release) [![License: source-available](https://img.shields.io/badge/license-source--available-blue?style=flat-square)](LICENSE.md) [![GitHub stars](https://img.shields.io/github/stars/lbragile/TabMerger?style=flat-square&logo=github)](https://github.com/lbragile/TabMerger/stargazers) [![Last commit](https://img.shields.io/github/last-commit/lbragile/TabMerger/main?label=last%20commit&style=flat-square)](https://github.com/lbragile/TabMerger/commits/main)

|  | <img src="docs/assets/browsers/chrome.svg" width="28" height="28" alt="Chrome Web Store" title="Chrome Web Store"><br><sub>Chrome</sub> | <img src="docs/assets/browsers/firefox.svg" width="28" height="28" alt="Firefox Add-ons" title="Firefox Add-ons"><br><sub>Firefox</sub> | <img src="docs/assets/browsers/edge.svg" width="28" height="28" alt="Microsoft Edge Add-ons" title="Microsoft Edge Add-ons"><br><sub>Edge</sub> |
| :-- | :-: | :-: | :-: |
| **Stable** | [![Stable version on the Chrome Web Store](https://img.shields.io/chrome-web-store/v/inmiajapbpafmhjleiebcamfhkfnlgoc?label=&style=flat-square&color=2ea44f)](https://chromewebstore.google.com/detail/inmiajapbpafmhjleiebcamfhkfnlgoc) | [![Stable version on Firefox Add-ons](https://img.shields.io/amo/v/tabmerger?label=&style=flat-square&color=2ea44f)](https://addons.mozilla.org/firefox/addon/tabmerger/) | [![Stable version on Microsoft Edge Add-ons](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Feogjdfjemlgmbblgkjlcgdehbeoodbfn&query=%24.version&prefix=v&label=&style=flat-square&color=2ea44f)](https://microsoftedge.microsoft.com/addons/detail/tabmerger/eogjdfjemlgmbblgkjlcgdehbeoodbfn) |
| **Beta** | [![Beta version on the Chrome Web Store](https://img.shields.io/github/v/release/lbragile/TabMerger?include_prereleases&filter=*-beta.*&sort=semver&label=&style=flat-square&color=orange)](https://chromewebstore.google.com/detail/tabmerger-beta/nboljhidpjakiohfdkdjkcljdehcapcd) | [![Beta version for Firefox](https://img.shields.io/github/v/release/lbragile/TabMerger?include_prereleases&filter=*-beta.*&sort=semver&label=&style=flat-square&color=orange)](https://preview.tabmerger.com/beta#firefox) | [![Beta version for Edge (the Chrome Web Store beta)](https://img.shields.io/github/v/release/lbragile/TabMerger?include_prereleases&filter=*-beta.*&sort=semver&label=&style=flat-square&color=orange)](https://chromewebstore.google.com/detail/tabmerger-beta/nboljhidpjakiohfdkdjkcljdehcapcd) |
| **Users** | [![Chrome Web Store users](https://img.shields.io/chrome-web-store/users/inmiajapbpafmhjleiebcamfhkfnlgoc?label=&style=flat-square&color=blue)](https://chromewebstore.google.com/detail/inmiajapbpafmhjleiebcamfhkfnlgoc) | [![Firefox Add-ons users](https://img.shields.io/amo/users/tabmerger?label=&style=flat-square&color=blue)](https://addons.mozilla.org/firefox/addon/tabmerger/) | [![Microsoft Edge Add-ons users](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Feogjdfjemlgmbblgkjlcgdehbeoodbfn&query=%24.activeInstallCount&label=&style=flat-square&color=blue)](https://microsoftedge.microsoft.com/addons/detail/tabmerger/eogjdfjemlgmbblgkjlcgdehbeoodbfn) |
| **Rating** | [![Chrome Web Store rating](https://img.shields.io/chrome-web-store/rating/inmiajapbpafmhjleiebcamfhkfnlgoc?label=&style=flat-square)](https://chromewebstore.google.com/detail/inmiajapbpafmhjleiebcamfhkfnlgoc/reviews) | [![Firefox Add-ons rating](https://img.shields.io/amo/rating/tabmerger?label=&style=flat-square)](https://addons.mozilla.org/firefox/addon/tabmerger/reviews/) | [![Microsoft Edge Add-ons rating](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Feogjdfjemlgmbblgkjlcgdehbeoodbfn&query=%24.averageRating&suffix=%2F5&label=&style=flat-square&color=yellow)](https://microsoftedge.microsoft.com/addons/detail/tabmerger/eogjdfjemlgmbblgkjlcgdehbeoodbfn) |
| **Reviews** | [![Chrome Web Store review count](https://img.shields.io/chrome-web-store/rating-count/inmiajapbpafmhjleiebcamfhkfnlgoc?label=&style=flat-square&color=lightgrey)](https://chromewebstore.google.com/detail/inmiajapbpafmhjleiebcamfhkfnlgoc/reviews) | [![Firefox Add-ons review count](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Faddons.mozilla.org%2Fapi%2Fv5%2Faddons%2Faddon%2Ftabmerger%2F&query=%24.ratings.count&suffix=%20total&label=&style=flat-square&color=lightgrey)](https://addons.mozilla.org/firefox/addon/tabmerger/reviews/) | [![Microsoft Edge Add-ons review count](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fmicrosoftedge.microsoft.com%2Faddons%2Fgetproductdetailsbycrxid%2Feogjdfjemlgmbblgkjlcgdehbeoodbfn&query=%24.ratingCount&suffix=%20total&label=&style=flat-square&color=lightgrey)](https://microsoftedge.microsoft.com/addons/detail/tabmerger/eogjdfjemlgmbblgkjlcgdehbeoodbfn) |

Each badge links to its listing. The stable badges show the version that is live on that store
right now; a newer release can still be in the store's review and appears once the store
publishes it. Users, ratings and review counts are read live from each store (for Edge and the
Firefox review count, from the public JSON their listing pages use), so they can trail the
listing by a few hours of caching. The beta badges show the latest beta release on GitHub, which the Chrome Web
Store may still be reviewing. The beta is invite-only: its Chrome listing opens only for
members of the tester group, Edge installs that same Chrome beta, and the Firefox beta is
installed from the beta guide.

A cross-browser tab manager for Chrome, Firefox, and Edge. Save, organize, and restore your tab
sessions, with optional cloud sync (end-to-end encrypted) and AI-powered organizing (Pro AI).

[![TabMerger: saved tabs in named, color-coded groups and windows, with search, recently closed tabs, auto-saves and sessions](packages/web/app/opengraph-image.png)](https://tabmerger.com)

**What it does** ([full feature list](https://tabmerger.com/features)):

- Save open tabs into named, color-coded groups, with each browser window kept as its own section
- Search every saved tab's title and URL, and reorder tabs, windows and groups with drag and drop
- Save and restore whole sessions, add notes to windows, and export or import everything as JSON
- Works offline with no account: your data stays in your browser by default
- Optional Pro cloud sync across browsers, end-to-end encrypted so the server never sees your tabs
- Pro AI: auto-group your tabs, get group names and descriptions, hover a tab for a summary, and
  have AI suggest merges, renames and archives across your workspace (on TabMerger's AI or your own provider)

**Install:** [Chrome Web Store](https://chromewebstore.google.com/detail/inmiajapbpafmhjleiebcamfhkfnlgoc)
(Edge, Brave, Vivaldi and Arc install it from there too), [Firefox Add-ons](https://addons.mozilla.org/firefox/addon/tabmerger/),
[Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/tabmerger/eogjdfjemlgmbblgkjlcgdehbeoodbfn).

---

## Star History

<a href="https://www.star-history.com/?repos=lbragile%2Ftabmerger&type=date&legend=top-left">
 <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/chart?repos=lbragile/tabmerger&type=date&theme=dark&legend=top-left" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/chart?repos=lbragile/tabmerger&type=date&legend=top-left" />
   <img alt="Star History Chart" src="https://api.star-history.com/chart?repos=lbragile/tabmerger&type=date&legend=top-left" />
 </picture>
</a>

---

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 24 (CI and store builds run on Node 24 — see `.github/workflows/`)
- [pnpm](https://pnpm.io/) (`npm i -g pnpm`) — see `packageManager` in `package.json` for the exact pinned version

### Install

```bash
git clone https://github.com/lbragile/TabMerger.git
cd TabMerger
pnpm install
```

Copy environment files and fill in your keys:

```bash
cp .env.example .env.local
cp packages/extension/.env.example packages/extension/.env.local
cp packages/web/.env.example packages/web/.env.local
```

### Run

**Browser extension (Chrome, with HMR):**
```bash
pnpm dev:extension
```
Then load `packages/extension/.output/chrome-mv3-dev/` as an unpacked extension in `chrome://extensions`.

**Firefox:**
```bash
pnpm dev:extension:firefox
```

**Web app (Next.js):**
```bash
pnpm dev:web
```
Opens at `http://localhost:3000`.

**Both at once:**
```bash
pnpm dev
```

**Everything (database, web, extension, Stripe webhooks):**
```bash
pnpm dev:all
```
Starts Docker Desktop if needed, then local Supabase, then the web app and extension (both with HMR) and `stripe listen` forwarding to the local webhook. Every line is labelled `[db]`, `[web]`, `[ext]` or `[stripe]`. Ctrl+C stops everything except Supabase (`pnpm exec supabase stop` stops it). Without the [Stripe CLI](https://docs.stripe.com/stripe-cli) it runs the rest and says so.

### Build for production

```bash
pnpm build:extension   # Chrome MV3 build in packages/extension/.output/
pnpm build:web         # Next.js production build in packages/web/.next/
pnpm zip                # Chrome/Firefox/Edge store zips in packages/extension/.output/
```

### Quality checks

```bash
pnpm lint         # ESLint across extension + web
pnpm type-check   # TypeScript check across all packages
pnpm test         # Vitest unit tests (extension, web, shared)
pnpm test:e2e     # Playwright E2E (web app)
pnpm test:visual  # Playwright visual regression (extension + web)
pnpm scan-secrets # Check staged files for API keys / PII
```

See `CLAUDE.md` for the full command reference, including extension-specific integration/E2E
test commands. CI runs the extension's visual regression as an informational (non-blocking) check
against Linux baselines; see `docs/VISUAL_REGRESSION.md` for how to regenerate them.

---

## Project structure

```
TabMerger/
  packages/
    extension/   # WXT browser extension (React 18, Tailwind, shadcn/ui, Zustand, TanStack Query)
    web/         # Next.js 15 marketing site + dashboard (Supabase, Stripe, Claude AI)
    shared/      # Shared TypeScript types and constants
    demo/        # Remotion + Playwright walkthrough-video pipeline (dev tooling, not shipped)
  supabase/      # Database migrations and RLS policies
  docs/          # Architecture, feature roadmap, and integration guides
  scripts/       # Dev tooling (secret scanning, setup helpers)
  .github/       # CI/CD workflows (ci.yml, publish.yml, deploy-web.yml)
  .claude/       # AI agent definitions for development
```

See [`docs/`](docs/) for architecture, the release process, and other design notes.

---

## Releases and branches

`main` is the default branch; every push runs the full CI gate suite. Releases are cut by
`semantic-release`: stable versions from `main` (to the public store listings, after a
maintainer approval) and prereleases from the `beta` branch (to a private Chrome Web Store
beta listing). See
[`docs/PUBLISHING.md`](docs/PUBLISHING.md) and [`docs/RELEASE_SANITY_CHECK.md`](docs/RELEASE_SANITY_CHECK.md).

---

## Accessibility

See [`ACCESSIBILITY.md`](ACCESSIBILITY.md) for what we aim for, the known limitations, and how to
report an accessibility barrier.

---

## Contributing

See [`.github/CONTRIBUTING.md`](.github/CONTRIBUTING.md) for the contribution workflow and
commit message conventions, and [`docs/`](docs/) for architecture decisions, roadmap, and
integration guides.

Before committing, the pre-commit hook scans for secrets and API keys. Run it manually:

```bash
pnpm scan-secrets
```

---

## License

Copyright (c) 2020-2026 Lior Bragilevsky. All rights reserved. You may read and review this code,
and contributions are welcome (see [CONTRIBUTING](.github/CONTRIBUTING.md)); copying, reusing, or
redistributing it requires written permission. See [LICENSE.md](LICENSE.md) (PolyForm Strict
1.0.0 plus the terms above it). Using the TabMerger extension itself is covered by the
[Terms of Service](https://tabmerger.com/terms).
