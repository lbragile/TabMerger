import { notFound } from 'next/navigation'
import { BlogIndexView, listingMetadata, resolveListingPage } from '@/components/blog/BlogIndexView'
import { isBlogTag } from '@/lib/blog/tags'

interface TagPageProps {
  params: Promise<{ locale: string; tag: string; n: string }>
}

/**
 * No page is listed at build time: each one is rendered on its first visit and then cached like
 * the rest of the blog (revalidated hourly by the blog layout). The page count grows as scheduled
 * posts go live, so unlisted numbers must stay allowed (`dynamicParams` is left on); a number past
 * the end is a cached 404 and `1` a cached redirect.
 */
export function generateStaticParams() {
  return []
}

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
