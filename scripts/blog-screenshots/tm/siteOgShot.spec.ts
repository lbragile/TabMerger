// The popup capture inside the site-wide social card (packages/web/app/opengraph-image.png, also
// the README hero): the real TabMerger popup, production build, 800×600 at 2x, dark, English, as a
// store user sees it (no AI header button, no Free-limit banner). Run it through ../siteOg.mjs,
// which also composes the card; see ../README.md.
//
//   BLOG_OUT=<raw> BLOG_THEME=dark TM_E2E_EXT_DIR=<abs build dir> \
//     pnpm --filter @tabmerger/extension exec playwright test -c scripts/blog-screenshots/tm/playwright.siteog.config.mjs
import { expect } from '../../../packages/extension/e2e/fixtures';
import { openPopup, seedIdb, seedSettings } from '../../../packages/extension/e2e/helpers';
import { DEV, NEWS, THEME, TRIP, dismissToasts, fav, openSettingsData, openWindow, pick, routeStubs, settle, shot, test } from './shotHelpers';
import type { BrowserContext, Page } from '@playwright/test';

test.setTimeout(180_000);

const tab = (title: string, url: string, now: number) => ({ id: 0, title, url, favIconUrl: fav(new URL(url).hostname), savedAt: now });

/** Four saved groups; Work (two named windows) is the one shown open. */
function groups(now: number) {
  return [
    { id: 'siteognow01', name: 'Now Open', permanent: true, color: 'rgba(128, 128, 128, 1)', windows: [] },
    {
      id: 'siteogwork1', name: 'Work', color: 'rgba(59, 130, 246, 1)', starred: true,
      windows: [
        { id: 901, name: 'Planning', incognito: false, focused: false, tabs: [
          tab('Inbox - Gmail', 'https://mail.google.com/mail/u/0/', now),
          tab('Calendar - Week of Nov 30', 'https://calendar.google.com/calendar/u/0/r/week', now),
          tab('Q1 roadmap - Google Docs', 'https://docs.google.com/document/d/1q1-roadmap/edit', now),
        ] },
        { id: 902, name: 'Code review', incognito: false, focused: false, tabs: [
          tab('Pull requests · lbragile/TabMerger', 'https://github.com/lbragile/TabMerger/pulls', now),
          tab('Fetch API - Web APIs | MDN', 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API', now),
          tab("Newest 'javascript' Questions - Stack Overflow", 'https://stackoverflow.com/questions/tagged/javascript', now),
          tab('TypeScript: Documentation', 'https://www.typescriptlang.org/docs/', now),
        ] },
      ],
    },
    {
      id: 'siteogread1', name: 'Reading list', color: 'rgba(34, 197, 94, 1)',
      windows: [{ id: 906, incognito: false, focused: false, tabs: [
        tab('Tab (interface) - Wikipedia', 'https://en.wikipedia.org/wiki/Tab_(interface)', now),
        tab('chrome.tabs API | Chrome for Developers', 'https://developer.chrome.com/docs/extensions/reference/api/tabs', now),
      ] }],
    },
    {
      id: 'siteogthes1', name: 'Thesis sources', color: 'rgba(168, 85, 247, 1)',
      windows: [
        { id: 903, name: 'Papers', incognito: false, focused: false, tabs: [
          tab('[1706.03762] Attention Is All You Need', 'https://arxiv.org/abs/1706.03762', now),
          tab('Spaced repetition - Wikipedia', 'https://en.wikipedia.org/wiki/Spaced_repetition', now),
        ] },
        { id: 904, name: 'Tools', incognito: false, focused: false, tabs: [
          tab('Google Scholar', 'https://scholar.google.com/', now),
          tab('Zotero | Your personal research assistant', 'https://www.zotero.org/', now),
        ] },
      ],
    },
    {
      id: 'siteogtrip1', name: 'Trip to Lisbon', color: 'rgba(249, 115, 22, 1)',
      windows: [{ id: 905, incognito: false, focused: false, tabs: [
        tab('Lisbon – Travel guide at Wikivoyage', 'https://en.wikivoyage.org/wiki/Lisbon', now),
        tab('The Man in Seat 61 | The train travel guide', 'https://www.seat61.com/', now),
        tab('Weather for Lisbon, Portugal', 'https://www.timeanddate.com/weather/portugal/lisbon', now),
      ] }],
    },
  ].map((g) => ({ ...g, updatedAt: now }));
}

/** Opens the popup at 800×600 with the groups and the theme seeded (as popupWithGroups in shotHelpers). */
async function popup(context: BrowserContext, extensionId: string, now: number) {
  await routeStubs(context);
  const page = await openPopup(context, extensionId);
  await page.setViewportSize({ width: 800, height: 600 });
  await page.emulateMedia({ colorScheme: THEME, reducedMotion: 'reduce' });
  await expect(page.locator('[data-sidebar-group-index="0"]')).toBeVisible();
  await seedIdb(page, groups(now));
  await seedSettings(page, { appSettings: { theme: THEME }, activeGroupIndex: 0 });
  await page.evaluate((t) => localStorage.setItem('tabmerger-theme', t), THEME);
  await page.reload({ waitUntil: 'networkidle' });
  const [sw] = context.serviceWorkers();
  return { page, sw };
}

/** Closes the "approaching the free limit" banner, if shown: a store user can close it too. */
async function dismissLimitBanner(page: Page) {
  const banner = page.getByText(/approaching the free limit/);
  if (await banner.isVisible().catch(() => false)) {
    await page.getByRole('button', { name: 'Dismiss', exact: true }).first().click();
    await page.waitForTimeout(400);
  }
}

test('site social card popup', async ({ context, extensionId }) => {
  const { page, sw } = await popup(context, extensionId, Date.now());
  await openWindow(context, sw, DEV.slice(0, 3));
  await openWindow(context, sw, NEWS);
  await settle(context, page, 'Hacker News');

  // A real auto-save of the open tabs (Settings → Data → Auto-save now), so Auto-saved has one.
  const settings = await openSettingsData(page);
  await settings.getByRole('switch', { name: /^auto-save open tabs$/i }).click();
  await page.waitForTimeout(800);
  await pick(page, settings, 'Schedule', 'Every hour');
  await settings.getByRole('button', { name: 'Auto-save now' }).click();
  await page.waitForTimeout(1500);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(600);
  await dismissToasts(page);

  // A real closed window, so Recently closed has entries.
  const trip = await openWindow(context, sw, TRIP.slice(0, 3));
  await sw.evaluate(async (id: number) => chrome.windows.remove(id), trip);
  await sw.evaluate(() => new Promise((r) => setTimeout(r, 1200)));
  await page.bringToFront();

  // A saved session, shown expanded in the sidebar.
  await page.getByRole('button', { name: 'Save current session' }).click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Session name').fill('Monday plan');
  await dialog.getByRole('radio', { name: 'Cyan' }).check({ force: true });
  await dialog.getByRole('button', { name: /^save$/i }).click();
  await expect(dialog).toHaveCount(0);
  await dismissToasts(page);
  const sessions = page.getByRole('button', { name: /^sessions \(/i });
  if ((await sessions.getAttribute('aria-expanded')) !== 'true') await sessions.click();

  await page.getByRole('button', { name: 'Work', exact: true }).click();
  await dismissLimitBanner(page);
  await page.waitForTimeout(800);
  await page.waitForFunction(() => Array.from(document.images).every((i) => i.complete));
  // What a store user sees: AI is "coming soon" (off in store builds), so no AI header button.
  await expect(page.getByRole('button', { name: /pro ai|\bai\b/i })).toHaveCount(0);
  await expect(page.getByText(/approaching the free limit/)).toHaveCount(0);
  expect(THEME).toBe('dark');
  await shot(page, 'site-og', 'popup');
});
