import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Reveal from '../ui/Reveal'
import SplitReveal from '../ui/SplitReveal'
import CtaLink from '../ui/CtaLink'
import { FAQS } from '../../lib/content'
import { useReducedMotion } from '../../lib/useReducedMotion'

type Faq = (typeof FAQS)[number]

/**
 * Homepage FAQ — a sticky editorial column on the left, the questions on the
 * right.
 *
 * Why this shape rather than a centred stack: the questions are the scannable
 * part, so they get the wider column and the reader's eye line, while the ask
 * ("still stuck? talk to us") stays pinned beside them for the whole scroll
 * instead of being buried under the last answer.
 *
 * One panel open at a time, the first open on arrival — so the section never
 * reads as a wall of closed bars, and a reader always has an example of what
 * opening one gives them. Content lives in lib/content.ts; the matching
 * FAQPage JSON-LD is emitted from App.tsx off that same list.
 */
export default function Faq() {
  const [open, setOpen] = useState<number | null>(0)

  return (
    <section id="faq" className="section-pad relative bg-bg">
      <div className="container-x">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          {/* ── Ask ── */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <Reveal>
                <p className="eyebrow mb-4 inline-flex items-center gap-2">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                  Questions
                </p>
              </Reveal>

              <SplitReveal
                as="h2"
                mode="lines"
                stagger={0.12}
                className="type-section font-display font-medium leading-[1.08] tracking-[-0.015em] text-ink"
              >
                {'Everything you\nneed to know.'}
              </SplitReveal>

              <Reveal delay={0.15}>
                <p className="mt-6 max-w-md text-base leading-[1.55] text-muted text-pretty">
                  Testing, documentation, storage and delivery — the answers behind every order. Anything
                  not covered here, the lab will answer directly.
                </p>
              </Reveal>

              <Reveal delay={0.25}>
                <div className="mt-8">
                  <CtaLink to="/contact" variant="outline" arrow>
                    Contact Support
                  </CtaLink>
                </div>
              </Reveal>
            </div>
          </div>

          {/* ── Questions ── */}
          <div className="lg:col-span-7">
            <ul className="space-y-3">
              {FAQS.map((f, i) => (
                <li key={f.q}>
                  <Reveal delay={Math.min(i, 4) * 0.06} y={24}>
                    <Item index={i} faq={f} open={open === i} onToggle={() => setOpen(open === i ? null : i)} />
                  </Reveal>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}

function Item({
  index,
  faq,
  open,
  onToggle,
}: {
  index: number
  faq: Faq
  open: boolean
  onToggle: () => void
}) {
  const id = useId()
  const reduced = useReducedMotion()

  return (
    <div
      className={`overflow-hidden rounded-[var(--radius-xl2)] border transition-[background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        open
          ? 'border-accent-dark/25 bg-section shadow-[0_24px_60px_-40px_rgba(15,118,110,0.45)]'
          : 'border-line bg-card hover:border-accent-dark/25'
      }`}
    >
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          id={`${id}-trigger`}
          className="group flex w-full items-start gap-4 px-6 py-5 text-left sm:gap-6 sm:px-8 sm:py-6"
        >
          <span
            className={`mt-0.5 shrink-0 font-display text-sm font-medium tabular-nums transition-colors duration-400 sm:mt-1 ${
              open ? 'text-accent-dark' : 'text-muted/70 group-hover:text-accent-dark'
            }`}
            aria-hidden="true"
          >
            0{index + 1}
          </span>

          <span
            className={`flex-1 font-display text-base font-medium leading-[1.35] tracking-[-0.01em] transition-colors duration-400 sm:text-lg ${
              open ? 'text-accent-dark' : 'text-ink group-hover:text-accent-dark'
            }`}
          >
            {faq.q}
          </span>

          {/* Plus that rotates into a minus — one stroke holds, the other turns,
              so it never jumps between two icons. Matches /research. */}
          <span
            aria-hidden="true"
            className={`relative mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-colors duration-400 ${
              open ? 'border-accent-dark bg-accent-dark text-bg' : 'border-line text-accent-dark group-hover:border-accent-dark'
            }`}
          >
            <span className="absolute h-px w-3 bg-current" />
            <span
              className={`absolute h-3 w-px bg-current transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                open ? 'rotate-90' : 'rotate-0'
              }`}
            />
          </span>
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
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            {/* Indented to the question text, not the number, so the answer
                hangs off the same line the eye is already following. */}
            <div className="px-6 pb-6 sm:pb-7 sm:pl-[4.25rem] sm:pr-16">
              <p className="max-w-xl text-sm leading-[1.65] text-muted text-pretty">{faq.a}</p>

              {'link' in faq && faq.link && (
                <CtaLink
                  to={faq.link.to}
                  variant="outline"
                  plain
                  className="mt-5 !px-5 !py-2 !text-[0.8rem]"
                  arrow
                >
                  {faq.link.label}
                </CtaLink>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
