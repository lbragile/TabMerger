import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RootDocument, rootMetadata } from '@/components/layout/RootDocument'
import { DEFAULT_LOCALE, isAppLocale, LOCALES } from '@/i18n/locales'

interface LocaleLayoutProps {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}

/** Every routable locale (`en`, plus the pseudo-locale in development and tests). */
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

// Fallback cards for pages that set none (the signed-in app, a `notFound()` page). Indexable
// pages set their own through `pageMetadata()` (lib/seo.ts).
export async function generateMetadata({ params }: Pick<LocaleLayoutProps, 'params'>): Promise<Metadata> {
  const { locale } = await params
  return rootMetadata(isAppLocale(locale) ? locale : DEFAULT_LOCALE)
}

/**
 * Root layout of the translated site (marketing pages, blog, dashboard, account): the `<html>`
 * document, in this segment's language. The proxy rewrites an unprefixed path to the default
 * locale (`/pricing` is served as `/en/pricing`), so `locale` always comes from the URL and is
 * untrusted: anything that isn't a routable locale is a 404.
 *
 * Being the root layout is what lets these pages be prerendered: the locale is a root parameter
 * (`next/root-params`, read by i18n/request.ts), so nothing here or below reads a request header
 * just to learn the language. Routes outside this segment have their own root layout
 * (`app/(unlocalized)/layout.tsx`), and URLs that match no page get `app/global-not-found.tsx`.
 */
export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params
  if (!isAppLocale(locale)) notFound()
  return <RootDocument locale={locale}>{children}</RootDocument>
}
