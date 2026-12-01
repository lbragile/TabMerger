/**
 * The blog is prerendered, but what it shows depends on the date: a post scheduled for a later
 * day is a 404 on production and missing from the listings until then (`isPublished` in
 * lib/blog/posts.ts). Regenerating every blog page at most once an hour (on the first visit after
 * that) lets a scheduled post go live within the hour of its date without a deploy.
 */
export const revalidate = 3600

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return children
}
