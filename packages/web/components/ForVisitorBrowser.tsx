'use client'

import type { ReactNode } from 'react'
import { useDetectedBrowser } from '@/lib/hooks/useDetectedBrowser'
import type { InstallBrowser } from '@/lib/installBrowser'

/**
 * Shows the variant for the visitor's browser (`useDetectedBrowser`: Chrome in the prerendered
 * HTML, the real one after hydration). The variants are rendered by the server
 * (`byVisitorBrowser`), so server components keep doing the translating and the deployment's
 * store links; this only picks one.
 */
export function ForVisitorBrowser(variants: Record<InstallBrowser, ReactNode>) {
  return variants[useDetectedBrowser()]
}
