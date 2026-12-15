import { useState } from 'react'
import Heading from '../ui/Heading'
import Reveal from '../ui/Reveal'
import Chip from '../ui/Chip'
import Img from '../ui/Img'

const STEPS = [
  {
    k: 'Discover',
    t: 'It starts with the evidence',
    d: 'Every formulation starts with the science. Our team reviews extensive research and published literature to identify compounds supported by credible, reproducible findings.',
    img: '/images/alluvi/alluvi-glow-ghk-cu-discover.webp',
  },
  {
    k: 'Formulate',
    t: 'Dosed to the research',
    d: 'We turn scientific evidence into clearly defined formulations and specified doses. No proprietary blends, no unnecessary fillers and no guesswork.',
    img: '/images/alluvi/alluvi-retatrutide-formulate.webp',
  },
  {
    k: 'Validate',
    t: 'Tested, then tested again',
    d: 'Independent laboratories evaluate every batch for identity, potency, and purity. Only batches that meet our defined quality standards are cleared for release.',
    img: '/images/alluvi/alluvi-retatrutide-validate.webp',
  },
] as const

/**
 * "Science behind every formula" — the three stages, switched by tab.
 *
 * This replaces a pinned, scroll-scrubbed sequence that held the viewport for
 * three screen-heights and advanced the stage as you scrolled. Two reasons it
 * had to go: the reference design pins nothing and scrubs nothing, and a
 * scroll-jack of that length is the most hostile thing a page can do to a
 * reader who is trying to get past it.
 *
 * Tabs give the same content the same emphasis while leaving scroll alone, and
 * they make the three stages directly reachable instead of only in sequence.
 * Each stage still carries its number, so the order remains legible.
 *
 * Only the active panel is mounted. The tab row is wired as a real tablist, so
 * arrow keys and the panel relationship work for keyboard and screen-reader
 * users rather than this being three buttons that happen to swap a div.
 */
export default function Science() {
  const [active, setActive] = useState(0)
  const step = STEPS[active]

  return (
    <section id="science" className="sec-deep section-pad relative bg-bg">
      <div className="container-x">
        <Heading
          eyebrow="The Jupyter Labs Process"
          title={'Three stages. No shortcuts.'}
          action={
            <div role="tablist" aria-label="Formulation stages" className="flex flex-wrap gap-2">
              {STEPS.map((s, i) => (
                <Chip
                  key={s.k}
                  tab
                  id={`science-tab-${i}`}
                  controls="science-panel"
                  active={active === i}
                  onClick={() => setActive(i)}
                >
                  {s.k}
                </Chip>
              ))}
            </div>
          }
        />

      </div>

      {/* The paired image runs off the right edge of the viewport instead of
          stopping at the container — the reference's treatment for every
          two-column band. `rail-x` supplies a left padding that reproduces
          container-x's left edge exactly, including its centring margin past
          the 1420px cap, so the copy below still lines up with the heading
          above it while the photograph escapes. */}
      <div className="rail-x">
        <div
          id="science-panel"
          role="tabpanel"
          aria-labelledby={`science-tab-${active}`}
          className="mt-5 grid items-stretch gap-5 sm:mt-10 sm:gap-6 lg:grid-cols-2 lg:gap-12"
        >
          {/* `key` on both halves so switching tabs replays the reveal rather
              than silently swapping the text and photograph in place. */}
          <div key={`copy-${active}`} className="flex flex-col justify-center py-2 max-sm:pr-5 min-[480px]:max-sm:pr-6 lg:pr-4">
            <Reveal>
              <span className="font-display text-[16px] text-muted">
                0{active + 1} <span className="text-faint">/ 0{STEPS.length}</span>
              </span>
            </Reveal>

            <Reveal delay={0.06}>
              <h3 className="mt-2 font-display text-[22px] uppercase leading-[1.15] text-ink sm:mt-4 sm:text-[26px] lg:text-[33px]">
                {step.t}
              </h3>
            </Reveal>

            <Reveal delay={0.12}>
              <p className="mt-3 max-w-md text-[15px] leading-[1.4] text-muted text-pretty sm:mt-4 sm:text-[16px]">{step.d}</p>
            </Reveal>

            <Reveal delay={0.18}>
              {/* Stage progress. Filled segments use the gradient, which is how
                  the reference renders every proportional bar on the page. */}
              <div className="mt-6 grid grid-cols-3 gap-3 sm:mt-10">
                {STEPS.map((s, i) => (
                  <div key={s.k}>
                    <div className="h-[3px] w-full bg-line-strong">
                      <div
                        className={`grad-rule h-full transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                          active >= i ? 'w-full' : 'w-0'
                        }`}
                      />
                    </div>
                    <span
                      className={`mt-2 block text-[14px] uppercase transition-colors duration-300 ${
                        active === i ? 'text-ink' : 'text-faint'
                      }`}
                    >
                      {s.k}
                    </span>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          <Img
            key={`img-${active}`}
            src={step.img}
            alt={step.t}
            aspectRatio="16/9"
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="w-full"
          />
        </div>
      </div>
    </section>
  )
}
