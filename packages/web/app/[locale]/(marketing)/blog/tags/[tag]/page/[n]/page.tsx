import { notFound } from 'next/navigation'
import { BlogIndexView, listingMetadata, resolveListingPage } from '@/components/blog/BlogIndexView'
import { isBlogTag } from '@/lib/blog/tags'

interface TagPageProps {
  params: Promise<{ locale: string; tag: string; n: string }>
}

/**
 * Rendered per request, like every other page: the root layout reads the locale from a request
 * header (`getLocale()`), and a page Next prerendered from an empty `generateStaticParams` list
 * (no tag with a second page at build time) then fails with DYNAMIC_SERVER_USAGE for every URL
 * it renders on demand, including the 404s and the page-1 redirect
 * (`__tests__/on-demand-routes.test.ts`).
 */
export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: TagPageProps) {
  const { locale, tag, n } = await params
  if (!isBlogTag(tag)) return {}
  return listingMetadata(await resolveListingPage(n, locale, tag), tag)
}

/** Pages 2 and up of each tag (page 1 is /blog/tags/<tag>; /…/page/1 redirects there). */
export default async function BlogTagLaterPage({ params }: TagPageProps) {
  const { locale, tag, n } = await params
  if (!isBlogTag(tag)) notFound()
  const page = await resolveListingPage(n, locale, tag)
  return BlogIndexView({ locale, page, tag })
}
