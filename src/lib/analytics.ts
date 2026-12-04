// Google Analytics 4, behind the visitor's consent.
//
// Nothing is loaded and no cookie is set unless a measurement ID is configured
// (VITE_GA_MEASUREMENT_ID) AND the visitor has accepted. Until then every
// tracking function here does nothing.

declare global {
  interface Window {
    dataLayer?: unknown[]
    // Google's opt-out switch: window['ga-disable-G-XXXX'] = true stops all hits.
    [key: `ga-disable-${string}`]: boolean | undefined
  }
}

export type Consent = 'granted' | 'denied'

const measurementId = import.meta.env.VITE_GA_MEASUREMENT_ID
const CONSENT_KEY = 'analytics-consent'

/** Whether this build has analytics at all. Without it there is nothing to ask consent for. */
export const analyticsConfigured = Boolean(measurementId)

let loaded = false
let consent: Consent | null = readConsent()

function readConsent(): Consent | null {
  try {
    const stored = localStorage.getItem(CONSENT_KEY)
    return stored === 'granted' || stored === 'denied' ? stored : null
  } catch {
    // Storage can be blocked (private windows, strict settings): treat as undecided.
    return null
  }
}

/** The visitor's choice, or null if they have not made one yet. */
export function getConsent(): Consent | null {
  return consent
}

const tracking = () => loaded && consent === 'granted'

function gtag(..._args: unknown[]) {
  // gtag.js only understands the `arguments` object itself, not a copied array.
  window.dataLayer?.push(arguments)
}

function load() {
  if (!measurementId) return
  window[`ga-disable-${measurementId}`] = false
  if (loaded) return
  loaded = true

  window.dataLayer = window.dataLayer ?? []
  // Consent covers analytics only; advertising storage and signals stay off.
  gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  })
  gtag('js', new Date())
  // Page views are sent by trackPageView on each route change instead,
  // so the automatic one is turned off to avoid counting the first page twice.
  gtag('config', measurementId, { send_page_view: false })

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`
  document.head.append(script)
}

/** Removes the cookies Analytics has set, on this host and its parent domains. */
function clearCookies() {
  const names = document.cookie
    .split(';')
    .map((cookie) => cookie.split('=')[0].trim())
    .filter((name) => name === '_ga' || name.startsWith('_ga_'))
  const labels = window.location.hostname.split('.')
  const domains = labels.map((_, i) => labels.slice(i).join('.'))
  for (const name of names) {
    document.cookie = `${name}=; Max-Age=0; path=/`
    for (const domain of domains) {
      document.cookie = `${name}=; Max-Age=0; path=/; domain=.${domain}`
    }
  }
}

/** Call once, before the app renders. Loads Analytics only for a visitor who accepted earlier. */
export function initAnalytics() {
  if (consent === 'granted') load()
}

/** Records the visitor's choice and applies it straight away. */
export function setConsent(choice: Consent) {
  consent = choice
  try {
    localStorage.setItem(CONSENT_KEY, choice)
  } catch {
    // Not remembered for next time; the choice still holds for this visit.
  }

  if (choice === 'granted') {
    load()
    // The page they are on has not been counted yet.
    lastPath = undefined
    trackPageView(window.location.pathname)
  } else if (measurementId) {
    window[`ga-disable-${measurementId}`] = true
    clearCookies()
  }
}

let lastPath: string | undefined

/** Records a page view. Call after the page has rendered, so the title is current. */
export function trackPageView(path: string) {
  // The same path twice in a row is one view (React's StrictMode runs effects twice in dev).
  if (!tracking() || path === lastPath) return
  lastPath = path
  gtag('event', 'page_view', {
    page_title: document.title,
    page_location: window.location.href,
    page_path: path,
  })
}

export function trackEvent(name: string, params?: Record<string, string | number | boolean>) {
  if (!tracking()) return
  gtag('event', name, params)
}
