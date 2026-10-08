import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useReducedMotion } from '../../../lib/useReducedMotion'
import type { BatchVerificationOutcome } from '../../../services/batchVerification.service'

interface Props {
  outcome: Exclude<BatchVerificationOutcome, { status: 'error' }>
  /** Clears the result and returns focus to the field. */
  onReset: () => void
}

const EASE = [0.16, 1, 0.3, 1] as const

/** One label/value row. Values the backend did not send are simply not rendered. */
function Row({ label, value, mono = false }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex flex-col gap-1 border-t border-line py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
      <dt className="text-xs uppercase tracking-[0.18em] text-muted">{label}</dt>
      <dd
        className={`text-sm text-ink ${mono ? 'font-display tracking-[0.1em]' : ''} sm:text-right`}
      >
        {value}
      </dd>
    </div>
  )
}

/**
 * Outcome panel for a batch lookup.
 *
 * Every field here is rendered only when the service actually returned it —
 * there are no placeholder values, no defaulted "Verified" status and no
 * invented certificate link. A record that comes back without testing detail
 * shows no testing row rather than an encouraging guess.
 *
 * `role="status"` + aria-live="polite" so the outcome is announced once it
 * lands, without interrupting whatever the visitor is doing.
 */
export default function BatchVerificationResult({ outcome, onReset }: Props) {
  const reduced = useReducedMotion()

  const rise = reduced
    ? {}
    : {
        initial: { opacity: 0, y: 14 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.65, ease: EASE },
      }

  if (outcome.status === 'verified') {
    const { record } = outcome

    return (
      <motion.div
        {...rise}
        role="status"
        aria-live="polite"
        className="overflow-hidden rounded-[1.5rem] border border-accent-dark/25 bg-bg"
      >
        <div className="flex items-center gap-3.5 border-b border-line bg-accent-dark/[0.06] px-6 py-5">
          <span
            aria-hidden="true"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent-dark text-bg"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <motion.path
                d="M5 12.5l4.5 4.5L19 7.5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={reduced ? undefined : { pathLength: 0 }}
                animate={reduced ? undefined : { pathLength: 1 }}
                transition={reduced ? undefined : { duration: 0.5, delay: 0.15, ease: 'easeOut' }}
              />
            </svg>
          </span>
          <p className="font-display text-sm font-medium uppercase tracking-[0.18em] text-accent-dark">
            Batch verified
          </p>
        </div>

        <dl className="px-6 pb-2 pt-1">
          <Row label="Batch number" value={record.batchNumber} mono />
          {record.productName && <Row label="Product" value={record.productName} />}
          {record.status && <Row label="Batch status" value={record.status} />}
          {record.testing && <Row label="Testing" value={record.testing} />}
          {record.testedOn && <Row label="Tested" value={record.testedOn} />}
          <Row
            label="Documentation"
            value={record.documentationAvailable ? 'Available' : 'Not published'}
          />
        </dl>

        <div className="flex flex-col gap-3 border-t border-line px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          {record.certificateUrl ? (
            <a
              href={record.certificateUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-2 text-sm font-medium text-accent-dark transition-colors hover:text-accent"
            >
              View documentation
              <span
                aria-hidden="true"
                className="transition-transform duration-500 group-hover:translate-x-1"
              >
                →
              </span>
            </a>
          ) : (
            <p className="text-sm text-muted">
              No certificate is published for this batch online.
            </p>
          )}

          <button
            type="button"
            onClick={onReset}
            className="text-sm tracking-wide text-muted underline underline-offset-4 transition-colors hover:text-ink"
          >
            Check another batch
          </button>
        </div>
      </motion.div>
    )
  }

  // ── Not found / service unavailable ──
  // Both are "no answer", but they are not the same answer, and conflating them
  // would tell a visitor holding a genuine vial that their batch is unknown.
  const isNotFound = outcome.status === 'not-found'

  return (
    <motion.div
      {...rise}
      role="status"
      aria-live="polite"
      className="rounded-[1.5rem] border border-line bg-bg px-6 py-6"
    >
      <div className="flex items-start gap-3.5">
        <span
          aria-hidden="true"
          className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-section text-muted"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            aria-hidden="true"
          >
            {isNotFound ? (
              <>
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.6-3.6" />
              </>
            ) : (
              <>
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7.5v5.5M12 16.5h.01" />
              </>
            )}
          </svg>
        </span>

        <div className="flex-1">
          <p className="font-display text-base font-medium text-ink">
            {isNotFound ? 'Batch not found' : 'Verification unavailable'}
          </p>
          <p className="mt-2 text-sm leading-[1.55] text-muted text-pretty">
            {isNotFound
              ? 'Please check the batch number and try again. It is printed on the carton and on the pen label.'
              : outcome.message}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
            <button
              type="button"
              onClick={onReset}
              className="rounded-full border border-accent-dark px-5 py-2.5 text-sm tracking-wide text-accent-dark transition-colors duration-500 hover:bg-accent-dark hover:text-bg"
            >
              Try again
            </button>
            <Link
              to="/contact"
              className="text-sm text-muted underline underline-offset-4 transition-colors hover:text-ink"
            >
              Request documentation
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
