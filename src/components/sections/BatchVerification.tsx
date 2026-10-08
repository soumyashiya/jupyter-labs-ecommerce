import { useRef, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import Heading from '../ui/Heading'
import Reveal from '../ui/Reveal'
import { useReducedMotion } from '../../lib/useReducedMotion'
import {
  batchVerificationService,
  isBatchVerificationConfigured,
  type BatchVerificationOutcome,
} from '../../services/batchVerification.service'
import BatchVerificationForm from './batch/BatchVerificationForm'
import BatchVerificationResult from './batch/BatchVerificationResult'

/**
 * Verify your batch — lookup for a specific lot's documentation.
 *
 * Sits after the testing story (Science) and the batch-documentation story
 * (Benefits, "What ships with every batch") and immediately before Testimonials:
 * explain how every batch is tested, then let the visitor check their own.
 *
 * State lives here and nowhere else. The form is presentational, the result
 * panel is presentational, and every network concern is behind
 * batchVerificationService — so wiring the real endpoint touches one file.
 *
 * NOTE: no batch endpoint exists in either backend today, so with
 * VITE_BATCH_VERIFICATION_PATH unset the service short-circuits to "unavailable"
 * and the panel says so. Nothing here fabricates a verified batch.
 */
const STAGES = ['Batch', 'Analysis', 'Documentation', 'Verified'] as const

const TRUST = ['Independent testing', 'Batch documentation', 'Research use only'] as const

type Phase = 'idle' | 'verifying' | 'done'

export default function BatchVerification() {
  const [code, setCode] = useState('')
  const [phase, setPhase] = useState<Phase>('idle')
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [outcome, setOutcome] = useState<Exclude<BatchVerificationOutcome, { status: 'error' }> | null>(
    null,
  )
  const reduced = useReducedMotion()
  const panelRef = useRef<HTMLDivElement>(null)

  /** How far along the BATCH → ANALYSIS → DOCUMENTATION → VERIFIED rail to light up. */
  const litThrough =
    phase === 'verifying'
      ? 2
      : phase === 'done' && outcome?.status === 'verified'
        ? STAGES.length
        : phase === 'done'
          ? 1
          : 0

  async function onSubmit() {
    const trimmed = code.trim()

    // Empty and malformed input never reach the network.
    if (!trimmed) {
      setFieldError('Please enter a valid batch number.')
      return
    }
    if (!batchVerificationService.isPlausibleBatchCode(trimmed)) {
      setFieldError('Please enter a valid batch number.')
      return
    }

    setFieldError(null)
    setOutcome(null)
    setPhase('verifying')

    const result = await batchVerificationService.verify(trimmed)

    // A validation rejection belongs under the field, not in the result panel.
    if (result.status === 'error') {
      setFieldError(result.message)
      setPhase('idle')
      return
    }

    setOutcome(result)
    setPhase('done')
  }

  function onReset() {
    setOutcome(null)
    setPhase('idle')
    setFieldError(null)
    setCode('')
    // Put the caret back where the next attempt starts.
    panelRef.current?.querySelector('input')?.focus()
  }

  return (
    <section id="verify" className="section-pad relative overflow-hidden bg-bg">
      {/* Ambient wash. Decorative only — the panel below carries its own
          contrast and does not depend on these. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-48 top-10 h-[32rem] w-[32rem] rounded-full bg-accent/10 blur-[150px]"
      />

      <div className="container-x relative">
        <div
          ref={panelRef}
          className="relative overflow-hidden rounded-[2rem] border border-line bg-section"
        >
          {/* Fine technical grid. Pure CSS, no asset, masked so it fades out
              before it reaches the copy. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.55]"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(15,118,110,0.07) 1px, transparent 1px), linear-gradient(to bottom, rgba(15,118,110,0.07) 1px, transparent 1px)',
              backgroundSize: '46px 46px',
              maskImage: 'radial-gradient(120% 90% at 85% 0%, #000 0%, transparent 72%)',
              WebkitMaskImage: 'radial-gradient(120% 90% at 85% 0%, #000 0%, transparent 72%)',
            }}
          />

          <div className="relative grid gap-10 p-7 sm:p-10 lg:grid-cols-[1fr_1.05fr] lg:gap-16 lg:p-14">
            {/* ── Left: what this is ── */}
            <div className="flex flex-col">
              <Heading
                eyebrow="Verify Your Batch"
                eyebrowGap="mb-5"
                title={'Check the batch\nin front of you.'}
                intro="Check the documentation and verification details associated with your Jupyter Labs batch. The number is printed on the carton and on the pen label."
              />

              <ul className="mt-9 flex flex-col gap-3">
                {TRUST.map((t) => (
                  <li key={t} className="flex items-center gap-3 text-sm text-muted">
                    <span
                      aria-hidden="true"
                      className="grid h-5 w-5 shrink-0 place-items-center rounded-full border border-accent-dark/30 text-accent-dark"
                    >
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path
                          d="M5 12.5l4.5 4.5L19 7.5"
                          stroke="currentColor"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                    {t}
                  </li>
                ))}
              </ul>

              {/* ── Pipeline rail ──
                  Doubles as the loading indicator: it advances to Analysis while
                  the lookup runs and completes only on a verified result, so the
                  motion always describes something true. */}
              <div className="mt-10 lg:mt-auto lg:pt-12">
                <ol className="flex items-start gap-2">
                  {STAGES.map((stage, i) => {
                    const lit = i < litThrough
                    const working = phase === 'verifying' && i === litThrough - 1
                    return (
                      <li key={stage} className="flex min-w-0 flex-1 flex-col gap-2">
                        <span
                          aria-hidden="true"
                          className={`h-[3px] w-full rounded-full transition-colors duration-700 ${
                            lit ? 'bg-accent-dark' : 'bg-line'
                          } ${working && !reduced ? 'motion-safe:animate-pulse' : ''}`}
                        />
                        {/* Below sm the four labels cannot fit side by side —
                            "DOCUMENTATION" alone is wider than a quarter of a
                            320px panel, and truncating left "VERIFI…" on screen.
                            The bars still carry the progress there; the stage
                            name moves to the single caption underneath. */}
                        <span
                          className={`hidden text-[0.68rem] uppercase leading-[1.3] tracking-[0.16em] transition-colors duration-700 sm:block ${
                            lit ? 'text-accent-dark' : 'text-muted/70'
                          }`}
                        >
                          {stage}
                        </span>
                      </li>
                    )
                  })}
                </ol>
                <p className="mt-2.5 text-[0.68rem] uppercase tracking-[0.16em] text-muted sm:hidden">
                  {STAGES[Math.max(0, litThrough - 1)]}
                </p>
              </div>
            </div>

            {/* ── Right: the lookup ── */}
            <Reveal delay={0.1}>
              <div className="rounded-[1.75rem] border border-line bg-bg/70 p-6 backdrop-blur-sm sm:p-8">
                <BatchVerificationForm
                  value={code}
                  onChange={(v) => {
                    setCode(v)
                    if (fieldError) setFieldError(null)
                  }}
                  onSubmit={onSubmit}
                  error={fieldError}
                  busy={phase === 'verifying'}
                />

                <p className="mt-5 text-xs leading-[1.5] text-muted">
                  Independent testing · Batch documentation · Research use only
                </p>

                {/* Said plainly rather than discovered after a failed lookup. */}
                {!isBatchVerificationConfigured && phase === 'idle' && !outcome && (
                  <p className="mt-5 border-t border-line pt-5 text-xs leading-[1.55] text-muted">
                    Online batch lookup is not live yet. For documentation on a specific lot,
                    contact us with the batch number and we will send the certificate.
                  </p>
                )}

                <AnimatePresence mode="wait">
                  {outcome && (
                    <div key={outcome.status} className="mt-6">
                      <BatchVerificationResult outcome={outcome} onReset={onReset} />
                    </div>
                  )}
                </AnimatePresence>

                {/* Progress is announced on its own, so a screen-reader user is
                    not left in silence between submit and result. */}
                <p aria-live="polite" className="sr-only">
                  {phase === 'verifying' ? 'Verifying batch number, please wait.' : ''}
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
