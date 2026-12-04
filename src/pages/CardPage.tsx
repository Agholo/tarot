import { Link, useParams } from 'react-router'
import CardTile from '../components/CardTile.tsx'
import { cardDetails } from '../data/cardDetails.tsx'
import { cards } from '../data/cards.ts'
import { cardById, groupSlug } from '../data/deck.ts'
import NotFound from './NotFound.tsx'
import './CardPage.css'

export default function CardPage() {
  const { id } = useParams()
  const card = cardById(id)
  if (!card) return <NotFound />

  const detail = cardDetails[card.id]
  const isMajor = card.group === 'Greater Arcana'
  const index = cards.indexOf(card)
  const next = cards[index + 1]
  const following = cards.slice(index + 1, index + 5)
  const groupLink = `/cards?suit=${groupSlug(card.group)}`

  return (
    <>
      <title>{`${card.name} — The Pictorial Key to the Tarot`}</title>

      <main className="card-page">
        <div className="container card-page__inner">
          <nav aria-label="Breadcrumb" className="crumbs">
            <Link to="/cards">The Cards</Link>
            <span aria-hidden="true">/</span>
            <Link to={groupLink}>{card.group}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{card.name}</span>
          </nav>

          <div className="card-page__columns">
            <div className="card-page__aside">
              <div className="frame card-page__frame">
                <img src={card.img} alt={detail?.alt ?? card.name} width={150} height={261} />
              </div>
              <div className="card-page__pager">
                <Link to="/cards">← All cards</Link>
                {next && <Link to={`/cards/${next.id}`}>{next.name} →</Link>}
              </div>
            </div>

            <article className="card-page__article">
              <div className="card-page__heading">
                <div className="eyebrow">
                  {isMajor ? `Greater Arcana · Key ${card.num}` : `Lesser Arcana · ${card.group}`}
                </div>
                <h1 className="card-page__title">{card.name}</h1>
                <p className="card-page__tagline">{detail?.tagline ?? card.key}</p>
              </div>

              {detail && (
                <section className="card-page__words">
                  <h2 className="label-heading">In Waite's words</h2>
                  {detail.words.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </section>
              )}

              <section className="card-page__section">
                <h2 className="label-heading">Divinatory meanings</h2>
                <div className="meanings">
                  <div className="meaning">
                    <h3 className="meaning__title">Upright</h3>
                    <p>{card.up}</p>
                  </div>
                  <div className="meaning meaning--reversed">
                    <h3 className="meaning__title">Reversed</h3>
                    <p>{card.rev || 'Waite gives no reversed meaning for this card.'}</p>
                  </div>
                </div>
              </section>

              {detail && (
                <section className="card-page__symbols">
                  <h2 className="label-heading">Symbols in the picture</h2>
                  <dl className="symbols">
                    {detail.symbols.map((symbol) => (
                      <div key={symbol.name} className="symbol">
                        <dt>{symbol.name}</dt>
                        <dd>{symbol.text}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}
            </article>
          </div>
        </div>
      </main>

      {following.length > 0 && (
        <section className="following">
          <div className="container following__inner">
            <h2 className="following__title">
              {isMajor ? 'The keys that follow' : 'The cards that follow'}
            </h2>
            <div className="following__grid">
              {following.map((c) => (
                <CardTile key={c.id} card={c} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}
