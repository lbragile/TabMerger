import { BlogIndexView, listingMetadata, resolveListingPage } from '@/components/blog/BlogIndexView'

interface BlogPageProps {
  params: Promise<{ locale: string; n: string }>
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
