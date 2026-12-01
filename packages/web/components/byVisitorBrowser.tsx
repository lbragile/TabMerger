import type { ReactNode } from 'react'
import { ForVisitorBrowser } from '@/components/ForVisitorBrowser'
import type { InstallBrowser } from '@/lib/installBrowser'

/**
 * Renders `render` once per install browser and shows the visitor's one (`ForVisitorBrowser`).
 * For server components whose install buttons lead with the visitor's browser on prerendered
 * pages, where the request's User-Agent can't be read. Keep `render` small (a button or a row of
 * buttons): every variant is sent to the browser.
 *
 * A plain server module on purpose: a helper exported from a 'use client' file can't be called
 * by a server component.
 */
export function byVisitorBrowser(render: (browser: InstallBrowser) => ReactNode): ReactNode {
  return <ForVisitorBrowser chrome={render('chrome')} firefox={render('firefox')} edge={render('edge')} />
}
