'use client'

import { useSyncExternalStore } from 'react'
import { detectInstallBrowser, type InstallBrowser } from '@/lib/installBrowser'

const subscribeNever = () => () => {}
const readBrowser = () => detectInstallBrowser(navigator.userAgent)
const serverBrowser = (): InstallBrowser => 'chrome'

/**
 * The visitor's browser, read from `navigator.userAgent` after hydration with the same rule as
 * everywhere else (`detectInstallBrowser`); Chrome on the server and during hydration.
 *
 * The public pages are prerendered and shared by every visitor, so they can't lead with the
 * browser from the request's User-Agent header: their HTML leads with Chrome and the install
 * buttons switch once the page is live. `useSyncExternalStore` keeps hydration consistent (server
 * snapshot first) without an effect.
 */
export function useDetectedBrowser(): InstallBrowser {
  return useSyncExternalStore(subscribeNever, readBrowser, serverBrowser)
}
