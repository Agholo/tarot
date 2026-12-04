import { useEffect, useRef } from 'react'
import type { Consent } from '../lib/analytics.ts'
import './ConsentBanner.css'

interface Props {
  /** Move focus into the banner: set when the visitor opened it themselves */
  takeFocus: boolean
  onChoose: (choice: Consent) => void
}

/** Asks before any analytics cookie is set. Sits over the page without blocking it. */
export default function ConsentBanner({ takeFocus, onChoose }: Props) {
  const title = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    if (takeFocus) title.current?.focus()
  }, [takeFocus])

  return (
    <section className="consent" aria-labelledby="consent-title">
      <div className="container consent__inner">
        <div className="consent__copy">
          <h2 id="consent-title" ref={title} tabIndex={-1} className="consent__title">
            Cookies
          </h2>
          <p>
            With your permission, this site uses Google Analytics cookies to count visits and see
            which pages are read. Nothing is collected unless you accept, and you can change your
            mind at any time from the foot of the page.
          </p>
        </div>
        <div className="consent__actions">
          <button type="button" className="btn btn--ghost" onClick={() => onChoose('denied')}>
            Decline
          </button>
          <button type="button" className="btn" onClick={() => onChoose('granted')}>
            Accept
          </button>
        </div>
      </div>
    </section>
  )
}
