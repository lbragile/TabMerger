import { useTranslations } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { Button } from '@/components/ui/button'
import { STORE_ICON } from './BrowserIcons'
import { StoreLink } from '@/components/StoreLink'
import { AI_AVAILABILITY } from '@/lib/aiFlag'
import { getStoreLinks } from '@/lib/storeLinks'
import { byVisitorBrowser } from '@/components/byVisitorBrowser'
import type { InstallBrowser } from '@/lib/installBrowser'

/** The `home.finalCta` button label for each browser. */
const INSTALL_LABEL = {
  chrome: 'installChrome',
  firefox: 'installFirefox',
  edge: 'installEdge',
} as const satisfies Record<InstallBrowser, string>

interface FinalCtaProps {
  /**
   * The browser the button installs for. Unset (prerendered pages): the visitor's browser, read in
   * the browser after hydration (Chrome in the HTML).
   */
  browser?: InstallBrowser
}

export function FinalCta({ browser }: FinalCtaProps = {}) {
  // Server component: the links follow the deployment answering this request.
  const storeLinks = getStoreLinks()
  const t = useTranslations('home.finalCta')

  const installButton = (b: InstallBrowser) => {
    const Icon = STORE_ICON[b]
    return (
      // Wraps instead of running off a phone screen when the label is long (another language);
      // one line, at the usual 44px, whenever it fits.
      <Button size="lg" className="gap-2 h-auto min-h-11 max-w-full whitespace-normal py-2 text-center" asChild>
        <StoreLink href={storeLinks[b]}>
          <Icon size={18} />
          {t(INSTALL_LABEL[b])}
        </StoreLink>
      </Button>
    )
  }

  return (
    // id="install": where /download sends a browser that can't install the extension.
    <section id="install" className="scroll-mt-16 py-16 sm:py-[72px] px-6 sm:px-11 bg-surface2">
      <div className="container max-w-[720px] text-center">
        <h2 className="font-semibold tracking-tight mb-3 text-[28px] sm:text-[34px] leading-tight">
          {t('title')}
        </h2>
        <p className="text-text2 mb-7 text-[15.5px]">
          {AI_AVAILABILITY.any ? t('leadAi') : t('leadNoAi')}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {browser ? installButton(browser) : byVisitorBrowser(installButton)}
          <Link href="/faq" className="text-[13.5px] text-text2 hover:text-primary transition-colors">
            {t('faq')}
          </Link>
        </div>
      </div>
    </section>
  )
}
