/**
 * Static guard for pages Next renders on demand in static mode.
 *
 * The root layout (`app/layout.tsx`) reads the locale with next-intl's `getLocale()`, which reads
 * a request header, so every page must be rendered per request. Next decides that by itself only
 * when it prerenders at least one path at build time and sees the header read. A page whose
 * `generateStaticParams` returns an empty list (the blog's `/page/<n>` routes before any listing had
 * a second page) is marked ● with no paths, and every URL it then renders on demand, a 404 or a
 * redirect included, fails with digest DYNAMIC_SERVER_USAGE (a 500). `setRequestLocale` in the page
 * does not help: the root layout reads the header before the page runs.
 *
 * So a page that lists its params must either refuse unlisted ones (`dynamicParams = false`) or be
 * rendered per request (`dynamic = 'force-dynamic'`), and no page may opt into static or ISR
 * rendering. `next dev` never shows the bug (it renders everything per request), so the e2e suite
 * cannot catch it.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join, sep } from 'node:path'
import { describe, expect, it } from 'vitest'

const APP_DIR = 'app'

/** Every `page.tsx` under `app/`, as a posix path relative to the package root. */
function pageFiles(): string[] {
  return (readdirSync(APP_DIR, { recursive: true }) as string[])
    .filter((file) => /(^|[\\/])page\.tsx$/.test(file))
    .map((file) => join(APP_DIR, file).split(sep).join('/'))
    .sort()
}

const GENERATES_PARAMS = /export\s+(?:async\s+)?(?:function\s+generateStaticParams\b|const\s+generateStaticParams\b)/
const REFUSES_UNLISTED = /export\s+const\s+dynamicParams\s*=\s*false\b/
const FORCE_DYNAMIC = /export\s+const\s+dynamic\s*=\s*['"]force-dynamic['"]/
const STATIC_OPT_IN = /export\s+const\s+(?:revalidate\s*=|dynamic\s*=\s*['"](?:force-static|error)['"])/

describe('pages rendered on demand', () => {
  const pages = pageFiles()

  it('finds the localized pages, including the paged blog listings', () => {
    expect(pages).toContain('app/[locale]/(marketing)/blog/page/[n]/page.tsx')
    expect(pages).toContain('app/[locale]/(marketing)/blog/tags/[tag]/page/[n]/page.tsx')
    expect(pages.length).toBeGreaterThan(20)
  })

  it('the premise still holds: the root layout reads the locale per request', () => {
    // If this fails, pages may be able to render statically now: revisit the rules below rather
    // than deleting the test.
    expect(readFileSync(join(APP_DIR, 'layout.tsx'), 'utf8')).toMatch(/\bgetLocale\(\)/)
  })

  it('a page with generateStaticParams refuses unlisted params or renders per request', () => {
    const atRisk = pages.filter((file) => {
      const source = readFileSync(file, 'utf8')
      return GENERATES_PARAMS.test(source) && !REFUSES_UNLISTED.test(source) && !FORCE_DYNAMIC.test(source)
    })
    expect(atRisk).toEqual([])
  })

  it('no page opts into static or ISR rendering', () => {
    expect(pages.filter((file) => STATIC_OPT_IN.test(readFileSync(file, 'utf8')))).toEqual([])
  })

  it('the paged blog listings render per request', async () => {
    for (const mod of [
      await import('@/app/[locale]/(marketing)/blog/page/[n]/page'),
      await import('@/app/[locale]/(marketing)/blog/tags/[tag]/page/[n]/page'),
    ]) {
      expect((mod as { dynamic?: string }).dynamic).toBe('force-dynamic')
      expect('generateStaticParams' in mod).toBe(false)
    }
  })
})
