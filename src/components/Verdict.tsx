import { useEffect, useRef, useState } from 'react'
import { trackEvent } from '../lib/analytics.ts'
import type { Draw, MethodId } from '../lib/reading.ts'
import { requestVerdict, VerdictError, type VerdictFailure } from '../lib/verdict.ts'
import './Verdict.css'

interface Props {
  method: MethodId
  question: string
  /** The cards on the table, in the order of the spread */
  draws: readonly Draw[]
}

type State =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'done'; text: string }
  | { status: 'failed'; reason: VerdictFailure }

const failureText: Record<VerdictFailure, string> = {
  busy: 'That was a few requests in quick succession. Wait a minute, then ask again.',
  unavailable:
    'The verdict cannot be given just now. The cards and their meanings above still stand; try again later.',
}

/**
 * Asks an AI model to read the whole spread together. The parent gives this a `key`
 * made from the spread, so a new deal starts it afresh.
 */
export default function Verdict({ method, question, draws }: Props) {
  const [state, setState] = useState<State>({ status: 'idle' })
  const inFlight = useRef<AbortController | null>(null)

  // Stop waiting for an answer nobody will see.
  useEffect(() => () => inFlight.current?.abort(), [])

  const ask = async () => {
    inFlight.current?.abort()
    const controller = new AbortController()
    inFlight.current = controller

    trackEvent('request_verdict', { method })
    setState({ status: 'loading' })
    try {
      const text = await requestVerdict({ method, question, draws }, controller.signal)
      setState({ status: 'done', text })
    } catch (error) {
      if (controller.signal.aborted) return
      setState({
        status: 'failed',
        reason: error instanceof VerdictError ? error.reason : 'unavailable',
      })
    }
  }

  return (
    <section className="oracle" aria-labelledby="oracle-title">
      <h2 id="oracle-title" className="label-heading">
        The verdict
      </h2>

      <div aria-live="polite" className="oracle__body">
        {state.status === 'idle' && (
          <p className="oracle__lede">
            Have the whole spread read together, in answer to your question.
          </p>
        )}
        {state.status === 'loading' && <p className="oracle__lede">Reading the cards…</p>}
        {state.status === 'done' && <p className="oracle__text">{state.text}</p>}
        {state.status === 'failed' && <p className="oracle__lede">{failureText[state.reason]}</p>}
      </div>

      <button
        type="button"
        className={`btn${state.status === 'done' ? ' btn--ghost' : ''}`}
        disabled={state.status === 'loading'}
        onClick={ask}
      >
        {state.status === 'done' || state.status === 'failed' ? 'Ask again' : 'Give the verdict'}
      </button>

      <p className="oracle__note">
        Written by an AI model from Waite's meanings, as a reflection and not as advice. Your
        question and the cards are sent to Cloudflare to write it.
      </p>
    </section>
  )
}
