/**
 * The site's two root layouts and its global 404, which share one document
 * (components/layout/RootDocument.tsx):
 * - `app/[locale]/layout.tsx`: the translated site, in the URL's locale (prerendered per locale).
 * - `app/(unlocalized)/layout.tsx`: `/auth/*` and `/sentry-test`, in the negotiated locale.
 * - `app/global-not-found.tsx`: URLs that match no page, in the request's locale.
 * The documents are checked as element trees: rendering an `<html>` inside RTL's container is not
 * valid DOM.
 */
import type { ReactElement, ReactNode } from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { serverIntlMock } from './helpers/intl'

// Variable names tailwind-merge won't read as font-family utilities (`cn` would drop them).
vi.mock('next/font/google', () => {
  const font = (name: string) => () => ({ variable: `var-${name}`, className: name, style: {} })
  return {
    Geist: font('geist'),
    Geist_Mono: font('geist-mono'),
    Noto_Sans_Arabic: font('noto-sans-arabic'),
    Noto_Sans_Hebrew: font('noto-sans-hebrew'),
  }
})

const request = vi.hoisted(() => ({ locale: 'en' }))
const getMessages = vi.hoisted(() => vi.fn())
vi.mock('next-intl/server', () => ({
  ...serverIntlMock,
  getLocale: async () => request.locale,
  getMessages: async (arg?: { locale?: string }) => {
    getMessages(arg)
    return serverIntlMock.getMessages()
  },
}))

import { RootDocument } from '@/components/layout/RootDocument'
import { NotFoundPage } from '@/components/errors/NotFoundPage'
import LocaleLayout from '@/app/[locale]/layout'
import UnlocalizedLayout from '@/app/(unlocalized)/layout'
import GlobalNotFound from '@/app/global-not-found'

type Element = ReactElement<Record<string, unknown> & { children?: ReactNode }>

/** The `<html>` element of a RootDocument, with its `<body>`. */
async function documentFor(locale: Parameters<typeof RootDocument>[0]['locale']) {
  const html = (await RootDocument({ locale, children: 'page' })) as Element
  const [, body] = html.props.children as Element[]
  return { html, body }
}

beforeEach(() => {
  request.locale = 'en'
  getMessages.mockClear()
})

describe('RootDocument', () => {
  it.each([
    ['en', 'ltr', ''],
    ['de', 'ltr', ''],
    ['ar', 'rtl', 'var-noto-sans-arabic'],
    ['he', 'rtl', 'var-noto-sans-hebrew'],
    ['fa', 'rtl', 'var-noto-sans-arabic'],
  ] as const)('%s: lang, dir and the script font follow the locale', async (locale, dir, scriptFont) => {
    const { html, body } = await documentFor(locale)
    expect(html.type).toBe('html')
    expect(html.props).toMatchObject({ lang: locale, dir, suppressHydrationWarning: true })
    expect(body.type).toBe('body')
    const classes = String(body.props.className).split(' ')
    expect(classes).toEqual(expect.arrayContaining(['var-geist', 'var-geist-mono', 'font-sans']))
    if (scriptFont) expect(classes).toContain(scriptFont)
    else expect(classes.some((c) => c.startsWith('var-noto'))).toBe(false)
  })

  it("loads the catalog of the locale it is given, not the request's", async () => {
    request.locale = 'de'
    await documentFor('ar')
    expect(getMessages).toHaveBeenCalledWith({ locale: 'ar' })
  })
})

describe('[locale] root layout', () => {
  it("renders the document in the URL's locale", async () => {
    request.locale = 'de'
    const document = (await LocaleLayout({ children: 'page', params: Promise.resolve({ locale: 'he' }) })) as Element
    expect(document.type).toBe(RootDocument)
    expect(document.props).toMatchObject({ locale: 'he', children: 'page' })
  })

  it('answers 404 for a segment that is not a routable locale', async () => {
    await expect(LocaleLayout({ children: null, params: Promise.resolve({ locale: 'xx' }) })).rejects.toThrow(/404/)
  })

  it("starts each page's metadata from the URL's locale", async () => {
    const { generateMetadata } = await import('@/app/[locale]/layout')
    const metadata = await generateMetadata({ params: Promise.resolve({ locale: 'en' }) })
    expect(metadata.title).toMatchObject({ template: '%s | TabMerger' })
    expect(metadata.verification).toMatchObject({ google: expect.any(String) })
  })
})

describe('(unlocalized) root layout', () => {
  it('renders the document in the negotiated locale (i18n/request.ts)', async () => {
    request.locale = 'es'
    const document = (await UnlocalizedLayout({ children: 'auth page' })) as Element
    expect(document.type).toBe(RootDocument)
    expect(document.props).toMatchObject({ locale: 'es', children: 'auth page' })
  })

  it('falls back to the default locale for anything else', async () => {
    request.locale = 'xx'
    const document = (await UnlocalizedLayout({ children: null })) as Element
    expect(document.props.locale).toBe('en')
  })
})

describe('global 404', () => {
  it("is the whole document, in the request's locale, with the 404 page in it", async () => {
    request.locale = 'ar'
    const document = (await GlobalNotFound()) as Element
    expect(document.type).toBe(RootDocument)
    expect(document.props.locale).toBe('ar')
    expect((document.props.children as Element).type).toBe(NotFoundPage)
  })
})
