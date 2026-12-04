import { Link } from 'react-router'
import type { Card } from '../data/cards.ts'

interface Props {
  card: Card
  /** Show the few words of meaning under the name */
  showKey?: boolean
  frame?: 'sm' | 'md'
  lazy?: boolean
  className?: string
}

/** A card's picture, numeral and name, linking to its page. */
export default function CardTile({ card, showKey, frame = 'md', lazy, className }: Props) {
  return (
    <Link to={`/cards/${card.id}`} className={`tile${className ? ` ${className}` : ''}`}>
      <div className={`frame${frame === 'sm' ? ' frame--sm' : ''}`}>
        {/* The name below is the link text, so the picture stays decorative. */}
        <img src={card.img} alt="" width={150} height={261} loading={lazy ? 'lazy' : undefined} />
      </div>
      {card.num && <div className="tile__num">{card.num}</div>}
      <div className="tile__name">{card.name}</div>
      {showKey && <div className="tile__key">{card.key}</div>}
    </Link>
  )
}
