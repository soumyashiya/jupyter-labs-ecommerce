import { useId, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import Reveal from '../ui/Reveal'
import SplitReveal from '../ui/SplitReveal'
import CtaLink from '../ui/CtaLink'
import Chip from '../ui/Chip'
import { FAQS } from '../../lib/content'
import { useReducedMotion } from '../../lib/useReducedMotion'

type Faq = (typeof FAQS)[number]

/** Categories in the order they first appear, so the chip row is stable. */
const CATEGORIES = Array.from(new Set(FAQS.map((f) => f.category)))

/**
 * Homepage FAQ — heading on the left, questions on the right.
 *
 * The split is the reference design's own FAQ layout, and it earns its keep:
 * the questions are the scannable part, so they take the wider column and the
 * reader's eye line, while the ask ("still stuck? talk to us") stays pinned
 * beside them for the whole scroll instead of being buried under the last
 * answer.
 *
 * Rows are separated by a single hairline rather than being boxed into cards.
 * Six bordered cards stacked vertically produce twelve horizontal rules where
 * seven will do, and the list reads as a list rather than as six objects.
 *
 * One panel open at a time, the first open on arrival, so the section never
 * reads as a wall of closed bars. Content lives in lib/content.ts; the matching
 * FAQPage JSON-LD is emitted from App.tsx off that same list.
 */
export default function Faq() {
  const [category, setCategory] = useState(CATEGORIES[0])
  const [open, setOpen] = useState<string | null>(null)

  const shown = useMemo(() => FAQS.filter((f) => f.category === category), [category])

  // The first question of whichever category is showing starts open, so the
  // panel is never a wall of closed bars. Keyed by question rather than index
  // so switching category cannot leave a stale row expanded.
  const openKey = open ?? shown[0]?.q

  return (
    <section id="faq" className="sec-lav section-pad relative bg-bg">
      <div className="container-x">
        <div className="grid gap-6 sm:gap-10 lg:grid-cols-12 lg:gap-16">
          {/* ── Ask ── */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <Reveal>
                <p className="eyebrow mb-3">Ordering From Jupyter Labs</p>
              </Reveal>

              <SplitReveal as="h2" delay={0.08} className="type-section font-display uppercase text-ink">
                Everything you need to know.
              </SplitReveal>

              <Reveal delay={0.16}>
                <p className="mt-4 max-w-md max-sm:hidden text-[16px] leading-[1.4] text-muted text-pretty">
                  Testing, documentation, storage and delivery — the answers behind every order. Anything
                  not covered here, the lab will answer directly.
                </p>
              </Reveal>

              <Reveal delay={0.24}>
                <div className="mt-5 max-sm:hidden sm:mt-8">
                  <CtaLink to="/contact" arrow>
                    Contact Support
                  </CtaLink>
                </div>
              </Reveal>
            </div>
          </div>

          {/* ── Questions ── */}
          <div className="min-w-0 lg:col-span-7">
            {/* Category chips, as in the reference. Six questions is few enough
                to list in full, but the chips are what let the section grow
                without turning into a scroll of its own. */}
            <Reveal>
              <div role="tablist" aria-label="Question categories" className="mb-4 flex flex-wrap gap-2 max-sm:mb-5 max-sm:grid max-sm:grid-cols-3 max-sm:gap-1 max-sm:!rounded-[14px] max-sm:bg-white/75 max-sm:p-1 max-sm:shadow-[0_6px_18px_-12px_rgba(114,76,233,0.45)] max-sm:ring-1 max-sm:ring-[#e6dcfb] sm:mb-6">
                {CATEGORIES.map((c) => (
                  <Chip
                    key={c}
                    tab
                    id={`faq-tab-${c}`}
                    controls="faq-panel"
                    className={`max-sm:m-0 max-sm:h-auto max-sm:min-h-11 max-sm:!rounded-[10px] max-sm:!border-0 max-sm:whitespace-normal max-sm:px-1.5 max-sm:py-1.5 max-sm:text-center max-sm:text-[13px] max-sm:leading-tight ${
                      category === c
                        ? 'max-sm:bg-[linear-gradient(135deg,#ff2277_0%,#724ce9_100%)] max-sm:font-medium max-sm:!text-white max-sm:shadow-[0_4px_12px_-6px_rgba(114,76,233,0.7)]'
                        : 'max-sm:!text-[#4a3a66]'
                    }`}
                    active={category === c}
                    onClick={() => {
                      setCategory(c)
                      setOpen(null)
                    }}
                  >
                    {c}
                  </Chip>
                ))}
              </div>
            </Reveal>

            {/* The top rule closes the list off; each row then supplies its own
                bottom rule, so there is exactly one line between neighbours. */}
            <ul
              id="faq-panel"
              role="tabpanel"
              aria-labelledby={`faq-tab-${category}`}
              className="border-t border-line"
            >
              {shown.map((f, i) => (
                <li key={f.q} className="border-b border-line">
                  <Item
                    index={i}
                    faq={f}
                    open={openKey === f.q}
                    onToggle={() => setOpen(openKey === f.q ? '' : f.q)}
                  />
                </li>
              ))}
            </ul>

            {/* Phone: the support ask sits after the answers rather than
                between the heading and the questions. */}
            <p className="mt-5 text-[14px] text-muted sm:hidden">
              Still have a question?{' '}
              <Link to="/contact" className="text-ink underline underline-offset-4">
                Contact support
              </Link>
            </p>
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
    <>
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          id={`${id}-trigger`}
          className="flex min-h-11 w-full items-center gap-3.5 py-4 text-left sm:gap-5 sm:py-5"
        >
          <span className={`shrink-0 font-display text-[14px] tabular-nums ${open ? 'text-[#8246d9]' : 'text-muted'}`} aria-hidden="true">
            0{index + 1}
          </span>

          <span className="flex-1 font-display text-[15.5px] sm:text-[17px] uppercase leading-[1.25] text-ink">{faq.q}</span>

          {/* A chevron that rotates to point up when open — one shape rotating
              reads as a state change, where swapping two glyphs reads as a
              replacement. */}
          <svg
            width="14"
            height="14"
            viewBox="0 0 12 8"
            fill="none"
            aria-hidden="true"
            className={`shrink-0 text-ink transition-transform duration-300 ease-[cubic-bezier(0.165,0.84,0.44,1)] ${
              open ? 'rotate-180' : ''
            }`}
          >
            <path d="M0.9 1.2L6 6.3L11.1 1.2" stroke="currentColor" strokeWidth="1.4" />
          </svg>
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
            {/* Indented to the question text, not the number, so the answer
                hangs off the same line the eye is already following. */}
            <div className="pb-5 pl-[2.1rem] pr-1 sm:pb-6 sm:pl-[2.6rem] sm:pr-8">
              <p className="max-w-xl text-[14.5px] leading-[1.6] sm:text-[16px] sm:leading-[1.5] text-muted text-pretty">{faq.a}</p>

              {'link' in faq && faq.link && (
                <div className="mt-5">
                  <CtaLink to={faq.link.to} variant="glass" compact arrow>
                    {faq.link.label}
                  </CtaLink>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
