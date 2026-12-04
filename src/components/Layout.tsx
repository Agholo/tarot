import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router'
import {
  analyticsConfigured,
  getConsent,
  setConsent,
  trackPageView,
  type Consent,
} from '../lib/analytics.ts'
import ConsentBanner from './ConsentBanner.tsx'

/** 'asking' on a first visit; 'reopened' when the visitor comes back to it from the footer. */
type BannerState = 'closed' | 'asking' | 'reopened'

export default function Layout() {
  // One page view per route. The effect runs after the new page has rendered,
  // so its <title> is already in place. Query changes (the library filter) are not page views.
  const { pathname } = useLocation()
  useEffect(() => {
    // The browser's path, not the router's: it includes any sub-path the site is served from.
    trackPageView(window.location.pathname)
  }, [pathname])

  const [banner, setBanner] = useState<BannerState>(() =>
    analyticsConfigured && getConsent() === null ? 'asking' : 'closed',
  )
  const settingsButton = useRef<HTMLButtonElement>(null)

  const choose = (choice: Consent) => {
    setConsent(choice)
    // Closing the banner removes the focused button; hand focus back to where they came from.
    if (banner === 'reopened') settingsButton.current?.focus()
    setBanner('closed')
  }

  return (
    <>
      {/* First in the document, so keyboard and screen-reader users meet it before the page. */}
      {banner !== 'closed' && (
        <ConsentBanner takeFocus={banner === 'reopened'} onChoose={choose} />
      )}

      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="site-header__brand">
            The Pictorial Key
          </Link>
          <nav aria-label="Main" className="site-nav">
            <NavLink to="/cards">The Cards</NavLink>
            <NavLink to="/reading">A Reading</NavLink>
          </nav>
        </div>
      </header>

      <Outlet />

      <footer className="site-footer">
        <div className="container site-footer__inner">
          <div>
            Text from <em>The Pictorial Key to the Tarot</em> by Arthur Edward Waite, originally
            published in 1910.
          </div>
          <div>Pictures by Pamela Colman Smith.</div>
          {analyticsConfigured && (
            <button
              ref={settingsButton}
              type="button"
              className="site-footer__settings"
              onClick={() => setBanner('reopened')}
            >
              Cookie settings
            </button>
          )}
        </div>
      </footer>

      {/* Every fresh page load has the key "default"; keying those by path keeps
          one page's saved scroll position from being applied to another. */}
      <ScrollRestoration
        getKey={(location) =>
          location.key === 'default' ? location.pathname + location.search : location.key
        }
      />
    </>
  )
}
