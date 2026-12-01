import { Children, isValidElement, Suspense, type ReactElement, type ReactNode } from 'react'
import { render, screen } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import HomePage from '@/app/[locale]/(marketing)/page'
import { ReviewsStrip } from '@/components/marketing/ReviewsStrip'
import { ReviewsStripSkeleton } from '@/components/marketing/ReviewsStripSkeleton'

// The page is prerendered: reading the request's headers would render it per request.
const headersRead = vi.hoisted(() => vi.fn())
vi.mock('next/headers', () => ({
  headers: async () => {
    headersRead()
    return new Headers()
  },
}))
vi.mock('@/components/marketing/Hero', () => ({
  Hero: ({ browser }: { browser?: string }) => <div data-browser={browser}>hero</div>,
}))
vi.mock('@/components/marketing/ReviewsStrip', () => ({ ReviewsStrip: () => <div>reviews</div> }))
vi.mock('@/components/marketing/Features', () => ({ Features: () => <div>features</div> }))
const teaser = vi.hoisted(() => ({ props: null as Record<string, unknown> | null }))
vi.mock('@/components/marketing/PricingTeaser', () => ({
  PricingTeaserForVisitor: (props: Record<string, unknown>) => {
    teaser.props = props
    return <div>pricing-teaser</div>
  },
}))
vi.mock('@/components/marketing/FinalCta', () => ({ FinalCta: () => <div>final-cta</div> }))
const getCurrentPlan = vi.hoisted(() => vi.fn())
vi.mock('@/lib/currentPlan', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/currentPlan')>()),
  getCurrentPlan,
}))

describe('HomePage', () => {
  it('no longer renders the removed Testimonials section', async () => {
    render(await HomePage())

    // Testimonials.tsx was deleted in favor of the ReviewsStrip marquee — its
    // review-attribution copy must never appear on the home page.
    expect(screen.queryByText(/ALEX T\./i)).not.toBeInTheDocument()
    expect(screen.queryByText('hero')).toBeInTheDocument()
    expect(screen.queryByText('reviews')).toBeInTheDocument()
    expect(screen.queryByText('features')).toBeInTheDocument()
  })

  it('renders the PricingTeaser and FinalCta sections after Features', async () => {
    render(await HomePage())
    expect(screen.queryByText('pricing-teaser')).toBeInTheDocument()
    expect(screen.queryByText('final-cta')).toBeInTheDocument()
  })

  // The reviews wait on three stores. Outside a Suspense boundary the whole page waits
  // with them; inside one the rest of the page is sent first.
  describe('reviews section streaming', () => {
    type Props = { children?: ReactNode; fallback?: ReactNode }
    const sections = async () => {
      const page = (await HomePage()) as ReactElement<Props>
      return Children.toArray(page.props.children).filter(isValidElement) as ReactElement<Props>[]
    }

    it('wraps the reviews section, and only it, in a Suspense boundary', async () => {
      const boundaries = (await sections()).filter((el) => el.type === Suspense)
      expect(boundaries).toHaveLength(1)
      const inside = Children.toArray(boundaries[0].props.children).filter(isValidElement) as ReactElement[]
      expect(inside.map((el) => el.type)).toEqual([ReviewsStrip])
      // Nothing else is held back with it.
      expect((await sections()).some((el) => el.type === ReviewsStrip)).toBe(false)
    })

    it('shows the skeleton while the reviews load', async () => {
      const [boundary] = (await sections()).filter((el) => el.type === Suspense)
      const fallback = boundary.props.fallback
      expect(isValidElement(fallback) && fallback.type).toBe(ReviewsStripSkeleton)
    })

    it('keeps the section where it was on the page: after the hero, before the features', async () => {
      render(await HomePage())
      const text = document.body.textContent ?? ''
      expect(text.indexOf('hero')).toBeLessThan(text.indexOf('reviews'))
      expect(text.indexOf('reviews')).toBeLessThan(text.indexOf('features'))
    })
  })

  // The teaser stops recommending Pro to a subscriber: it reads the visitor's plan in the browser.
  describe('signed-in plan for the pricing teaser', () => {
    it('reads no session on the server: the teaser gets no plan from the page', async () => {
      render(await HomePage())
      expect(screen.getByText('pricing-teaser')).toBeInTheDocument()
      expect(teaser.props).toEqual({})
      expect(getCurrentPlan).not.toHaveBeenCalled()
    })
  })

  describe('visitor browser', () => {
    it('reads no request header: the hero and the final CTA pick the browser after hydration', async () => {
      render(await HomePage())
      expect(headersRead).not.toHaveBeenCalled()
      expect(screen.getByText('hero')).not.toHaveAttribute('data-browser')
    })
  })
})
