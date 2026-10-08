import { useEffect, useId, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import Navbar from '../components/Navbar'
import Footer from '../components/sections/Footer'
import ResearchAreas from '../components/sections/ResearchAreas'
import Heading from '../components/ui/Heading'
import Reveal from '../components/ui/Reveal'
import CtaLink from '../components/ui/CtaLink'
import SplitReveal from '../components/ui/SplitReveal'
import { ScrollTrigger } from '../lib/gsap'
import { RESEARCH_AREAS } from '../lib/content'
import { useReducedMotion } from '../lib/useReducedMotion'
import { useSeo, SITE_URL } from '../lib/useSeo'

/* ───────────────────────── page data ─────────────────────────
   Every claim below already appears in lib/content.ts (per-batch HPLC, Janoshik
   COA, 2–8°C storage, research-use-only). Nothing here asserts anything the
   product data does not — this page restates the same standard in one place so
   a visitor choosing a research area does not have to open a product to find
   out what ships with it. */

const STATS = [
  { v: '05', k: 'Research areas' },
  { v: '99%+', k: 'HPLC-verified purity' },
  { v: 'Per lot', k: 'Certificate of analysis' },
  { v: '2–8°C', k: 'Cold-chain handling' },
] as const

const STANDARD = [
  {
    icon: 'purity',
    t: 'Identity & purity',
    d: 'Every batch is analysed by high-performance liquid chromatography to verify identity and purity before it is cleared for release.',
  },
  {
    icon: 'document',
    t: 'Documented to the lot',
    d: 'An independent Janoshik certificate of analysis is issued per batch, so what you read traces back to the exact lot on your bench.',
  },
  {
    icon: 'cold',
    t: 'Stability-aware handling',
    d: 'Supplied at 2–8°C in packaging built around the compound’s storage and stability requirements, from our facility to yours.',
  },
  {
    icon: 'shield',
    t: 'Research use only',
    d: 'Supplied strictly for laboratory research and in-vitro study. Not for human or veterinary use, diagnosis, or treatment.',
  },
] as const

const PROCESS = [
  {
    n: '01',
    t: 'Literature first',
    d: 'An area only exists where the published work does. We select compounds the literature actually supports, not whatever is in demand.',
  },
  {
    n: '02',
    t: 'Specified, not blended',
    d: 'Identity and quantity are specified to the milligram. No proprietary blends, no undisclosed fillers, no rounding.',
  },
  {
    n: '03',
    t: 'Independently analysed',
    d: 'Each batch goes to an independent laboratory for identity and purity analysis before anything is released.',
  },
  {
    n: '04',
    t: 'Released with its paperwork',
    d: 'Only batches that meet the specification ship, each carrying its own certificate of analysis and lot reference.',
  },
] as const

const FAQ = [
  {
    q: 'What does a research area actually group?',
    a: 'Each area groups reference materials by the pathway or assay model they are most often used in — metabolic receptor-signalling work, mitochondrial energetics, recovery and cell-migration models, and so on. It is a way into the catalogue by scientific focus rather than by compound name.',
  },
  {
    q: 'Is a certificate of analysis included?',
    a: 'Yes. Every batch is issued an independent Janoshik certificate of analysis covering identity and purity, referenced to the lot you receive. Purity is HPLC-verified at 99%+ across the catalogue.',
  },
  {
    q: 'How should material be stored on arrival?',
    a: 'Sealed material is stored at 2–8°C and should not be frozen. Sealed shelf life is 24–36 months; storage and handling guidance is printed on each product page alongside its specification.',
  },
  {
    q: 'Can I order at volume for a facility?',
    a: 'Yes — wholesale and bulk supply is available with tiered volume pricing and per-batch COA documentation. Send the compounds and quantities you need through the wholesale enquiry form and the lab will come back to you directly.',
  },
  {
    q: 'Are these products for human use?',
    a: 'No. Everything supplied by Jupyter Labs is for laboratory research and in-vitro study only. It is not for human or veterinary use, and not for diagnosis or treatment of any condition.',
  },
] as const

/* ───────────────────────── glyphs ─────────────────────────
   Decorative only — each sits beside a heading that already carries the
   meaning, so they are hidden from assistive tech. Same approach as the pillar
   icons on /about. */

function Glyph({ name }: { name: (typeof STANDARD)[number]['icon'] }) {
  const common = {
    width: 22,
    height: 22,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.6,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }
  switch (name) {
    case 'purity':
      // Chromatogram trace over a baseline — the HPLC read itself.
      return (
        <svg {...common}>
          <path d="M3 18h18" />
          <path d="M3 15c2 0 2.2-7 3.6-7S8 15 9.6 15s1.6-4 2.8-4 1.4 4 2.6 4 1.3-9 2.6-9S20 15 21 15" />
        </svg>
      )
    case 'document':
      return (
        <svg {...common}>
          <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
          <path d="M14 3v5h5" />
          <path d="M9 13.5l1.8 1.8L15 11" />
        </svg>
      )
    case 'cold':
      return (
        <svg {...common}>
          <path d="M12 2v20M12 6.5 8.5 4M12 6.5 15.5 4M12 17.5 8.5 20M12 17.5l3.5 2.5" />
          <path d="m3.4 7 17.2 10M3.4 17 20.6 7" />
        </svg>
      )
    case 'shield':
      return (
        <svg {...common}>
          <path d="M12 3l7.5 3v5.6c0 4.4-3.1 7.9-7.5 9.4-4.4-1.5-7.5-5-7.5-9.4V6z" />
          <path d="M9.4 12.2l1.8 1.8 3.6-3.8" />
        </svg>
      )
  }
}

/* ───────────────────────── FAQ accordion ───────────────────────── */

function FaqItem({
  q,
  a,
  open,
  onToggle,
}: {
  q: string
  a: string
  open: boolean
  onToggle: () => void
}) {
  const id = useId()
  const reduced = useReducedMotion()

  return (
    <div className="border-b border-line last:border-b-0">
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          id={`${id}-trigger`}
          className="group flex w-full items-start justify-between gap-6 py-6 text-left"
        >
          <span
            className={`font-display text-base font-medium leading-[1.35] tracking-[-0.01em] transition-colors duration-400 lg:text-lg ${
              open ? 'text-accent-dark' : 'text-ink group-hover:text-accent-dark'
            }`}
          >
            {q}
          </span>

          {/* Plus that rotates into a minus. One stroke stays put, the other
              turns — cheaper than swapping icons and it never jumps. */}
          <span
            aria-hidden="true"
            className={`relative mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-colors duration-400 ${
              open
                ? 'border-accent-dark bg-accent-dark text-bg'
                : 'border-line text-accent-dark group-hover:border-accent-dark'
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
            <p className="max-w-2xl pb-7 pr-10 text-sm leading-[1.6] text-muted text-pretty">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/* ───────────────────────── page ───────────────────────── */

/**
 * /research — the research-area discovery grid on its own route.
 *
 * It used to be a band on the homepage, between About and the catalogue teaser.
 * It now has its own page, reached from Learn → Research Areas in the header, so
 * entering the catalogue by scientific focus is a destination rather than
 * something a visitor has to scroll past.
 *
 * Being a destination is also why the page is more than the grid: a visitor who
 * arrives here is choosing where to start, so the page answers the questions
 * that decision depends on — what ships with every standard, how a batch gets
 * released, and what the material may be used for — before handing them to the
 * catalogue. The grid itself is unchanged; ResearchAreas still owns the card
 * layout and reads its five areas from lib/content.ts, the same list the Shop
 * mega-menu renders.
 */
export default function Research() {
  const [openFaq, setOpenFaq] = useState<number | null>(0)

  useSeo({
    title: 'Research Areas | Jupyter Labs',
    description:
      'Explore Jupyter Labs research materials by scientific focus — metabolic, cellular, peptide, recovery and formulation research reference standards, each HPLC-verified and documented to the lot.',
    path: '/research',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        '@id': `${SITE_URL}/research#webpage`,
        url: `${SITE_URL}/research`,
        name: 'Research Areas | Jupyter Labs',
        description: 'Jupyter Labs research materials grouped by scientific focus and research area.',
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: RESEARCH_AREAS.map((a, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: a.name,
            description: a.desc,
            url: `${SITE_URL}${a.href}`,
          })),
        },
      },
      // Mirrors the accordion below — the answers are rendered on the page, so
      // this describes visible content rather than adding anything hidden.
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        '@id': `${SITE_URL}/research#faq`,
        mainEntity: FAQ.map(({ q, a }) => ({
          '@type': 'Question',
          name: q,
          acceptedAnswer: { '@type': 'Answer', text: a },
        })),
      },
    ],
  })

  // This route is code-split, so it mounts after the first paint and its cards'
  // ScrollTriggers can bind before the layout has settled. Re-measure at each
  // point the height can still shift — once mounted, once the webfont swaps in
  // (the split heading reflows), and once the card art has decoded.
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh()

    const raf = requestAnimationFrame(refresh)
    const timers = [setTimeout(refresh, 400), setTimeout(refresh, 1200)]

    document.fonts?.ready.then(refresh).catch(() => {})

    if (document.readyState === 'complete') refresh()
    else window.addEventListener('load', refresh)

    return () => {
      cancelAnimationFrame(raf)
      timers.forEach(clearTimeout)
      window.removeEventListener('load', refresh)
    }
  }, [])

  return (
    <>
      <Navbar />
      <main id="main-content" className="relative z-10 bg-bg pt-32 lg:pt-36">
        {/* The grid is the reason the page exists, so nothing is stacked above
            it — heading, then cards. Everything below is what a visitor who has
            just picked an area needs next. */}
        <ResearchAreas variant="page" />

        {/* ───── THE STANDARD ─────
            First band after the cards, and the page's one break from white: the
            point where the page stops being a menu and starts being an argument
            for the material. The four figures lead, because "is this good
            enough" is the question the cards leave open. */}
        <section className="section-pad bg-section">
          <div className="container-x">
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <Heading
                  eyebrow="The standard"
                  title={'The same floor,\nwhichever area\nyou start in.'}
                  intro="A research area changes the pathway you are working on. It does not change what the material has to clear before it leaves the lab."
                />

                {/* Hairline-divided figures rather than four boxes — this is one
                    set of numbers about one standard, and boxing each would read
                    as four unrelated claims. */}
                <Reveal delay={0.15}>
                  <dl className="mt-11 grid grid-cols-2 overflow-hidden rounded-[var(--radius-xl2)] border border-line bg-card">
                    {STATS.map((s, i) => (
                      <div
                        key={s.k}
                        className={`px-6 py-7 ${i % 2 === 0 ? 'border-r border-line' : ''} ${
                          i < 2 ? 'border-b border-line' : ''
                        }`}
                      >
                        <dt className="sr-only">{s.k}</dt>
                        <dd>
                          <span className="block font-display text-2xl font-medium leading-none tracking-[-0.02em] text-accent-dark lg:text-[1.75rem]">
                            {s.v}
                          </span>
                          <span className="mt-2.5 block text-xs leading-[1.4] text-muted">{s.k}</span>
                        </dd>
                      </div>
                    ))}
                  </dl>
                </Reveal>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7 lg:gap-5">
                {STANDARD.map((s, i) => (
                  <Reveal key={s.t} delay={i * 0.08}>
                    <div className="group h-full rounded-[var(--radius-xl2)] border border-line bg-card p-7 transition-[transform,box-shadow,border-color] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1.5 hover:border-accent-dark/30 hover:shadow-[0_30px_60px_-30px_rgba(15,118,110,0.3)]">
                      <span className="inline-grid h-11 w-11 place-items-center rounded-full bg-bg-deep text-accent-dark transition-colors duration-500 group-hover:bg-accent-dark group-hover:text-bg">
                        <Glyph name={s.icon} />
                      </span>
                      <h3 className="mt-5 font-display text-lg font-medium leading-[1.25] tracking-[-0.015em] text-ink">
                        {s.t}
                      </h3>
                      <p className="mt-2.5 text-sm leading-[1.6] text-muted text-pretty">{s.d}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ───── RELEASE PATH ─────
            Four steps on a single rule. Deliberately flat: Science on the
            homepage already tells the long version of this story with a pinned
            scroll, so here it is a reference strip, not a second set-piece. */}
        <section className="section-pad bg-bg">
          <div className="container-x">
            <div className="flex items-center gap-4">
              <span className="h-px w-12 bg-ink/30" />
              <p className="text-[0.7rem] uppercase tracking-[0.3em] text-muted">Before it ships</p>
            </div>

            <SplitReveal
              as="h2"
              mode="lines"
              stagger={0.12}
              className="type-section mt-7 max-w-2xl font-display font-medium leading-[1.08] tracking-[-0.015em] text-ink"
            >
              {'How a batch earns\nits lot number.'}
            </SplitReveal>

            <div className="mt-12 grid gap-px overflow-hidden rounded-[var(--radius-xl2)] border border-line bg-line sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
              {PROCESS.map((p, i) => (
                <Reveal key={p.n} delay={i * 0.08} className="h-full">
                  <div className="group h-full bg-bg p-7 transition-colors duration-700 hover:bg-section lg:p-8">
                    <div className="flex items-center gap-3">
                      <span className="font-display text-sm font-medium tracking-[0.08em] text-accent-dark">
                        {p.n}
                      </span>
                      <span className="h-px flex-1 origin-left bg-line transition-colors duration-700 group-hover:bg-accent-dark/40" />
                    </div>
                    <h3 className="mt-6 font-display text-lg font-medium leading-[1.25] tracking-[-0.015em] text-ink">
                      {p.t}
                    </h3>
                    <p className="mt-2.5 text-sm leading-[1.6] text-muted text-pretty">{p.d}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ───── FAQ ───── */}
        <section className="section-pad bg-section">
          <div className="container-x">
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-4">
                <Heading
                  eyebrow="Common questions"
                  title={'Before you\npick an area.'}
                  intro="The questions the lab gets most often, answered in full."
                />
              </div>

              <div className="lg:col-span-8">
                <Reveal>
                  <div className="rounded-[var(--radius-xl2)] border border-line bg-card px-7 lg:px-9">
                    {FAQ.map((f, i) => (
                      <FaqItem
                        key={f.q}
                        q={f.q}
                        a={f.a}
                        open={openFaq === i}
                        // Single-open accordion: clicking the open item closes
                        // it, so the whole set can be collapsed.
                        onToggle={() => setOpenFaq(openFaq === i ? null : i)}
                      />
                    ))}
                  </div>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* ───── CLOSING CTA ─────
            The page's only dark surface, so it reads as the end of the page
            rather than one more band. */}
        <section className="section-pad bg-bg">
          <div className="container-x">
            <Reveal>
              <div className="grain relative overflow-hidden rounded-[var(--radius-xl2)] bg-ink px-8 py-14 text-center lg:px-16 lg:py-20">
                {/* Teal bloom, offset rather than centred so the panel does not
                    read as a flat rectangle. */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent-dark/35 blur-3xl"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-32 -left-16 h-72 w-72 rounded-full bg-accent/15 blur-3xl"
                />

                <div className="relative">
                  <p className="eyebrow !text-gold">Still deciding</p>
                  <h2 className="mx-auto mt-5 max-w-2xl font-display text-[clamp(1.6rem,0.9rem+2.6vw,3rem)] font-medium leading-[1.1] tracking-[-0.02em] text-bg text-balance">
                    Not sure which area fits your protocol?
                  </h2>
                  <p className="mx-auto mt-5 max-w-xl text-sm leading-[1.6] text-bg/70 text-pretty lg:text-base">
                    Tell us the assay model and we will point you at the reference standard the
                    literature actually supports — or at nothing at all, if we do not carry it.
                  </p>

                  <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
                    <CtaLink to="/contact" variant="solid-light" arrow>
                      Talk to the lab
                    </CtaLink>
                    <CtaLink to="/products" variant="outline-light">
                      See every compound
                    </CtaLink>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
