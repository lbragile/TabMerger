import { NotFoundPage, notFoundMetadata } from '@/components/errors/NotFoundPage'

/**
 * 404 for a `notFound()` call in a page under this root layout (a share link that does not exist,
 * a blog page past the end, the beta guide on production). URLs that match no page at all get
 * `app/global-not-found.tsx` instead.
 */
export const generateMetadata = notFoundMetadata

export default NotFoundPage
