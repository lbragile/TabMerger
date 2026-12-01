import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'

vi.mock('next/font/google', () => ({
  Geist: () => ({ variable: 'x' }),
  Geist_Mono: () => ({ variable: 'y' }),
  Noto_Sans_Arabic: () => ({ variable: 'z' }),
  Noto_Sans_Hebrew: () => ({ variable: 'z' }),
}))

const appDir = join(__dirname, '..', 'app')

describe('social preview image', () => {
  it('root metadata sets an absolute metadataBase', async () => {
    const { generateMetadata } = await import('@/app/[locale]/layout')
    const metadata = await generateMetadata({ params: Promise.resolve({ locale: 'en' }) })
    expect(metadata.metadataBase).toBeInstanceOf(URL)
    expect(metadata.twitter).toMatchObject({ card: 'summary_large_image' })
  })

  it('root metadata names the social image: its cards replace the app/ file-convention ones', async () => {
    // The root layouts sit below app/, so their openGraph/twitter objects replace the ones Next
    // builds from app/opengraph-image.png and app/twitter-image.png for every page that sets none.
    const { generateMetadata } = await import('@/app/[locale]/layout')
    const metadata = await generateMetadata({ params: Promise.resolve({ locale: 'en' }) })
    expect(metadata.openGraph).toMatchObject({ images: [expect.objectContaining({ url: '/opengraph-image.png', width: 1280 })] })
    expect(metadata.twitter).toMatchObject({ images: [expect.objectContaining({ url: '/twitter-image.png', height: 640 })] })
  })

  it('the unlocalized root layout and the global 404 start from the same site metadata', async () => {
    const { rootMetadata } = await import('@/components/layout/RootDocument')
    const site = await rootMetadata('en')
    const unlocalized = await (await import('@/app/(unlocalized)/layout')).generateMetadata()
    expect(unlocalized).toEqual(site)
    const globalNotFound = await (await import('@/app/global-not-found')).generateMetadata()
    expect(globalNotFound).toEqual({ ...site, title: 'Page not found | TabMerger' })
  })

  it.each(['opengraph-image', 'twitter-image'])('%s file convention assets exist', (name) => {
    expect(existsSync(join(appDir, `${name}.png`))).toBe(true)
    expect(existsSync(join(appDir, `${name}.alt.txt`))).toBe(true)
  })

  it('beta page names the social image itself, since its own openGraph/twitter replace the root ones', async () => {
    const mod = await import('@/app/[locale]/(marketing)/beta/page')
    const metadata = await mod.generateMetadata()
    expect(metadata.openGraph).toMatchObject({ url: '/beta', images: [expect.objectContaining({ url: '/opengraph-image.png' })] })
    expect(metadata.twitter).toMatchObject({ images: [expect.objectContaining({ url: '/twitter-image.png' })] })
  })
})
