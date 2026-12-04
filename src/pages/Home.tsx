import { Link } from 'react-router'
import CardTile from '../components/CardTile.tsx'
import type { Group } from '../data/cards.ts'
import { cardByName, groupSlug, majors } from '../data/deck.ts'
import './Home.css'

const parts = [
  {
    num: 'I',
    title: 'The Veil and its Symbols',
    text: "The Trumps Major, the four suits, and Waite's critical account of the Tarot in history.",
  },
  {
    num: 'II',
    title: 'The Doctrine Behind the Veil',
    text: 'The Tarot and secret tradition, and the inner symbolism of each of the twenty-two Trumps Major.',
  },
  {
    num: 'III',
    title: 'The Outer Method of the Oracles',
    text: 'The fifty-six Lesser Arcana, the divinatory meanings of every card, and the art of Tarot divination.',
  },
]

const suits: Group[] = ['Wands', 'Cups', 'Swords', 'Pentacles']

const fool = cardByName('The Fool')
const magician = cardByName('The Magician')
const priestess = cardByName('The High Priestess')

export default function Home() {
  return (
    <main>
      <title>The Pictorial Key to the Tarot</title>

      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__copy">
            <div className="eyebrow">Arthur Edward Waite · 1910</div>
            <h1 className="hero__title">The Pictorial Key to the Tarot</h1>
            <p className="hero__subtitle">
              Being fragments of a Secret Tradition under the Veil of Divination
            </p>
            <p className="hero__lede muted">
              All seventy-eight cards, each with Waite's own description and divinatory meanings,
              and the pictures drawn and coloured by Pamela Colman Smith.
            </p>
            <div className="hero__actions">
              <Link className="btn" to="/cards">
                Enter the cards
              </Link>
              <Link className="btn btn--ghost" to="/reading">
                Lay out a reading
              </Link>
            </div>
          </div>

          <div className="hero__fan">
            <div className="frame frame--lg hero__card hero__card--left">
              <img src={fool.img} alt="The Fool" width={150} height={261} />
            </div>
            <div className="frame frame--lg hero__card hero__card--centre">
              <img src={magician.img} alt="The Magician" width={150} height={261} />
            </div>
            <div className="frame frame--lg hero__card hero__card--right">
              <img src={priestess.img} alt="The High Priestess" width={150} height={261} />
            </div>
          </div>
        </div>
      </section>

      <section id="book" className="band">
        <div className="container band__inner">
          <div className="heading-group">
            <div className="eyebrow">The Book</div>
            <h2 className="section-title">A work in three parts</h2>
          </div>
          <div className="parts">
            {parts.map((part) => (
              <article key={part.num} className="part">
                <div className="part__num">{part.num}</div>
                <h3 className="part__title">{part.title}</h3>
                <p className="muted">{part.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="quote">
        <figure className="quote__inner">
          <div aria-hidden="true" className="ornament">
            <div className="ornament__rule" />
            <div className="ornament__gem" />
            <div className="ornament__rule" />
          </div>
          <blockquote className="quote__text">
            “The true Tarot is symbolism; it speaks no other language and offers no other signs.”
          </blockquote>
          <figcaption className="quote__source">A. E. Waite, Part I</figcaption>
        </figure>
      </section>

      <section>
        <div className="container band__inner">
          <div className="heading-row">
            <div className="heading-group">
              <div className="eyebrow">Class I</div>
              <h2 className="section-title">The Trumps Major</h2>
              <p className="muted">
                Otherwise the Greater Arcana: twenty-two keys, in the order Waite gives them.
              </p>
            </div>
            <Link className="heading-row__link" to="/cards">
              All 78 cards
            </Link>
          </div>
          <div className="majors">
            {majors.map((card) => (
              <CardTile key={card.id} card={card} frame="sm" />
            ))}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="container band__inner">
          <div className="heading-group">
            <div className="eyebrow">Class II</div>
            <h2 className="section-title">The Four Suits</h2>
            <p className="muted">
              The Lesser Arcana: fourteen cards in each suit, from King to Ace.
            </p>
          </div>
          <div className="suits">
            {suits.map((suit) => {
              const ace = cardByName(`Ace of ${suit}`)
              return (
                <Link key={suit} className="suit" to={`/cards?suit=${groupSlug(suit)}`}>
                  <div className="frame suit__frame">
                    <img src={ace.img} alt={ace.name} width={150} height={261} />
                  </div>
                  <div className="suit__name">{suit}</div>
                  <div className="suit__count">14 cards</div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      <section className="invite">
        <div className="invite__inner">
          <div className="eyebrow">Part III · § 7</div>
          <h2 className="section-title invite__title">
            An Ancient Celtic Method of Divination
          </h2>
          <p className="invite__quote">
            “This mode of divination is the most suitable for obtaining an answer to a definite
            question.”
          </p>
          <Link className="btn invite__btn" to="/reading">
            Lay out the ten cards
          </Link>
        </div>
      </section>
    </main>
  )
}
