/**
 * Which requests run proxy.ts (`config.matcher`). Every match is a function invocation even for a
 * prerendered page, so requests the proxy would only pass through untouched are left out; every
 * page, API route and root file it acts on must stay in.
 */
import { describe, expect, it, vi } from 'vitest'

vi.mock('@supabase/ssr', () => ({ createServerClient: vi.fn(() => ({ auth: { getUser: vi.fn() } })) }))

import { config } from '@/proxy'

/** Whether the proxy runs for `pathname` (the matcher is a path-to-regexp source, regex-compatible here). */
function runsFor(pathname: string): boolean {
  return config.matcher.some((source) => new RegExp(`^${source}$`).test(pathname))
}

describe('proxy matcher', () => {
  it.each([
    '/',
    '/pricing',
    '/es/pricing',
    '/blog/chrome-tab-groups',
    '/ar/blog/page/2',
    '/dashboard',
    '/auth/sign-in',
    '/api/track',
    '/api/ai/organize',
    '/robots.txt',
    '/sitemap.xml',
    '/llms.txt',
    '/sentry-test',
    '/sentry-tunnels',
    '/share/abc',
    '/download',
  ])('runs for %s', (pathname) => {
    expect(runsFor(pathname)).toBe(true)
  })

  it.each([
    '/_next/static/chunks/main.js',
    '/_next/image',
    '/favicon.ico',
    '/firefox-beta/updates.json',
    '/logo.png',
    '/opengraph-image.png',
    '/blog/chrome-tab-groups/og.png',
    '/blog/chrome-tab-groups/step-1.webp',
    '/videos/tour.mp4',
    '/videos/tour.webm',
    '/sentry-tunnel',
  ])('skips %s', (pathname) => {
    expect(runsFor(pathname)).toBe(false)
  })
})
