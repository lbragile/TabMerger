import { headers } from 'next/headers'
import { detectInstallBrowser, type InstallBrowser } from '@/lib/installBrowser'

// The pure helpers live in lib/installBrowser.ts so client code can import them without pulling
// in `next/headers`; they are re-exported here for the server callers that already use this file.
export { INSTALL_BROWSERS, detectInstallBrowser, isInstallBrowser, orderInstallBrowsers } from '@/lib/installBrowser'
export type { InstallBrowser } from '@/lib/installBrowser'

/**
 * The visitor's browser, from this request's User-Agent header.
 *
 * Server only, and only for pages that render per request anyway (the dashboard, a share link):
 * reading the header makes the calling route dynamic. Prerendered pages leave the install
 * components' `browser` prop unset instead, and they pick the visitor's browser after hydration
 * (`byVisitorBrowser`, `useDetectedBrowser`).
 */
export async function getVisitorBrowser(): Promise<InstallBrowser> {
  const requestHeaders = await headers()
  return detectInstallBrowser(requestHeaders.get('user-agent'))
}
