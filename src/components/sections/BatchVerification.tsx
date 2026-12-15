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
    <section id="verify" className="sec-verify section-pad relative -mt-px overflow-hidden !pt-6 sm:!pt-8">
      <div className="container-x relative">
        {/* A single hairline box. The blurred accent wash and the technical grid
            pattern that used to sit behind this panel are both gone — this
            design marks a region with one rule and a tonal fill, and layering
            texture under a form only competes with the field the visitor is
            meant to be looking at. */}
        <div ref={panelRef} className="relative mx-auto max-w-5xl overflow-hidden border border-[#e2d6fa] !rounded-[22px] bg-white shadow-[0_30px_70px_-36px_rgba(74,29,150,0.5),0_2px_8px_-4px_rgba(74,29,150,0.12)]">
          <div className="relative grid gap-6 p-5 sm:gap-8 sm:p-9 lg:grid-cols-[1fr_1.1fr] lg:gap-0 lg:p-10">
            {/* ── Left: what this is ── */}
            <div className="flex flex-col lg:pr-10">
              <span aria-hidden="true" className="mb-4 block h-[3px] w-16 bg-[linear-gradient(90deg,#ff2277,#8246d9)]" />
              <Heading
                eyebrow="Verify Your Batch"
                title={'Check the batch in front of you.'}
                hideIntroOnMobile
                intro="Check the documentation and verification details associated with your Jupyter Labs batch. The number is printed on the carton and on the pen label."
              />


              {/* ── Pipeline rail ──
                  Doubles as the loading indicator: it advances to Analysis while
                  the lookup runs and completes only on a verified result, so the
                  motion always describes something true. */}
              <div className="mt-5 sm:mt-8 lg:mt-auto lg:pt-8">
                <ol className="flex items-start gap-2">
                  {STAGES.map((stage, i) => {
                    const lit = i < litThrough
                    const working = phase === 'verifying' && i === litThrough - 1
                    return (
                      <li key={stage} className="flex min-w-0 flex-1 flex-col gap-2">
                        <span
                          aria-hidden="true"
                          className={`h-[3px] w-full transition-colors duration-500 ${
                            lit ? 'grad-rule' : 'bg-line-strong'
                          } ${working && !reduced ? 'motion-safe:animate-pulse' : ''}`}
                        />
                        {/* Below sm the four labels cannot fit side by side —
                            "DOCUMENTATION" alone is wider than a quarter of a
                            320px panel, and truncating left "VERIFI…" on screen.
                            The bars still carry the progress there; the stage
                            name moves to the single caption underneath. */}
                        <span
                          className={`hidden text-[13px] uppercase leading-[1.3] transition-colors duration-500 sm:block lg:text-[11.5px] lg:tracking-[0.02em] ${
                            lit ? 'text-ink' : 'text-faint'
                          }`}
                        >
                          {stage}
                        </span>
                      </li>
                    )
                  })}
                </ol>
                <p className="mt-2.5 text-[13px] uppercase text-muted sm:hidden">
                  {STAGES[Math.max(0, litThrough - 1)]}
                </p>
              </div>
            </div>

            {/* ── Right: the lookup ── */}
            <Reveal delay={0.1}>
              <div className="h-full border-t border-[#ece4fb] pt-6 sm:pt-8 lg:border-l lg:border-t-0 lg:pl-10 lg:pt-1">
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

                <p className="mt-5 flex items-start gap-2.5 text-[13.5px] leading-[1.45] text-muted">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="mt-px shrink-0 text-[#8246d9]">
                    <path d="M12 3l7 3v5.5c0 4.4-3 8.2-7 9.5-4-1.3-7-5.1-7-9.5V6l7-3z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                    <path d="M8.8 12.2l2.2 2.2 4.4-4.6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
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
