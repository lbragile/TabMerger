import type { Metadata } from 'next'
import { getLocale } from 'next-intl/server'
import { RootDocument, rootMetadata } from '@/components/layout/RootDocument'
import { DEFAULT_LOCALE, isAppLocale, type AppLocale } from '@/i18n/locales'

/**
 * The visitor's language for a page without a `[locale]` segment: i18n/request.ts negotiates it
 * from the `NEXT_LOCALE` cookie, then `Accept-Language`. Reading them renders these pages per
 * request, which they need anyway (the auth pages read the session).
 */
async function negotiatedLocale(): Promise<AppLocale> {
  const locale = await getLocale()
  return isAppLocale(locale) ? locale : DEFAULT_LOCALE
}

export async function generateMetadata(): Promise<Metadata> {
  return rootMetadata(await negotiatedLocale())
}

/**
 * Root layout for the pages that keep one unprefixed URL in every language (`/auth/*`, and the
 * development-only `/sentry-test`): the same document as the translated site
 * (`components/layout/RootDocument.tsx`), in the visitor's negotiated language. The route group
 * adds nothing to the URL.
 */
export default async function UnlocalizedLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument locale={await negotiatedLocale()}>{children}</RootDocument>
}
