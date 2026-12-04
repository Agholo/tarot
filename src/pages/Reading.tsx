import { useState, type CSSProperties } from 'react'
import Verdict from '../components/Verdict.tsx'
import { cards } from '../data/cards.ts'
import { cardByName } from '../data/deck.ts'
import { trackEvent } from '../lib/analytics.ts'
import {
  celticPositions,
  dealCeltic,
  dealMathers,
  dealPack,
  dealPlaced,
  firstSelection,
  isPlaced,
  lineCards,
  lineMeanings,
  lineSizes,
  matters,
  methods,
  openingState,
  ordinals,
  querents,
  reshuffleRemainder,
  significatorMeaning,
  significators,
  spreads,
  yesNoVerdict,
  type Draw,
  type Matter,
  type Method,
  type MethodId,
  type ReadingState,
} from '../lib/reading.ts'
import { verdictConfigured } from '../lib/verdict.ts'
import './Reading.css'

const waiteMethods = methods.filter((m) => m.waite)
const otherMethods = methods.filter((m) => !m.waite)

const SELECT_HINT = 'Select any card to read it.'

const howTo: Record<MethodId, string> = {
  celtic: `The Significator stands for the person or matter of the inquiry and is set aside; the remaining seventy-seven cards are shuffled and the first ten laid out. ${SELECT_HINT}`,
  alt: `The Querent is the Magician if male, the High Priestess if female. That card is set to the right of the first line, and forty-two of the others are laid in six lines of seven. ${SELECT_HINT}`,
  thirtyfive: `These are the thirty-five cards left undealt after the forty-two, with the Querent set aside. They are shuffled again and dealt in six lines of seven, six, five, four, two and eleven cards. ${SELECT_HINT}`,
  yesno: `Ask a question that can be answered yes or no. The whole pack is shuffled, with some cards turned round, and four are laid in a row. ${SELECT_HINT}`,
  three: `The whole pack is shuffled and three cards are laid in a row, from left to right. ${SELECT_HINT}`,
  horseshoe: `The whole pack is shuffled and seven cards are laid in an arch, from left to right. ${SELECT_HINT}`,
  papus: `Choose the matter: Papus gives Sceptres (Wands) to business, Cups to love, Swords to a lawsuit or struggle, and Pentacles to money. Four cards of that suit are laid in a cross and three Trumps in a triangle between them. ${SELECT_HINT}`,
  mathers: `The Significator is withdrawn from the pack (Mathers uses a King or Queen) and twenty-one cards are laid in three rows of seven to its left. ${SELECT_HINT}`,
}

interface LinesGuide {
  boardNote: string
  /** How the selected card is to be read; the thirty-five take it from the card's line instead */
  about?: string
  legendTitle: string
  legend: { label: string; text: string }[]
}

const linesGuide: Record<'alt' | 'thirtyfive' | 'mathers', LinesGuide> = {
  alt: {
    boardNote: 'Read from right to left, beginning at the top line',
    about:
      'Read in succession from right to left, beginning at the top line. Meanings should be adapted to the position, time of life and sex of the Querent.',
    legendTitle: 'How to read it',
    legend: [
      {
        label: 'The order',
        text: 'Begin at card No. 1 on the right of the top line; the last to be read is on the extreme left of the bottom line.',
      },
      {
        label: 'A first impression',
        text: 'Run through the cards quickly at the beginning, to receive the trend of the destiny; then start again and read them one by one.',
      },
      {
        label: 'The time',
        text: 'If you wish to know what may befall within a certain time, specify it clearly before the cards are shuffled.',
      },
      {
        label: 'The Trumps',
        text: '“The Trumps represent more powerful and compelling forces” than the small cards.',
      },
    ],
  },
  mathers: {
    boardNote: 'Read from right to left, beginning with the Significator',
    about:
      'Read each row from right to left, beginning with the Significator; afterwards the cards are combined in pairs from the two ends.',
    legendTitle: 'How to read it',
    legend: [
      {
        label: 'The order',
        text: 'Each row is read from right to left, beginning with the Significator.',
      },
      {
        label: 'The pairs',
        text: 'Then combine the first card with the twenty-first, the second with the twentieth, and so on towards the middle.',
      },
      {
        label: 'The draw',
        text: 'Mathers takes every seventh card from the shuffled pack until twenty-one are drawn.',
      },
    ],
  },
  thirtyfive: {
    boardNote: 'Read from left to right, beginning at the top line',
    legendTitle: 'What each line means',
    legend: lineMeanings.map((text, i) => ({ label: `${ordinals[i]} line`, text })),
  },
}

