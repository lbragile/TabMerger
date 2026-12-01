// The site social card's popup capture (siteOgShot.spec.ts); run through ../siteOg.mjs, see ../README.md.
export default {
  testDir: '.',
  testMatch: /siteOgShot\.spec\.ts/,
  workers: 1,
  retries: 0,
  reporter: 'list',
  outputDir: './results',
};
