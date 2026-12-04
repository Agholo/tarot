// The eight ways of laying out the cards, and the dealing behind them.

import { cards } from '../data/cards.ts'
import { indexOfCard } from '../data/deck.ts'

/** A dealt card: its position in the deck, and whether it fell reversed. */
export type Draw = readonly [index: number, reversed: boolean]

export type MethodId =
  | 'celtic'
  | 'alt'
  | 'thirtyfive'
  | 'yesno'
  | 'three'
  | 'horseshoe'
  | 'papus'
  | 'mathers'

/** Methods that place a few cards on a small grid. */
export type PlacedMethodId = 'yesno' | 'three' | 'horseshoe' | 'papus'

export interface Method {
  id: MethodId
  count: string
  title: string
  use: string
  text: string
  source: string
  /** Given in Waite's own book */
  waite: boolean
}

export const methods: Method[] = [
  {
    id: 'celtic',
    count: '10 cards',
    title: 'The Celtic Method',
    use: 'For a definite question',
    text: '“The most suitable for obtaining an answer to a definite question.” Ten cards are laid about a Significator: a cross of six and a line of four beside it. Every place has its own meaning.',
    source: 'Waite · § 7',
    waite: true,
  },
  {
    id: 'alt',
    count: '42 cards',
    title: 'The Forty-Two Cards',
    use: 'For the course of life and destiny',
    text: '“Recommended when no definite question is asked.” Six lines of seven cards, read in succession from right to left. The Magician or the High Priestess stands for the Querent.',
    source: 'Waite · § 8',
    waite: true,
  },
  {
    id: 'thirtyfive',
    count: '35 cards',
    title: 'The Thirty-Five Cards',
    use: 'To carry the question further',
    text: 'For when “something remains doubtful” after the forty-two. The cards left undealt are laid in six lines of unequal length, and each line speaks of one thing.',
    source: 'Waite · § 9',
    waite: true,
  },
  {
    id: 'yesno',
    count: '4 cards',
    title: 'Yes or No',
    use: 'For a question that wants only yes or no',
    text: 'Four cards in a row. Each upright card counts as a yes and each reversed card as a no; the greater number gives the answer.',
    source: 'Modern practice',
    waite: false,
  },
  {
    id: 'three',
    count: '3 cards',
    title: 'Three Cards',
    use: 'For a quick answer',
    text: 'Three cards in a row for the past, the present and the future of the matter. The simplest spread in common use today.',
    source: 'Modern practice',
    waite: false,
  },
  {
    id: 'horseshoe',
    count: '7 cards',
    title: 'The Horseshoe',
    use: 'For a question with several sides',
    text: 'Seven cards in an arch, running from past events through obstacles to the likely outcome. A widely used spread with many variations.',
    source: 'Modern practice',
    waite: false,
  },
  {
    id: 'papus',
    count: '7 cards',
    title: 'The Rapid Process',
    use: 'For the course of one affair',
    text: 'Four cards of the suit that fits the matter show its beginning, height, obstacles and end; three Trumps in their midst show past, present and future.',
    source: 'Papus · The Tarot of the Bohemians, 1889',
    waite: false,
  },
  {
    id: 'mathers',
    count: '21 cards',
    title: 'The Twenty-One Cards',
    use: 'For a fuller reading about a person',
    text: 'Three rows of seven are laid beside the Significator and read from right to left, then in pairs taken from the two ends.',
    source: 'Mathers · The Tarot, 1888',
    waite: false,
  },
]

/* ---------- The Celtic method ---------- */

export interface CelticPosition {
  phrase: string
  /** Short label under the card on the board */
  short: string
  about: string
}

