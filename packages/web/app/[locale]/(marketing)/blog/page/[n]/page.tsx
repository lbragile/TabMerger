import { BlogIndexView, listingMetadata, resolveListingPage } from '@/components/blog/BlogIndexView'

interface BlogPageProps {
  params: Promise<{ locale: string; n: string }>
}

/**
 * Rendered per request, like every other page: the root layout reads the locale from a request
 * header (`getLocale()`), and a page Next prerendered from an empty `generateStaticParams` list
 * (no page 2 at build time) then fails with DYNAMIC_SERVER_USAGE for every `n` it renders on
 * demand, including the 404s and the page-1 redirect (`__tests__/on-demand-routes.test.ts`).
 */
export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: BlogPageProps) {
  const { locale, n } = await params
  return listingMetadata(await resolveListingPage(n, locale))
}

/** Pages 2 and up of the blog index (page 1 is /blog; /blog/page/1 redirects there). */
export default async function BlogIndexLaterPage({ params }: BlogPageProps) {
  const { locale, n } = await params
  const page = await resolveListingPage(n, locale)
  return BlogIndexView({ locale, page })
}
