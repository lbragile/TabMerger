/**
 * Guards for the prerendered site (`○`/`●` in the `next build` route table).
 *
 * The `<html>` document lives in the `[locale]` root layout and the locale is a root parameter
 * (`next/root-params`, read by i18n/request.ts), so the public pages render once per locale at
 * build time instead of on every request. One request-time read anywhere in a page's tree (the
 * request's headers or cookies, `searchParams`, `force-dynamic`, a `getLocale()` that falls back
 * to the proxy's header) quietly turns it back into a per-request render, which is what used to
 * run all of them on the server. These checks catch the known ways that happens; the build's
 * route table is the final word.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, sep } from 'node:path'
import { describe, expect, it } from 'vitest'

const APP_DIR = 'app'
const MARKETING_DIR = 'app/[locale]/(marketing)'

/** Every file named `name` under `dir`, as posix paths relative to the package root. */
function filesNamed(dir: string, name: RegExp): string[] {
  return (readdirSync(dir, { recursive: true }) as string[])
    .filter((file) => name.test(file))
    .map((file) => join(dir, file).split(sep).join('/'))
    .sort()
}

const read = (file: string) => readFileSync(file, 'utf8')

/**
 * Marketing pages that render per request on purpose:
 * - `beta`: answers 404 on production, decided by the running deployment.
 * - `share/[slug]`: a shared bundle stored in the database, looked up per link.
 * - `uninstalled`: reads the query string the extension opens it with.
 */
const PER_REQUEST_PAGES = new Set([
  `${MARKETING_DIR}/beta/page.tsx`,
  `${MARKETING_DIR}/share/[slug]/page.tsx`,
  `${MARKETING_DIR}/uninstalled/page.tsx`,
])

/** Request-time reads that make a page render per request. */
const REQUEST_TIME = [
  /export\s+const\s+dynamic\s*=\s*['"]force-dynamic['"]/,
  /\b(?:headers|cookies|connection|draftMode)\(\)/,
  /\bgetVisitorBrowser\(/,
  // A server page reading its `searchParams` prop (a client `useSearchParams()` inside Suspense
  // keeps the page static).
  /\bawait\s+(?:props\.)?searchParams\b/,
  /from\s+['"]@\/lib\/supabase\/server['"]/,
]

describe('root layouts', () => {
  it('has no app/layout.tsx: the document is in the [locale] root layout', () => {
    // A layout above `[locale]` would make it a nested layout again, and `[locale]` would stop
    // being a root parameter.
    expect(existsSync(join(APP_DIR, 'layout.tsx'))).toBe(false)
    expect(read('app/[locale]/layout.tsx')).toMatch(/<RootDocument locale=\{locale\}>/)
  })

  it('reads the locale from the URL, not from the request', () => {
    for (const file of ['app/[locale]/layout.tsx', 'components/layout/RootDocument.tsx']) {
      const source = read(file)
      expect(source, file).not.toMatch(/\bgetLocale\(\)/)
      for (const pattern of REQUEST_TIME) expect(source, file).not.toMatch(pattern)
    }
  })

  it('i18n/request.ts takes the root parameter first and touches the request only without one', () => {
    const source = read('i18n/request.ts')
    expect(source).toMatch(/from 'next\/root-params'/)
    // Destructuring `requestLocale` calls next-intl's getter, which reads headers() at once.
    expect(source).not.toMatch(/getRequestConfig\(async\s*\(\s*\{/)
  })

  it('URLs that match no page get the global 404 (two root layouts, so no root not-found.tsx)', async () => {
    expect(existsSync(join(APP_DIR, 'global-not-found.tsx'))).toBe(true)
    expect(existsSync(join(APP_DIR, 'not-found.tsx'))).toBe(false)
    const { default: config } = await import('../next.config')
    expect(config.experimental?.globalNotFound).toBe(true)
  })
})

describe('marketing pages', () => {
  const pages = filesNamed(MARKETING_DIR, /(^|[\\/])page\.tsx$/)

  it('finds the marketing pages, the blog included', () => {
    expect(pages).toContain(`${MARKETING_DIR}/page.tsx`)
    expect(pages).toContain(`${MARKETING_DIR}/blog/[slug]/page.tsx`)
    expect(pages.length).toBeGreaterThan(15)
    for (const page of PER_REQUEST_PAGES) expect(pages).toContain(page)
  })

  it('read nothing from the request, apart from the listed per-request pages', () => {
    const perRequest = pages.filter((file) => REQUEST_TIME.some((pattern) => pattern.test(read(file))))
    expect(perRequest).toEqual([...PER_REQUEST_PAGES].sort())
  })

  it('their shared layout and its Navbar and Footer read nothing from the request either', () => {
    for (const file of [
      `${MARKETING_DIR}/layout.tsx`,
      'components/layout/Navbar.tsx',
      'components/layout/Footer.tsx',
    ]) {
      const source = read(file)
      for (const pattern of REQUEST_TIME) expect(source, file).not.toMatch(pattern)
    }
  })
})

describe('the blog', () => {
  it('is revalidated hourly, so a scheduled post goes live without a deploy', async () => {
    const layout = await import('@/app/[locale]/(marketing)/blog/layout')
    expect(layout.revalidate).toBe(3600)
  })

  it('renders paged listings on their first visit and caches them, refusing nothing up front', async () => {
    for (const mod of [
      await import('@/app/[locale]/(marketing)/blog/page/[n]/page'),
      await import('@/app/[locale]/(marketing)/blog/tags/[tag]/page/[n]/page'),
    ]) {
      // The page count grows as scheduled posts go live, so new numbers must stay reachable.
      expect(mod.generateStaticParams()).toEqual([])
      expect('dynamicParams' in mod).toBe(false)
      expect('dynamic' in mod).toBe(false)
    }
  })

  it('lists every post at build time and refuses any other slug', async () => {
    const post = await import('@/app/[locale]/(marketing)/blog/[slug]/page')
    expect(post.dynamicParams).toBe(false)
    expect(post.generateStaticParams().length).toBeGreaterThan(0)
  })
})