export const celticPositions: CelticPosition[] = [
  {
    phrase: 'This covers him',
    short: 'Covers',
    about:
      'The influence which is affecting the person or matter of inquiry generally, the atmosphere of it in which the other currents work.',
  },
  {
    phrase: 'This crosses him',
    short: 'Crosses',
    about: 'It shews the nature of the obstacles in the matter.',
  },
  {
    phrase: 'This crowns him',
    short: 'Crowns',
    about:
      'The Querent’s aim or ideal in the matter; the best that can be achieved under the circumstances, but that which has not yet been made actual.',
  },
  {
    phrase: 'This is beneath him',
    short: 'Beneath',
    about:
      'The foundation or basis of the matter, that which has already passed into actuality and which the Significator has made his own.',
  },
  {
    phrase: 'This is behind him',
    short: 'Behind',
    about: 'The influence that is just passed, or is now passing away.',
  },
  {
    phrase: 'This is before him',
    short: 'Before',
    about: 'The influence that is coming into action and will operate in the near future.',
  },
  {
    phrase: 'Himself',
    short: 'Himself',
    about:
      'The Significator, whether person or thing, and its position or attitude in the circumstances.',
  },
  {
    phrase: 'His house',
    short: 'His house',
    about: 'His environment and the tendencies at work therein which have an effect on the matter.',
  },
  {
    phrase: 'His hopes or fears',
    short: 'Hopes, fears',
    about: 'His hopes or fears in the matter.',
  },
  {
    phrase: 'What will come',
    short: 'Outcome',
    about:
      'The final result, the culmination which is brought about by the influences shewn by the other cards.',
  },
]

/* ---------- Spreads placed on a grid ---------- */

export interface SpreadPosition {
  name: string
  about: string
  col: number
  row: number
  /** Pixels to drop the card by, for arches and triangles */
  drop: number
}

export interface Spread {
  cols: number
  /** Width of one card */
  width: number
  nums: string[]
  positions: SpreadPosition[]
}

const yesNoRule = 'Upright counts as a yes; reversed counts as a no.'

export const spreads: Record<PlacedMethodId, Spread> = {
  yesno: {
    cols: 4,
    width: 104,
    nums: ['1', '2', '3', '4'],
    positions: [
      { name: 'First card', about: yesNoRule, col: 1, row: 1, drop: 0 },
      { name: 'Second card', about: yesNoRule, col: 2, row: 1, drop: 0 },
      { name: 'Third card', about: yesNoRule, col: 3, row: 1, drop: 0 },
      { name: 'Fourth card', about: yesNoRule, col: 4, row: 1, drop: 0 },
    ],
  },
  three: {
    cols: 3,
    width: 118,
    nums: ['1', '2', '3'],
    positions: [
      { name: 'Past', about: 'What has led to the matter.', col: 1, row: 1, drop: 0 },
      { name: 'Present', about: 'How the matter stands now.', col: 2, row: 1, drop: 0 },
      { name: 'Future', about: 'Where the matter is tending.', col: 3, row: 1, drop: 0 },
    ],
  },
  horseshoe: {
    cols: 7,
    width: 66,
    nums: ['1', '2', '3', '4', '5', '6', '7'],
    positions: [
      { name: 'Past', about: 'Events that shaped the situation.', col: 1, row: 1, drop: 96 },
      { name: 'Present', about: 'What bears on the situation now.', col: 2, row: 1, drop: 40 },
      {
        name: 'Near future',
        about: 'What is soon to come and will bear on the outcome.',
        col: 3,
        row: 1,
        drop: 8,
      },
      {
        name: 'Yourself',
        about: 'The thoughts and attitude you bring to the matter.',
        col: 4,
        row: 1,
        drop: 0,
      },
      { name: 'Others', about: 'Outside influences to be aware of.', col: 5, row: 1, drop: 8 },
      { name: 'Obstacle', about: 'What stands in the way.', col: 6, row: 1, drop: 40 },
      {
        name: 'Outcome',
        about: 'The likely result if nothing changes.',
        col: 7,
        row: 1,
        drop: 96,
      },
    ],
  },
  papus: {
    cols: 5,
    width: 92,
    nums: ['1', '2', '3', '4', 'I', 'II', 'III'],
    positions: [
      {
        name: 'Commencement',
        about: 'A card of the chosen suit: the beginning of the matter.',
        col: 1,
        row: 2,
        drop: 0,
      },
      {
        name: 'Apogee',
        about: 'A card of the chosen suit: the matter at its height.',
        col: 3,
        row: 1,
        drop: 0,
      },
      {
        name: 'Obstacles',
        about: 'A card of the chosen suit: the obstacles the matter meets.',
        col: 5,
        row: 2,
        drop: 0,
      },
      {
        name: 'Fall',
        about: 'A card of the chosen suit: the end of the matter.',
        col: 3,
        row: 3,
        drop: 0,
      },
      {
        name: 'Past',
        about: 'A Trump: what has influenced the matter in the past.',
        col: 2,
        row: 2,
        drop: 36,
      },
      {
        name: 'Present',
        about: 'A Trump: what influences the matter now.',
        col: 3,
        row: 2,
        drop: 0,
      },
      {
        name: 'Future',
        about: 'A Trump: what will affect and determine the future.',
        col: 4,
        row: 2,
        drop: 36,
      },
    ],
  },
}

