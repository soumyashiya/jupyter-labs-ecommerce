import { http } from './http'
import type { ApiError } from '../types/api'

/**
 * Batch / lot verification lookup.
 *
 * IMPORTANT — there is no batch verification endpoint today. The User Order
 * Service exposes auth, promos, payment-capture, newsletter and user-orders;
 * the companion Express server in /server owns only contact and order mail.
 * Nothing in either backend stores batch, lot or certificate records.
 *
 * So this module deliberately does NOT invent results. It is the single seam
 * where the real endpoint gets connected: set the path once and every state in
 * the UI starts working against live data, with no component changes.
 *
 *   VITE_BATCH_VERIFICATION_PATH=/api/batches
 *
 * With that unset — which is the case right now — `verify()` resolves to
 * `{ status: 'unavailable' }` without making a request, and the section tells
 * the visitor that lookups are not available yet. That is the honest state: a
 * real batch reported as "not found" because the service was never built would
 * be worse than saying nothing, and a fabricated "verified" card on a page that
 * sells research compounds is not something to ship under any circumstance.
 *
 * The response is normalised defensively rather than typed against a fixed
 * contract, because no contract exists yet to type against — types/api.ts is
 * documented as mirroring API_DOCUMENTATION-USER-ORDER.md and speculative
 * shapes do not belong in it.
 */

/** A verified batch record, as rendered by BatchVerificationResult. */
export interface BatchRecord {
  /** Echoed back from the service, not from the visitor's input. */
  batchNumber: string
  productName: string | null
  /** Free-text status from the backend, e.g. "Verified", "Released". */
  status: string | null
  /** Testing summary, e.g. "HPLC — identity, purity, potency". */
  testing: string | null
  documentationAvailable: boolean
  /** Absolute or site-relative URL to the certificate, when one is published. */
  certificateUrl: string | null
  /** ISO date or human string; rendered only when present. */
  testedOn: string | null
}

export type BatchVerificationOutcome =
  | { status: 'verified'; record: BatchRecord }
  | { status: 'not-found' }
  /** The lookup service is not configured or not reachable — not the visitor's fault. */
  | { status: 'unavailable'; message: string }
  | { status: 'error'; message: string }

/** Set to the lookup path once the endpoint exists. Empty = feature not wired. */
const ENDPOINT_PATH = (import.meta.env.VITE_BATCH_VERIFICATION_PATH ?? '').trim()

/** True when a real lookup can be attempted. Exported so the UI can adjust copy. */
export const isBatchVerificationConfigured = ENDPOINT_PATH.length > 0

/**
 * Accepts anything a printed label might realistically carry — letters, digits,
 * dashes, underscores, dots and internal spaces. Deliberately permissive: the
 * backend is the authority on what a real batch number looks like, and a regex
 * guessed here would reject genuine codes. This only screens out empty input
 * and obvious noise before spending a request.
 */
const PLAUSIBLE_CODE = /^[A-Za-z0-9][A-Za-z0-9 ._-]{1,39}$/

export function isPlausibleBatchCode(raw: string): boolean {
  return PLAUSIBLE_CODE.test(raw.trim())
}

/** Pulls a string field from an unknown payload, tolerating several key spellings. */
function pickString(source: Record<string, unknown>, ...keys: string[]): string | null {
  for (const key of keys) {
    const value = source[key]
    if (typeof value === 'string' && value.trim()) return value.trim()
    if (typeof value === 'number') return String(value)
  }
  return null
}

function normalise(payload: unknown, fallbackCode: string): BatchRecord | null {
  if (!payload || typeof payload !== 'object') return null

  // Tolerate both a bare record and the { success, data } envelope the rest of
  // this API uses, so connecting the endpoint does not require a rewrite here.
  const envelope = payload as Record<string, unknown>
  const body = (
    envelope.data && typeof envelope.data === 'object'
      ? envelope.data
      : envelope.batch && typeof envelope.batch === 'object'
        ? envelope.batch
        : envelope
  ) as Record<string, unknown>

  // An explicit negative result is a "not found", not a malformed record.
  if (envelope.found === false || envelope.valid === false) return null

  const batchNumber = pickString(body, 'batchNumber', 'batch_number', 'batch', 'lot', 'lotNumber')
  const certificateUrl = pickString(body, 'certificateUrl', 'certificate_url', 'coaUrl', 'coa_url')
  const documentation = body.documentationAvailable ?? body.documentation_available

  return {
    // Never echo unverified visitor input as if the service returned it.
    batchNumber: batchNumber ?? fallbackCode,
    productName: pickString(body, 'productName', 'product_name', 'product', 'compound'),
    status: pickString(body, 'status', 'batchStatus', 'batch_status'),
    testing: pickString(body, 'testing', 'testingSummary', 'testing_summary', 'tests'),
    documentationAvailable:
      typeof documentation === 'boolean' ? documentation : Boolean(certificateUrl),
    certificateUrl,
    testedOn: pickString(body, 'testedOn', 'tested_on', 'testedAt', 'tested_at', 'date'),
  }
}

/**
 * Never throws — every outcome is a value the section renders as inline UI, so a
 * rejected promise would turn a recoverable state into an unhandled one.
 */
async function verify(rawCode: string): Promise<BatchVerificationOutcome> {
  const code = rawCode.trim()

  if (!isPlausibleBatchCode(code)) {
    return { status: 'error', message: 'Please enter a valid batch number.' }
  }

  if (!isBatchVerificationConfigured) {
    return {
      status: 'unavailable',
      message: 'Batch lookup is not available online yet.',
    }
  }

  try {
    const res = await http.get(`${ENDPOINT_PATH}/${encodeURIComponent(code)}`)
    const record = normalise(res.data, code)
    return record ? { status: 'verified', record } : { status: 'not-found' }
  } catch (err) {
    const apiError = err as ApiError
    // 404 is the documented "no such code" signal across this API (see
    // promo.service.ts), so it is a real answer rather than a failure.
    if (apiError?.status === 404) return { status: 'not-found' }

    // 0 = network/CORS/offline, 5xx = the service is down. Either way the
    // visitor's batch number may well be fine, so do not imply otherwise.
    if (!apiError?.status || apiError.status >= 500) {
      return {
        status: 'unavailable',
        message: "The verification service isn't responding just now. Please try again shortly.",
      }
    }

    return {
      status: 'error',
      message: apiError?.serverMessage || 'We could not check that batch number. Please try again.',
    }
  }
}

export const batchVerificationService = { verify, isPlausibleBatchCode, isBatchVerificationConfigured }
