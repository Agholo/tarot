// The AI verdict: asks the Worker in worker/ to read the whole spread together.
// Off unless VITE_VERDICT_URL is set, in which case the page offers no verdict at all.

import type { Draw, MethodId } from './reading.ts'

const url = import.meta.env.VITE_VERDICT_URL

export const verdictConfigured = Boolean(url)

/** Why a verdict could not be had: 'busy' is the visitor asking too fast, the rest is on our side. */
export type VerdictFailure = 'busy' | 'unavailable'

export class VerdictError extends Error {
  readonly reason: VerdictFailure

  constructor(reason: VerdictFailure) {
    super(`verdict ${reason}`)
    this.reason = reason
  }
}

export interface VerdictRequest {
  method: MethodId
  question: string
  draws: readonly Draw[]
}

/** Rejects with VerdictError, or with an AbortError if the signal fires. */
export async function requestVerdict(
  request: VerdictRequest,
  signal: AbortSignal,
): Promise<string> {
  if (!url) throw new VerdictError('unavailable')

  let response: Response
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
      signal,
    })
  } catch (error) {
    if (signal.aborted) throw error
    throw new VerdictError('unavailable')
  }

  if (response.status === 429) throw new VerdictError('busy')
  if (!response.ok) throw new VerdictError('unavailable')

  const body: unknown = await response.json().catch(() => null)
  const verdict = (body as { verdict?: unknown } | null)?.verdict
  if (typeof verdict !== 'string' || !verdict.trim()) throw new VerdictError('unavailable')
  return verdict.trim()
}