export function isPlaced(method: MethodId): method is PlacedMethodId {
  return method in spreads
}

/* ---------- Spreads laid in lines ---------- */

export const ordinals = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth']

/** What each of the six lines speaks of, in the thirty-five cards. */
export const lineMeanings = [
  'The house, the environment and so forth.',
  'The person or subject of the divination.',
  'What is passing outside, events, persons, etc.',
  'A surprise, the unexpected, etc.',
  'Consolation; it may moderate all that is unfavourable in the preceding lines.',
  'Consult it to elucidate the enigmatic oracles of the others; apart from them it has no importance.',
]

export const lineSizes: Record<'alt' | 'thirtyfive' | 'mathers', number[]> = {
  alt: [7, 7, 7, 7, 7, 7],
  thirtyfive: [7, 6, 5, 4, 2, 11],
  mathers: [7, 7, 7],
}

/* ---------- Choices offered beside the question ---------- */

export const significators = [
  'King of Wands',
  'Queen of Wands',
  'Knight of Wands',
  'Page of Wands',
  'King of Cups',
  'Queen of Cups',
  'Knight of Cups',
  'Page of Cups',
  'King of Swords',
  'Queen of Swords',
  'Knight of Swords',
  'Page of Swords',
  'King of Pentacles',
  'Queen of Pentacles',
  'Knight of Pentacles',
  'Page of Pentacles',
  'Justice',
]

/** Waite's rule for court cards: the rank gives age and sex, the suit gives colouring. */
const significatorRanks: Record<string, string> = {
  King: 'a man under forty',
  Queen: 'a woman over forty',
  Knight: 'a man of forty or over',
  Page: 'a woman under forty',
}

const significatorSuits: Record<string, string> = {
  Wands: 'who is very fair, with yellow or auburn hair, a fair complexion and blue eyes',
  Cups: 'with light brown or dull fair hair and grey or blue eyes',
  Swords: 'with dark brown hair, hazel or grey eyes and a dull complexion',
  Pentacles: 'with very dark brown or black hair, dark eyes and a sallow or swarthy complexion',
}

/** Whom or what a Significator stands for, e.g. "a woman over forty with light brown…". */
export function significatorMeaning(name: string): string {
  const [rank, , suit] = name.split(' ')
  if (rank in significatorRanks && suit in significatorSuits) {
    return `${significatorRanks[rank]} ${significatorSuits[suit]}`
  }
  // The one Significator that is not a court card: Waite's example is Justice.
  return 'the matter itself, not a person, when the question is about legal affairs'
}

export const querents = ['The Magician', 'The High Priestess']

/** Papus gives a suit to each matter; the value is where that suit starts in the deck. */
export const matters = {
  Business: indexOfCard('King of Wands'),
  Love: indexOfCard('King of Cups'),
  'A lawsuit or struggle': indexOfCard('King of Swords'),
  Money: indexOfCard('King of Pentacles'),
} as const

export type Matter = keyof typeof matters

const TRUMPS = 22
const SUIT = 14

/* ---------- Dealing ---------- */

function range(start: number, count: number): number[] {
  return Array.from({ length: count }, (_, i) => start + i)
}

function mix<T>(list: readonly T[]): T[] {
  const pool = list.slice()
  for (let j = pool.length - 1; j > 0; j--) {
    const k = Math.floor(Math.random() * (j + 1))
    ;[pool[j], pool[k]] = [pool[k], pool[j]]
  }
  return pool
}

/** Roughly three cards in ten fall reversed. */
const turn = (index: number): Draw => [index, Math.random() < 0.3]

const packWithout = (name: string): number[] => {
  const skip = indexOfCard(name)
  return range(0, cards.length).filter((i) => i !== skip)
}

/** Ten cards for the Celtic method, the Significator set aside. */
export function dealCeltic(significator: string): Draw[] {
  return mix(packWithout(significator)).slice(0, 10).map(turn)
}

/** The whole pack shuffled, the Querent set aside: seventy-seven cards. */
export function dealPack(querent: string): Draw[] {
  return mix(packWithout(querent)).map(turn)
}

