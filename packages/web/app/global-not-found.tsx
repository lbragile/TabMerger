import type { Metadata } from 'next'
import { getLocale } from 'next-intl/server'
import { NotFoundPage, notFoundMetadata } from '@/components/errors/NotFoundPage'
import { RootDocument, rootMetadata } from '@/components/layout/RootDocument'
import { TITLE_TEMPLATE } from '@/lib/seo'
import { DEFAULT_LOCALE, isAppLocale, type AppLocale } from '@/i18n/locales'

/**
 * The language of a URL that matched no page: the proxy's locale header for a localized path
 * (`/es/nope` is Spanish, `/nope` English), else the visitor's negotiated language
 * (`/auth/nope`, `/api/nope`); see i18n/request.ts.
 */
async function requestLocale(): Promise<AppLocale> {
  const locale = await getLocale()
  return isAppLocale(locale) ? locale : DEFAULT_LOCALE
}

// No layout above this file, so nothing applies the site's title template: it is applied here.
export async function generateMetadata(): Promise<Metadata> {
  const [site, notFound] = await Promise.all([rootMetadata(await requestLocale()), notFoundMetadata()])
  return { ...site, title: TITLE_TEMPLATE.replace('%s', String(notFound.title)) }
}

/**
 * The 404 page for every URL that matches no page (`experimental.globalNotFound` in
 * next.config.ts). The site has two root layouts, `app/[locale]/layout.tsx` and
 * `app/(unlocalized)/layout.tsx`, so there is no single layout to put a root `not-found.tsx`
 * under: Next renders this file on its own, so it brings the whole document (RootDocument).
 * Rendered per request, which is what lets it answer in the URL's language.
 *
 * `notFound()` calls inside a page use that root layout's `not-found.tsx` instead.
 */
export default async function GlobalNotFound() {
  return (
    <RootDocument locale={await requestLocale()}>
      <NotFoundPage />
    </RootDocument>
  )
}
