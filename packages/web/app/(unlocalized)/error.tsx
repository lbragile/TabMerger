'use client'

import { RootError } from '@/components/errors/RootError'
import type { ErrorBoundaryProps } from '@/components/errors/ErrorBoundaryView'

/** 500 page for this root layout's pages that no nearer boundary catches (`RootError`). */
export default function RootErrorBoundary(props: ErrorBoundaryProps) {
  return <RootError {...props} />
}
