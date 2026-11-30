// Renders the site-wide social card once, at authoring time: packages/web/app/opengraph-image.png
// and the identical twitter-image.png (1280×640 PNG, the size lib/seo.ts declares). The same file
// is the README's hero image. No request-time image route: Next serves these files as they are.
//
//   node scripts/blog-screenshots/siteOg.mjs [popup.png]
//
// With no argument it first captures the popup (tm/siteOgShot.spec.ts: the real popup, production
// build, 800×600 at 2x, dark, English, demo groups and a saved session) into
// scripts/blog-screenshots/.raw/site-og/, which needs TM_E2E_EXT_DIR=<absolute production build>
// built with AI off (the store default). Pass a PNG from an earlier capture to only recompose.
//
// The card: the site's dark theme, the TabMerger logo and name, the headline, the browsers and
// sync line, and the popup capture in a thin frame on the right. Kept under 1 MB (GitHub, X and
// LinkedIn all accept that). Update the alt text (messages/en/metadata.json socialImageAlt, the
// two .alt.txt files next to the images, and the README's image text) when what it shows changes.
import { createRequire } from 'module';
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..');
const WEB = path.join(REPO, 'packages', 'web');
const require = createRequire(path.join(REPO, 'packages', 'extension', 'package.json'));
const { chromium } = require('@playwright/test');

const WIDTH = 1280;
const HEIGHT = 640;
const MAX_BYTES = 1024 * 1024;

let shot = process.argv[2] && path.resolve(process.argv[2]);
if (!shot) {
  if (!process.env.TM_E2E_EXT_DIR?.trim()) {
    console.error('siteOg: set TM_E2E_EXT_DIR to an absolute production build (AI off), or pass a popup PNG');
    process.exit(1);
  }
  const raw = path.join(HERE, '.raw');
  execFileSync(
    'pnpm',
    ['--filter', '@tabmerger/extension', 'exec', 'playwright', 'test', '-c', path.join(HERE, 'tm', 'playwright.siteog.config.mjs')],
    { stdio: 'inherit', shell: process.platform === 'win32', env: { ...process.env, BLOG_OUT: raw, BLOG_THEME: 'dark' } }
  );
  shot = path.join(raw, 'site-og', 'tm-popup-dark.png');
}
if (!fs.existsSync(shot)) {
  console.error(`siteOg: no popup capture at ${shot}`);
  process.exit(1);
}

const dataUrl = (file, type) => `data:${type};base64,${fs.readFileSync(file).toString('base64')}`;

// The dark theme's tokens (app/globals.css .dark), as in og.mjs. The popup (800×600) is shown at
// 682×512, 40px from the right edge and centred vertically.
const html = `<!doctype html><html><head><meta charset="utf-8">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@600;700;800&display=swap" rel="stylesheet">
<style>
  * { box-sizing: border-box; margin: 0; }
  body { width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; font-family: Geist, system-ui, sans-serif;
    background: hsl(220 30% 7%); color: hsl(210 28% 94%); }
  .card { position: relative; width: ${WIDTH}px; height: ${HEIGHT}px; display: flex; align-items: center; justify-content: space-between;
    padding: 0 40px 0 56px; gap: 48px;
    background: radial-gradient(900px 520px at 100% 0%, hsl(193 85% 58% / 0.10), transparent 60%), hsl(220 30% 7%); }
  .copy { width: 412px; flex: none; }
  .brand { display: flex; align-items: center; gap: 18px; font-weight: 700; font-size: 38px; letter-spacing: -0.01em; }
  .brand img { width: 52px; height: 52px; }
  h1 { margin-top: 28px; font-size: 78px; line-height: 1.02; font-weight: 800; letter-spacing: -0.03em; }
  p { margin-top: 28px; font-size: 23px; line-height: 1.35; font-weight: 600; color: hsl(220 20% 71%); }
  .shot { flex: none; width: 682px; height: 512px; border-radius: 12px; overflow: hidden;
    box-shadow: 0 0 0 1px hsl(220 16% 24%), 0 30px 60px -28px rgba(0,0,0,.85); }
  .shot img { display: block; width: 682px; height: 512px; }
</style></head><body><div class="card">
  <div class="copy">
    <div class="brand"><img src="${dataUrl(path.join(WEB, 'public', 'logo.png'), 'image/png')}" alt="">TabMerger</div>
    <h1>Tab chaos in. Order out.</h1>
    <p>Chrome, Brave, Edge, Firefox · encrypted sync</p>
  </div>
  <div class="shot"><img src="${dataUrl(shot, 'image/png')}" alt=""></div>
</div></body></html>`;

const browser = await chromium.launch({ headless: true });
try {
  const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const usesGeist = await page.evaluate(() => document.fonts.check('800 78px Geist'));
  if (!usesGeist) throw new Error('siteOg: the Geist font did not load (offline?)');
  const out = path.join(WEB, 'app', 'opengraph-image.png');
  await page.screenshot({ path: out, type: 'png' });
  const size = fs.statSync(out).size;
  if (size >= MAX_BYTES) throw new Error(`siteOg: the card is ${Math.round(size / 1024)} KB, over 1 MB`);
  fs.copyFileSync(out, path.join(WEB, 'app', 'twitter-image.png'));
  console.log(`packages/web/app/opengraph-image.png and twitter-image.png: ${WIDTH}×${HEIGHT}, ${Math.round(size / 1024)} KB`);
} finally {
  await browser.close();
}
