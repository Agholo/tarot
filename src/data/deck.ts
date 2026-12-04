import { cards, type Card, type Group } from './cards.ts'

export interface GroupDef {
  group: Group
  /** URL value for the library filter */
  slug: string
  note: string
}

export const groups: GroupDef[] = [
  { group: 'Greater Arcana', slug: 'greater-arcana', note: 'The Trumps Major, twenty-two keys' },
  { group: 'Wands', slug: 'wands', note: 'Fourteen cards, King to Ace' },
  { group: 'Cups', slug: 'cups', note: 'Fourteen cards, King to Ace' },
  { group: 'Swords', slug: 'swords', note: 'Fourteen cards, King to Ace' },
  { group: 'Pentacles', slug: 'pentacles', note: 'Fourteen cards, King to Ace' },
]

const byId = new Map(cards.map((card) => [card.id, card]))
const byName = new Map(cards.map((card, index) => [card.name, index]))

export function cardById(id: string | undefined): Card | undefined {
  return id ? byId.get(id) : undefined
}

/** Position of a card in the deck, by its name. */
export function indexOfCard(name: string): number {
  return byName.get(name) ?? 0
}

export function cardByName(name: string): Card {
  return cards[indexOfCard(name)]
}

export function cardsIn(group: Group): Card[] {
  return cards.filter((card) => card.group === group)
}

export function groupSlug(group: Group): string {
  return groups.find((g) => g.group === group)?.slug ?? ''
}

export const majors = cardsIn('Greater Arcana')
