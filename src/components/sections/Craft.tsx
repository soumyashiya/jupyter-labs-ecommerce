import { useCallback, useEffect, useRef, useState } from 'react'
import SplitReveal from '../ui/SplitReveal'
import Reveal from '../ui/Reveal'
import Img from '../ui/Img'

const PILLARS = [
  { t: 'Carefully Sourced Ingredients', d: 'We partner with qualified suppliers and trusted laboratories to source research compounds with documented origins and consistent quality standards.' },
  { t: 'Independently Tested', d: 'Each research compound is evaluated for key quality attributes, including identity, purity, and potency, with analytical testing performed throughout the quality-control process.' },
  { t: 'Precision-Focused Production', d: 'Controlled production runs allow us to maintain close oversight of every peptide pen, helping ensure consistent quality and reliable handling from manufacturing through shipment.' },
]

/**
 * Row height. Every card shares it, so the track reads as one band. Phones get
 * a *taller* card than small tablets, not a shorter one: the stage copy has to
 * fit a much narrower column there, so it needs the vertical room.
 */
const H = 'h-[22rem] lg:h-[24rem]'

/**
 * Cards are sized in rem so the rhythm holds, then capped to the viewport so a
 * 320px phone never gets a card it cannot see the end of. `shrink-0` keeps flex
 * from squeezing them; max-width still wins over width, so the cap applies.
 */
const CAP = 'shrink-0 max-w-[calc(100vw-5rem)] sm:max-w-none'

/**
 * "How We Make It" — heading and arrows on one line, then a horizontal track of
 * oversized cards that runs off the right edge of the container so the next one
 * always peeks into view.
 *
 * Scrolling is the browser's own: the track is a snap container, so the arrows
 * only need to nudge it by a page and drag/swipe/keyboard all work for free.
 * The arrows disable at each end from a scroll listener rather than from an
 * index we would have to keep in sync with the real scroll position.
 */
