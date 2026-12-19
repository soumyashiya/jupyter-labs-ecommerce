import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Heading from '../ui/Heading'
import Reveal from '../ui/Reveal'
import Img from '../ui/Img'
import CtaLink from '../ui/CtaLink'
import { BENEFITS } from '../../lib/content'
import { useReducedMotion } from '../../lib/useReducedMotion'

type Benefit = (typeof BENEFITS)[number]

/**
 * "What ships with every batch" — image left, expandable standards right.
 *
 * This is the reference design's `dynamic_content_grid`: a single large
 * photograph holding the left half, a stack of hairline cards on the right
 * each with a "+" in its own divided cell, and the section's call to action
 * underneath them.
 *
 * The cards are a real accordion rather than a decorative "+": the title is
 * always readable and the detail expands. The reference shows body copy and a
 * "+" simultaneously, which implies there is a third level of content behind
 * it — there isn't one here, and a control that does nothing is worse than no
 * control.
 *
 * One panel open at a time, the first open on arrival, so the stack never
 * reads as four closed bars.
 */
export default function Benefits() {
  const [open, setOpen] = useState<string | null>(BENEFITS[0].k)

  return (
    <section id="benefits" className="sec-lav section-pad relative bg-bg">
      <div className="container-x">
        <Heading
          eyebrow="The Jupyter Labs Standard"
          title={'What ships with every batch.'}
          hideIntroOnMobile
          intro="Four things in every Jupyter Labs box: verified purity, independent testing, full documentation and stability-grade packing."
        />

        {/* Centred, not top-aligned: the photograph and the card stack are
            different heights by nature, and hanging both from the top leaves
            the taller one running on alone past the end of the other. */}
        <div className="mt-6 grid items-center gap-5 sm:mt-10 sm:grid-cols-2 sm:gap-6 lg:gap-12">
          <Reveal>
            <Img
              src="/images/alluvi/alluvi-retatrutide-sunlit-lounge.webp"
              alt="An ALLUVI Retatrutide 40 mg carton and pre-filled pen on a walnut table in front of a smiling man in a sunlit lounge"
              aspectRatio="1/1"
              sizes="(min-width: 640px) 46vw, 92vw"
              className="w-full max-sm:aspect-[10/9]! max-sm:[&>img]:object-[50%_20%]"
              reveal="panel"
            />
          </Reveal>

          <div>
            <ul className="flex flex-col gap-2 sm:gap-3">
              {BENEFITS.map((b, i) => (
                <li key={b.k}>
                  <Reveal delay={i * 0.06}>
                    <Row
                      benefit={b}
                      open={open === b.k}
                      onToggle={() => setOpen(open === b.k ? null : b.k)}
                    />
                  </Reveal>
                </li>
              ))}
            </ul>

            <Reveal delay={0.3}>
              <div className="mt-5 sm:mt-8">
                <CtaLink to="/products" arrow>
                  Browse Catalogue
                </CtaLink>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}

function Row({
  benefit,
  open,
  onToggle,
}: {
  benefit: Benefit
  open: boolean
  onToggle: () => void
}) {
  const id = useId()
  const reduced = useReducedMotion()

  return (
    <div className="flex border border-line">
      <div className="grow">
        <h3>
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={open}
            aria-controls={`${id}-panel`}
            id={`${id}-trigger`}
            className="flex w-full items-center gap-4 px-4 py-3.5 text-left sm:p-5"
          >
            <span className="shrink-0 font-display text-[14px] tabular-nums text-muted" aria-hidden="true">
              {benefit.k}
            </span>
            <span className="font-display text-[18px] uppercase leading-[1.2] text-ink sm:text-[22px]">{benefit.t}</span>
          </button>
        </h3>

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              key="panel"
              id={`${id}-panel`}
              role="region"
              aria-labelledby={`${id}-trigger`}
              initial={reduced ? false : { height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={reduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.165, 0.84, 0.44, 1] }}
              className="overflow-hidden"
            >
              {/* Indented past the number so the body hangs off the title. */}
              <p className="pb-4 pl-[3.25rem] pr-4 text-[15px] leading-[1.4] text-muted text-pretty sm:pb-5 sm:pr-5 sm:text-[16px]">
                {benefit.d}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* The "+" sits in its own divided cell on the trailing edge and rotates
          into a cross when the row is open — the same affordance the footer
          and mobile menu accordions use. It is the most obvious thing to tap,
          so it toggles too. Hidden from assistive tech and out of the tab
          order: the button above is the accessible control and already
          reports its state, so this is a second pointer target, not a second
          control. */}
      <div
        aria-hidden="true"
        onClick={onToggle}
        className="grid w-12 shrink-0 cursor-pointer select-none place-items-center self-stretch border-l border-line text-ink"
      >
        <span
          className={`text-xl leading-none transition-transform duration-300 ease-[cubic-bezier(0.165,0.84,0.44,1)] ${
            open ? 'rotate-45' : ''
          }`}
        >
          +
        </span>
      </div>
    </div>
  )
}