const describe = ([index, reversed]: Draw) => cards[index].name + (reversed ? ', reversed' : '')

/* ---------- Pieces ---------- */

function MethodButton({
  method,
  active,
  onPick,
}: {
  method: Method
  active: boolean
  onPick: () => void
}) {
  return (
    <button type="button" className="method" aria-pressed={active} onClick={onPick}>
      <span className="method__top">
        <span className="method__count">{method.count}</span>
        <span className="method__chosen">{active ? 'Chosen' : ''}</span>
      </span>
      <span className="method__title">{method.title}</span>
      <span className="method__use">{method.use}</span>
      <span className="method__text">{method.text}</span>
      <span className="method__source">{method.source}</span>
    </button>
  )
}

function Field({
  id,
  label,
  value,
  options,
  onChange,
  describedBy,
}: {
  id: string
  label: string
  value: string
  options: readonly string[]
  onChange: (value: string) => void
  /** Id of the text that explains the current choice */
  describedBy?: string
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        value={value}
        aria-describedby={describedBy}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((option) => (
          <option key={option}>{option}</option>
        ))}
      </select>
    </div>
  )
}

/** A dealt card on the board; pressing it brings up its reading. */
function Slot({
  draw,
  label,
  active,
  onPick,
  className = 'slot frame frame--sm',
}: {
  draw: Draw
  label: string
  active: boolean
  onPick: () => void
  className?: string
}) {
  const [index, reversed] = draw
  return (
    <button
      type="button"
      className={className}
      aria-label={label}
      aria-pressed={active}
      onClick={onPick}
    >
      <img
        src={cards[index].img}
        alt=""
        width={150}
        height={261}
        className={reversed ? 'is-reversed' : undefined}
      />
    </button>
  )
}

/* ---------- The page ---------- */

