import { useSearchParams } from 'react-router'
import CardTile from '../components/CardTile.tsx'
import { cardsIn, groups } from '../data/deck.ts'
import { trackEvent } from '../lib/analytics.ts'
import './Library.css'

const tabs = [{ slug: '', label: 'All 78' }, ...groups.map((g) => ({ slug: g.slug, label: g.group }))]

export default function Library() {
  // The filter lives in the URL (?suit=wands) so a filtered view can be linked to.
  const [params, setParams] = useSearchParams()
  const requested = params.get('suit') ?? ''
  const active = groups.some((g) => g.slug === requested) ? requested : ''
  const shown = active ? groups.filter((g) => g.slug === active) : groups

  const pick = (slug: string) => {
    trackEvent('filter_cards', { suit: slug || 'all' })
    setParams(slug ? { suit: slug } : {}, { replace: true, preventScrollReset: true })
  }

  return (
    <>
      <title>The Cards — The Pictorial Key to the Tarot</title>

      <section className="intro">
        <div className="container library-intro">
          <div className="eyebrow">Seventy-eight cards</div>
          <h1 className="library-intro__title">The Cards</h1>
          <p className="library-intro__lede muted">
            The Trumps Major and the four suits, in the order of the book. Under each card are a few
            words from Waite's own divinatory meanings.
          </p>
          <div role="group" aria-label="Filter the cards" className="filters">
            {tabs.map((tab) => (
              <button
                key={tab.slug}
                type="button"
                className="filter"
                aria-pressed={tab.slug === active}
                onClick={() => pick(tab.slug)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <main className="container library">
        {shown.map((g) => (
          <section key={g.slug} className="library__group">
            <div className="library__heading">
              <h2 className="library__title">{g.group}</h2>
              <div className="library__note">{g.note}</div>
            </div>
            <div className="library__grid">
              {cardsIn(g.group).map((card) => (
                <CardTile key={card.id} card={card} showKey lazy className="library__tile" />
              ))}
            </div>
          </section>
        ))}
      </main>
    </>
  )
}
