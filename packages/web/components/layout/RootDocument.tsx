import type { Metadata } from 'next'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import { ThemeProvider } from '@/components/theme-provider'
import { AppToaster } from '@/components/AppToaster'
import { PostHogProvider } from '@/components/posthog-provider'
import { DeferredOnLoad } from '@/components/DeferredOnLoad'
import { CookieConsentBanner } from '@/components/consent/CookieConsentBanner'
import { ConsentedGoogleAnalytics } from '@/components/consent/ConsentedGoogleAnalytics'
import { LocaleDirectionProvider } from '@/components/DirectionProvider'
import { cn, getMetadataBase } from '@/lib/utils'
import { siteMetadata } from '@/lib/seo'
import { noFlashThemeScript } from '@/lib/themeScript'
import { geistMono, geistSans, scriptFontClass } from '@/lib/fonts'
import { clientMessages, type Messages } from '@/i18n/messages'
import { localeDirection, type AppLocale } from '@/i18n/locales'
import '@/app/globals.css'

/**
 * Site-wide metadata every root layout (and the global 404) starts from: the metadata base, the
 * locale's title template and fallback cards (`siteMetadata`), and the Search Console
 * verification. Pages that are indexed set their own cards through `pageMetadata()`.
 */
export async function rootMetadata(locale: AppLocale): Promise<Metadata> {
  return {
    metadataBase: getMetadataBase(),
    ...(await siteMetadata(locale)),
    verification: {
      google: 'OW3tfEcFL_xiCb5p0XfnF7B1BILkp-gkxDuNg4XZFK8',
    },
  }
}

/**
 * The `<html>` document shared by the site's root layouts: `app/[locale]/layout.tsx` (the
 * translated site, prerendered per locale), `app/(unlocalized)/layout.tsx` (`/auth/*`, whose
 * locale is negotiated per request) and `app/global-not-found.tsx` (URLs that match no page).
 *
 * `lang` and `dir` follow `locale`, and so do Radix's direction (DirectionProvider) and, for
 * Arabic, Hebrew and Persian, the script font (lib/fonts.ts). Client Components get their
 * namespaces of the locale's catalog. Reads nothing from the request itself: the caller passes the
 * locale, so a page whose locale comes from its URL stays static.
 */
export async function RootDocument({ locale, children }: { locale: AppLocale; children: React.ReactNode }) {
  const messages = (await getMessages({ locale })) as Messages

  return (
    <html lang={locale} dir={localeDirection(locale)} suppressHydrationWarning>
      {/* The rule only recognises root layouts by their app/ path; this is their App Router
          document, where `next/head` (Pages Router) doesn't apply. */}
      {/* eslint-disable-next-line @next/next/no-head-element */}
      <head>
        <script dangerouslySetInnerHTML={{ __html: noFlashThemeScript }} />
      </head>
      <body className={cn(geistSans.variable, geistMono.variable, scriptFontClass(locale), 'font-sans')}>
        <NextIntlClientProvider locale={locale} messages={clientMessages(messages)}>
          <LocaleDirectionProvider locale={locale}>
            <ThemeProvider>
              {children}
              <AppToaster />
              {/* Asks before Google Analytics and PostHog may use cookies (lib/consent.ts). */}
              <CookieConsentBanner />
            </ThemeProvider>
          </LocaleDirectionProvider>
        </NextIntlClientProvider>
        {/* Measurement loads after the page has, never during it: it needs none of the first
            paint's bandwidth or main-thread time. Both follow the visitor's cookie choice. */}
        <DeferredOnLoad>
          <PostHogProvider />
          {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
            <ConsentedGoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID} />
          )}
        </DeferredOnLoad>
      </body>
    </html>
  )
}