/** Keeps the forty-two already dealt and shuffles the thirty-five left over. */
export function reshuffleRemainder(pack: readonly Draw[]): Draw[] {
  return [...pack.slice(0, 42), ...mix(pack.slice(42))]
}

export function dealMathers(significator: string): Draw[] {
  return mix(packWithout(significator)).slice(0, 21).map(turn)
}

export function dealPlaced(method: PlacedMethodId, matter: Matter): Draw[] {
  const pack = range(0, cards.length)
  switch (method) {
    case 'yesno':
      // An even chance each way, so the answer is not weighted towards yes.
      return mix(pack)
        .slice(0, 4)
        .map((i): Draw => [i, Math.random() < 0.5])
    case 'three':
      return mix(pack).slice(0, 3).map(turn)
    case 'horseshoe':
      return mix(pack).slice(0, 7).map(turn)
    case 'papus':
      return [
        ...mix(range(matters[matter], SUIT)).slice(0, 4),
        ...mix(range(0, TRUMPS)).slice(0, 3),
      ].map(turn)
  }
}

/* ---------- The reading shown before anything is shuffled ---------- */

const up = (index: number): Draw => [index, false]
const down = (index: number): Draw => [index, true]

function openingPack(): Draw[] {
  const lead = [
    1, 35, 12, 50, 77, 19, 41, 5, 66, 23, 14, 58, 30, 72, 9, 47, 2, 61, 26, 38, 17, 53, 70, 11, 44,
    33, 64, 7, 21, 56, 28, 75, 15, 40, 49, 3, 68, 24, 59, 36, 10, 46,
  ]
  const leadReversed = new Set([12, 41, 58, 2, 53, 33, 28, 49, 59])
  const restReversed = new Set([4, 13, 20, 34, 45, 60, 71])
  // The Magician (0) is the Querent and stays out of the pack.
  const dealt = new Set([0, ...lead])
  const rest = range(0, cards.length).filter((i) => !dealt.has(i))
  return [
    ...lead.map((i): Draw => [i, leadReversed.has(i)]),
    ...rest.map((i): Draw => [i, restReversed.has(i)]),
  ]
}

export interface ReadingState {
  method: MethodId
  significator: string
  querent: string
  matter: Matter
  /** Index of the card being read, within the current spread */
  selected: number
  celtic: Draw[]
  /** Seventy-seven cards: the first 42 are the forty-two, the rest the thirty-five */
  pack: Draw[]
  mathers: Draw[]
  placed: Record<PlacedMethodId, Draw[]>
}

export function openingState(): ReadingState {
  const pack = openingPack()
  return {
    method: 'celtic',
    significator: 'Queen of Cups',
    querent: 'The Magician',
    matter: 'Business',
    selected: 9,
    celtic: [up(17), up(63), up(18), up(4), down(44), up(6), up(8), down(68), up(16), up(9)],
    pack,
    mathers: pack.slice(0, 21),
    placed: {
      yesno: [up(18), up(35), down(57), up(9)],
      three: [up(8), up(16), up(20)],
      horseshoe: [up(44), up(2), down(60), up(13), up(33), down(14), up(18)],
      papus: [up(24), up(35), down(26), up(32), up(9), up(10), up(16)],
    },
  }
}

/** The Celtic method opens on its tenth card, which gathers up the other nine. */
export function firstSelection(method: MethodId): number {
  return method === 'celtic' ? 9 : 0
}

/** The cards on the table for a method laid in lines. */
export function lineCards(state: ReadingState): Draw[] {
  if (state.method === 'mathers') return state.mathers
  if (state.method === 'alt') return state.pack.slice(0, 42)
  return state.pack.slice(42, 77)
}

export function yesNoVerdict(draws: readonly Draw[]): { verdict: string; tally: string } {
  const no = draws.filter(([, reversed]) => reversed).length
  const yes = draws.length - no
  const verdict =
    yes === 4
      ? 'Yes, decidedly'
      : yes === 3
        ? 'Yes'
        : yes === 2
          ? 'Undecided'
          : yes === 1
            ? 'No'
            : 'No, decidedly'
  const tally =
    `${yes} upright, ${no} reversed` +
    (yes === 2 ? '. The cards are evenly divided; shuffle and deal again.' : '')
  return { verdict, tally }
}
