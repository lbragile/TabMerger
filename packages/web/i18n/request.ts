import { hasLocale } from 'next-intl'
import { getRequestConfig } from 'next-intl/server'
import { cookies, headers } from 'next/headers'
import { locale as rootLocale } from 'next/root-params'
import { routing } from './routing'
import { loadMessages } from './messages'
import { LOCALE_COOKIE, negotiateLocale } from './negotiate'

/**
 * Per-request next-intl config. Pages under `app/[locale]/` get their locale from the `[locale]`
 * root parameter (`next/root-params`): no request header or cookie is read, so those pages are
 * prerendered at build time. Anything that isn't a routable locale falls back to the default (the
 * `[locale]` layout has already answered 404 for an unknown segment).
 *
 * Without a root parameter (the `(unlocalized)` root layout: `/auth/*`, `/sentry-test`; and
 * `app/global-not-found.tsx`), the locale is the proxy's locale header (set for a localized URL
 * that matched no page, `/es/nope`), else the `NEXT_LOCALE` cookie, then `Accept-Language`
 * (`negotiate.ts`), so those pages speak the visitor's language while keeping their unprefixed
 * URLs. Those reads make only those routes dynamic.
 *
 * `params.requestLocale` is a getter that reads `headers()` as soon as it is touched, so it is
 * read only on that fallback path: destructuring it in the signature would make every page
 * dynamic again.
 *
 * No `timeZone`: the site formats dates in the reader's browser or with an explicit zone,
 * exactly as it did before translation.
 */
export default getRequestConfig(async (params) => {
  const segment = await rootLocale()
  const locale = segment ?? (await params.requestLocale) ?? (await negotiatedLocale())
  const resolved = hasLocale(routing.locales, locale) ? locale : routing.defaultLocale
  return { locale: resolved, messages: await loadMessages(resolved) }
})

/** The visitor's language for a route without a `[locale]` segment: cookie, then Accept-Language. */
async function negotiatedLocale(): Promise<string> {
  const [cookieStore, headerList] = await Promise.all([cookies(), headers()])
  return negotiateLocale(
    cookieStore.get(LOCALE_COOKIE)?.value,
    headerList.get('accept-language'),
    routing.locales,
    routing.defaultLocale
  )
}