export default function Reading() {
  const [state, setState] = useState<ReadingState>(openingState)
  const [question, setQuestion] = useState('')

  const { method, selected } = state
  const isCeltic = method === 'celtic'
  const spread = isPlaced(method) ? spreads[method] : null
  const lines = method === 'alt' || method === 'thirtyfive' || method === 'mathers' ? method : null
  const rightToLeft = method === 'alt' || method === 'mathers'

  const select = (n: number) => setState((s) => ({ ...s, selected: n }))

  const pickMethod = (id: MethodId) => {
    trackEvent('select_reading_method', { method: id })
    setState((s) => ({ ...s, method: id, selected: firstSelection(id) }))
  }

  // Dealing is random, so each new deal is worked out here, in the event,
  // and handed to setState as a finished value.
  const deal = () => {
    // Analytics gets the method only, never the question typed above.
    trackEvent('deal_reading', { method })
    const next = { ...state, selected: firstSelection(method) }
    if (method === 'celtic') next.celtic = dealCeltic(state.significator)
    else if (method === 'alt') next.pack = dealPack(state.querent)
    else if (method === 'thirtyfive') next.pack = reshuffleRemainder(state.pack)
    else if (method === 'mathers') next.mathers = dealMathers(state.significator)
    else next.placed = { ...state.placed, [method]: dealPlaced(method, state.matter) }
    setState(next)
  }

  const setSignificator = (significator: string) =>
    setState({
      ...state,
      significator,
      celtic: dealCeltic(significator),
      mathers: dealMathers(significator),
      selected: firstSelection(method),
    })

  const setQuerent = (querent: string) =>
    setState({ ...state, querent, pack: dealPack(querent), selected: 0 })

  const setMatter = (value: string) => {
    const matter = value as Matter
    setState({
      ...state,
      matter,
      placed: { ...state.placed, papus: dealPlaced('papus', matter) },
      selected: 0,
    })
  }

  /* --- Which line each card of a lines spread sits in --- */
  const lineSet = lines ? lineCards(state) : []
  const lineRows = lines
    ? lineSizes[lines].reduce<{ start: number; draws: Draw[] }[]>((rows, size) => {
        const start = rows.reduce((n, row) => n + row.draws.length, 0)
        return [...rows, { start, draws: lineSet.slice(start, start + size) }]
      }, [])
    : []
  const selectedLine = lineRows.findIndex(
    (row) => selected >= row.start && selected < row.start + row.draws.length,
  )

  /* --- The card being read --- */
  let reading: { draw: Draw; num: string; phrase: string; about: string }
  if (isCeltic) {
    const position = celticPositions[selected]
    reading = {
      draw: state.celtic[selected],
      num: String(selected + 1),
      phrase: position.phrase,
      about: position.about,
    }
  } else if (spread && isPlaced(method)) {
    const position = spread.positions[selected]
    reading = {
      draw: state.placed[method][selected],
      num: spread.nums[selected],
      phrase: position.name,
      about: position.about,
    }
  } else {
    reading = {
      draw: lineSet[selected],
      num: String(selected + 1),
      phrase: `${ordinals[selectedLine]} line`,
      about: (lines && linesGuide[lines].about) ?? lineMeanings[selectedLine],
    }
  }
  const readingCard = cards[reading.draw[0]]
  const readingReversed = reading.draw[1]

  /* --- The list of cards beside the board (Celtic and placed spreads) --- */
  const rows = isCeltic
    ? state.celtic.map((draw, n) => ({
        num: String(n + 1),
        phrase: celticPositions[n].phrase,
        draw,
      }))
    : spread && isPlaced(method)
      ? state.placed[method].map((draw, n) => ({
          num: spread.nums[n],
          phrase: method === 'yesno' ? (draw[1] ? 'No' : 'Yes') : spread.positions[n].name,
          draw,
        }))
      : []

  const celticSlot = (n: number, extraClass = '') => (
    <Slot
      draw={state.celtic[n]}
      label={`Card ${n + 1}, ${celticPositions[n].phrase}: ${describe(state.celtic[n])}`}
      active={selected === n}
      onPick={() => select(n)}
      className={`slot frame frame--sm${extraClass}`}
    />
  )

  const sideName = method === 'mathers' ? state.significator : state.querent

  /* --- Every card on the table, for the verdict --- */
  const table: readonly Draw[] = isCeltic
    ? state.celtic
    : isPlaced(method)
      ? state.placed[method]
      : lineSet
  // A new deal or method is a new reading, so the verdict starts over with it.
  const tableKey = `${method}:${table.map(([index, reversed]) => `${index}${reversed ? 'r' : ''}`).join('.')}`
  const verdict = method === 'yesno' ? yesNoVerdict(state.placed.yesno) : null

  return (
    <>
      <title>A Reading — The Pictorial Key to the Tarot</title>

      <section className="intro">
        <div className="container reading-intro">
          <div className="eyebrow">Part III · §§ 6–9</div>
          <h1 className="reading-intro__title">The Art of Tarot Divination</h1>
          <p className="reading-intro__lede">
            Waite gives three ways of laying out the cards; five more come from other sources.
            Choose the one that suits your inquiry.
          </p>

          <h2 className="label-heading reading-intro__label">From Waite's book</h2>
          <div
            role="group"
            aria-label="Methods from Waite's book"
            className="methods methods--waite"
          >
            {waiteMethods.map((m) => (
              <MethodButton
                key={m.id}
                method={m}
                active={m.id === method}
                onPick={() => pickMethod(m.id)}
              />
            ))}
          </div>

          <h2 className="label-heading reading-intro__label">From other sources</h2>
          <div role="group" aria-label="Methods from other sources" className="methods">
            {otherMethods.map((m) => (
              <MethodButton
                key={m.id}
                method={m}
                active={m.id === method}
                onPick={() => pickMethod(m.id)}
              />
            ))}
          </div>

          <div className="fields">
            <div className="field field--wide">
              <label htmlFor="question">Your question</label>
              <input
                id="question"
                type="text"
                placeholder="Hold a definite question in mind"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
            </div>
            {(isCeltic || method === 'mathers') && (
              <Field
                id="significator"
                label="The Significator"
                value={state.significator}
                options={significators}
                onChange={setSignificator}
                describedBy="significator-hint"
              />
            )}
            {(method === 'alt' || method === 'thirtyfive') && (
              <Field
                id="querent"
                label="The Querent"
                value={state.querent}
                options={querents}
                onChange={setQuerent}
              />
            )}
            {method === 'papus' && (
              <Field
                id="matter"
                label="The matter"
                value={state.matter}
                options={Object.keys(matters)}
                onChange={setMatter}
              />
            )}
            <button type="button" className="btn fields__deal" onClick={deal}>
              Shuffle and deal
            </button>
          </div>
          {(isCeltic || method === 'mathers') && (
            <div className="sig-help">
              <p id="significator-hint">
                <strong>{state.significator}</strong> stands for{' '}
                {significatorMeaning(state.significator)}.
              </p>
              <details>
                <summary>How Waite chooses the Significator</summary>
                <p>
                  It is the card that best fits the person asking, by age and by colouring, and it
                  is taken out of the pack before the cards are shuffled.
                </p>
                <ul>
                  <li>A King for a man under forty; a Knight for a man of forty or over.</li>
                  <li>A Queen for a woman over forty; a Page for a younger woman.</li>
                  <li>
                    Wands for the very fair, Cups for light brown or dull fair hair, Swords for
                    dark brown hair, Pentacles for the very dark.
                  </li>
                  <li>
                    Temperament may outweigh colouring: someone dark but energetic is better shewn
                    by Swords than Pentacles, and someone fair but indolent by Cups than Wands.
                  </li>
                  <li>
                    Justice stands for the matter and not a person, when the question is about
                    legal affairs.
                  </li>
                </ul>
                <p>
                  These are Waite's categories of 1910. If none fits, choose the card you feel
                  stands for you.
                </p>
              </details>
            </div>
          )}
          <p className="reading-intro__howto">{howTo[method]}</p>
        </div>
      </section>

      <main className="container reading">
        <section aria-label="The cards as laid out" className="board">
          {isCeltic && (
            <div className="celtic">
              <div className="celtic__cross">
                <div />
                <div className="celtic__place">
                  {celticSlot(2)}
                  <div className="place-label">3 · Crowns</div>
                </div>
                <div />

                <div className="celtic__place">
                  {celticSlot(5)}
                  <div className="place-label">6 · Before</div>
                </div>
                <div className="celtic__place">
                  <div className="celtic__centre">
                    {celticSlot(0)}
                    {celticSlot(1, ' slot--crossing')}
                  </div>
                  <div className="place-label">
                    1 · Covers
                    <br />2 · Crosses
                  </div>
                </div>
                <div className="celtic__place">
                  {celticSlot(4)}
                  <div className="place-label">5 · Behind</div>
                </div>

                <div />
                <div className="celtic__place">
                  {celticSlot(3)}
                  <div className="place-label">4 · Beneath</div>
                </div>
                <div />
              </div>

              <div className="celtic__staff">
                {[9, 8, 7, 6].map((n) => (
                  <div key={n} className="celtic__place celtic__place--tight">
                    {celticSlot(n)}
                    <div className="place-label">
                      {n + 1} · {celticPositions[n].short}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {lines && (
            <div className="lines">
              <div className="lines__note">{linesGuide[lines].boardNote}</div>
              <div className="lines__body">
                <div className="lines__rows">
                  {lineRows.map((row, li) => (
                    <div key={li} className={`line${rightToLeft ? ' line--rtl' : ''}`}>
                      <div className="line__head">
                        <span className="line__label">{ordinals[li]} line</span>
                        {lines === 'thirtyfive' && (
                          <span className="line__meaning">{lineMeanings[li]}</span>
                        )}
                      </div>
                      <div className="line__cards">
                        {row.draws.map((draw, i) => {
                          const n = row.start + i
                          return (
                            <Slot
                              key={n}
                              draw={draw}
                              label={`Card ${n + 1}, ${ordinals[li].toLowerCase()} line: ${describe(draw)}`}
                              active={selected === n}
                              onPick={() => select(n)}
                              className="mini"
                            />
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
                {rightToLeft && (
                  <div className="lines__side">
                    <div className="lines__side-label">
                      {method === 'mathers' ? 'The Significator' : 'The Querent'}
                    </div>
                    <div className="frame frame--sm lines__side-card">
                      <img src={cardByName(sideName).img} alt={sideName} width={150} height={261} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {spread && isPlaced(method) && (
            <>
              {verdict && (
                <div aria-live="polite" className="verdict">
                  <div className="verdict__label">The answer</div>
                  <div className="verdict__answer">{verdict.verdict}</div>
                  <div className="verdict__tally">{verdict.tally}</div>
                </div>
              )}
              <div
                className={`placed placed--${method}`}
                style={
                  {
                    '--cols': spread.cols,
                    '--card': `${spread.width}px`,
                  } as CSSProperties
                }
              >
                {spread.positions.map((position, n) => {
                  const draw = state.placed[method][n]
                  const word = method === 'yesno' ? (draw[1] ? 'No' : 'Yes') : position.name
                  return (
                    <div
                      key={n}
                      className="placed__item"
                      style={{
                        gridColumn: position.col,
                        gridRow: position.row,
                        marginTop: position.drop,
                      }}
                    >
                      <Slot
                        draw={draw}
                        label={`${position.name}: ${describe(draw)}`}
                        active={selected === n}
                        onPick={() => select(n)}
                      />
                      <div className="place-label place-label--small">
                        {spread.nums[n]} · {word}
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          )}
        </section>

        <section aria-label="The reading" className="reading__panel">
          <article aria-live="polite" className="reading-card">
            <div className="reading-card__place">
              Card {reading.num} · {reading.phrase}
            </div>
            <p className="reading-card__about">{reading.about}</p>
            <h2 className="reading-card__name">{readingCard.name}</h2>
            <div className="reading-card__orientation">
              {readingReversed ? 'Reversed' : 'Upright'}
            </div>
            <p className="reading-card__meaning">
              {readingReversed
                ? readingCard.rev || 'Waite gives no reversed meaning for this card.'
                : readingCard.up}
            </p>
          </article>

          {verdictConfigured && (
            <Verdict key={tableKey} method={method} question={question} draws={table} />
          )}

          {rows.length > 0 && (
            <div className="rows">
              {rows.map((row, n) => (
                <button
                  key={n}
                  type="button"
                  className="row"
                  aria-pressed={selected === n}
                  onClick={() => select(n)}
                >
                  <span className="row__num">{row.num}</span>
                  <span className="row__text">
                    <span className="row__phrase">{row.phrase}</span>
                    <span>{cards[row.draw[0]].name}</span>
                  </span>
                  <span className="row__orientation">{row.draw[1] ? 'Reversed' : ''}</span>
                </button>
              ))}
            </div>
          )}

          {lines && (
            <div className="legend">
              <h2 className="label-heading">{linesGuide[lines].legendTitle}</h2>
              <dl>
                {linesGuide[lines].legend.map((entry) => (
                  <div key={entry.label} className="legend__entry">
                    <dt>{entry.label}</dt>
                    <dd>{entry.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}

          {isCeltic && (
            <p className="reading__note">
              “It is on this card that the Diviner should especially concentrate his intuitive
              faculties,” Waite writes of the tenth: it gathers up whatever has been divined from
              the other nine.
            </p>
          )}
        </section>
      </main>
    </>
  )
}