export default function Craft() {
  const track = useRef<HTMLDivElement>(null)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  const sync = useCallback(() => {
    const el = track.current
    if (!el) return
    setAtStart(el.scrollLeft <= 4)
    setAtEnd(el.scrollLeft + el.clientWidth >= el.scrollWidth - 4)
  }, [])

  useEffect(() => {
    sync()
    window.addEventListener('resize', sync)
    return () => window.removeEventListener('resize', sync)
  }, [sync])

  const page = (dir: 1 | -1) => {
    const el = track.current
    if (!el) return
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' })
  }

  return (
    <section id="craft" className="section-pad relative overflow-hidden bg-bg">
      <div className="container-x">
        {/* ── Heading left, arrows right ── */}
        <div className="flex items-center justify-between gap-8">
          <div>
            <Reveal>
              <p className="eyebrow mb-4 inline-flex items-center gap-2">
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                How We Make It
              </p>
            </Reveal>
            <SplitReveal
              as="h2"
              mode="lines"
              stagger={0.12}
              className="type-section max-w-2xl font-display font-medium leading-[1.08] tracking-[-0.015em] text-ink"
            >
              {'Crafted with\nuncompromising precision.'}
            </SplitReveal>
          </div>

          <Reveal delay={0.1} className="hidden shrink-0 sm:block">
            <div className="flex items-center gap-3">
              {([-1, 1] as const).map((dir) => (
                <button
                  key={dir}
                  type="button"
                  onClick={() => page(dir)}
                  disabled={dir === -1 ? atStart : atEnd}
                  aria-label={dir === -1 ? 'Previous stages' : 'Next stages'}
                  className="grid h-12 w-12 place-items-center rounded-full border border-line text-ink transition-[background-color,border-color,color,opacity] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-accent-dark hover:bg-accent-dark hover:text-bg disabled:pointer-events-none disabled:opacity-35"
                >
                  <svg width="17" height="14" viewBox="0 0 17 14" fill="none" aria-hidden="true" className={dir === -1 ? 'rotate-180' : ''}>
                    <path d="M1 7h14M10 1l6 6-6 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              ))}
            </div>
          </Reveal>
        </div>
      </div>

      {/* ── Track. Padded to the container gutter on the left, running past it on
             the right so the following card is always half-visible. ── */}
      <div
        ref={track}
        onScroll={sync}
        /* rail-x supplies both the container gutter and the matching
           scroll-padding — without the latter a snap-start card aligns to the
           scrollport edge and the left gutter is scrolled away. */
        className="rail-x mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 [scrollbar-width:none] sm:gap-5 lg:mt-14 [&::-webkit-scrollbar]:hidden"
      >
        {/* Process photograph, carrying the per-batch stat. */}
        <article className={`relative ${H} ${CAP} w-[22rem] snap-start overflow-hidden rounded-[var(--radius-xl2)] sm:w-[28rem] lg:w-[34rem]`}>
          <Img
            src="/images/jupyter-labs/jupyter-labs-peptide-manufacturing-process.webp"
            alt="Jupyter Labs craftsmanship and laboratory process"
            sizes="(min-width: 1024px) 34rem, (min-width: 640px) 28rem, calc(100vw - 5rem)"
            className="h-full w-full"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-accent-dark/55 via-transparent to-transparent" />

          <div className="absolute left-4 top-4 grid h-[4.5rem] w-[4.5rem] place-items-center rounded-full bg-gradient-to-br from-accent-dark to-accent text-bg shadow-[0_14px_30px_-12px_rgba(15,118,110,0.65)] ring-1 ring-bg/20 sm:left-6 sm:top-6 sm:h-[5.5rem] sm:w-[5.5rem]">
            <div className="text-center leading-none">
              <span className="block font-display text-xl font-light sm:text-2xl">12</span>
              <span className="mt-1 block text-[0.55rem] uppercase tracking-[0.14em] opacity-85 sm:text-[0.6rem]">checks</span>
            </div>
          </div>

          <p className="absolute inset-x-5 bottom-5 max-w-sm text-[0.8rem] leading-[1.5] text-bg/90 sm:inset-x-6 sm:bottom-6 sm:text-sm">
            Quality checks per batch. From the active compound to the final seal on every peptide pen.
          </p>
        </article>

        {/* Stage 01 */}
        <Pill index={0} {...PILLARS[0]} />

        {/* Quality control */}
        <article className={`relative ${H} ${CAP} w-[16rem] snap-start overflow-hidden rounded-[var(--radius-xl2)] sm:w-[22rem] lg:w-[26rem]`}>
          <Img
            src="/images/jupyter-labs/precision-dosed-peptide-vials.webp"
            alt="Pipetting a research compound into a sample tray during quality control"
            sizes="(min-width: 1024px) 26rem, (min-width: 640px) 22rem, 16rem"
            className="h-full w-full"
          />
        </article>

        {/* Stage 02 */}
        <Pill index={1} {...PILLARS[1]} />

        {/* Closing art */}
        <article className={`relative ${H} ${CAP} w-[14rem] snap-start overflow-hidden rounded-[var(--radius-xl2)] sm:w-[18rem] lg:w-[21rem]`}>
          <Img
            src="/images/jupyter-labs/inside-jupyter-labs-research-facility-3.webp"
            alt="Molecular model of a peptide chain inside the Jupyter Labs research facility"
            sizes="(min-width: 1024px) 21rem, (min-width: 640px) 18rem, 14rem"
            className="h-full w-full"
          />
        </article>

        {/* Stage 03 */}
        <Pill index={2} {...PILLARS[2]} />
      </div>
    </section>
  )
}

/**
 * A stage, as the reference's stadium-shaped text card. The curve eats the
 * corners, so the copy keeps a wide inset and stays centred inside the shape.
 *
 * Below sm the stadium is dropped for a large radius instead: a phone-width
 * card is too narrow for a half-height curve to leave a usable column, and the
 * copy would either spill past the shape or shrink to unreadable.
 */
function Pill({ index, t, d }: { index: number; t: string; d: string }) {
  return (
    <article
      className={`group flex ${H} ${CAP} w-[22rem] snap-start flex-col items-center justify-center rounded-[2.5rem] bg-bg-deep px-7 text-center transition-colors duration-500 hover:bg-sand/45 sm:w-[27rem] sm:rounded-full sm:px-16 lg:w-[32rem] lg:px-24`}
    >
      <span className="eyebrow mb-3 sm:mb-4">0{index + 1}</span>
      <h3 className="font-display text-lg font-medium leading-[1.2] text-ink text-balance sm:text-2xl">{t}</h3>
      <p className="mt-3 max-w-xs text-sm leading-[1.55] text-muted text-pretty sm:mt-4 sm:text-base">{d}</p>
    </article>
  )
}
