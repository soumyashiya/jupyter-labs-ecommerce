import SplitReveal from '../ui/SplitReveal'
import Reveal from '../ui/Reveal'
import CtaLink from '../ui/CtaLink'
import { responsive } from '../../lib/responsiveImage'
import { useInView } from '../../lib/useInView'
import { PRODUCTS } from '../../lib/content'

const IMG = '/images/alluvi/alluvi-proven-results.webp'

/**
 * The measured figures, read off the catalogue rather than kept here.
 *
 * Every product's `stat` is the HPLC purity printed on its certificate of
 * analysis, so this list cannot drift from the product pages: change a
 * certificate, change the bar. A product whose stat stops carrying a
 * percentage drops out rather than rendering a broken row.
 *
 * COMPLIANCE: these are analytical measurements of the material. The reference
 * design fills this slot with surveyed customer outcomes ("93% improvement in
 * focus"); nothing of that kind can appear here — there is no such survey, and
 * this catalogue is supplied for laboratory research only, so a human-outcome
 * claim would be both invented and out of bounds.
 */
const FIGURES = PRODUCTS.map((p) => ({
  name: p.name,
  slug: p.slug,
  pct: Number(p.stat.match(/([\d.]+)\s*%/)?.[1]),
}))
  .filter((f) => Number.isFinite(f.pct))
  .sort((a, b) => b.pct - a.pct)
  .slice(0, 4)

/**
 * "Proven by analysis" — the measured-results band.
 *
 * The reference design's `study_results`: a column of figures on the left, each
 * with a gradient bar that fills as the section arrives, and a photograph
 * running off the right edge of the viewport at full height.
 *
 * The bars fill on entry rather than on load. A bar that is already full when
 * you reach it is a shape; one that fills as you arrive is a measurement, and
 * that is the whole point of the section. They are driven by the same
 * IntersectionObserver as every other reveal on the page, so a visitor who
 * jumps past still gets the filled state rather than four empty tracks.
 */
export default function Proof() {
  const { ref, inView } = useInView<HTMLDivElement>()

  return (
    <section id="proof" className="sec-deep bg-bg">
      {/* Measured off the reference at 1440: a contained row, copy 547px on
          the page gutter, a 781×926 portrait photograph beside it stopping a
          gutter short of the right edge, and ~100px of air top and bottom. The
          photograph sets the height and the copy centres against it. Running
          it off the viewport edge instead — the first build here — makes the
          band a banner rather than a page. */}
      <div className="container-x grid items-center gap-7 py-12 sm:gap-10 sm:py-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.43fr)] lg:gap-14 lg:py-16">
          <div ref={ref}>
            <Reveal>
              <p className="eyebrow">Backed by analysis</p>
            </Reveal>

            <SplitReveal as="h2" delay={0.08} className="type-section mt-1.5 font-display uppercase text-ink">
              Proven by the certificate, not the claim.
            </SplitReveal>

            <Reveal delay={0.16} className="max-sm:hidden">
              <p className="mt-3 max-w-md text-[16px] leading-[1.45] text-muted text-pretty">
                Every compound Jupyter Labs ships is characterised by HPLC and released against a
                batch-specific certificate. These are the figures on them.
              </p>
            </Reveal>

            <ul className="mt-6 flex flex-col gap-4 sm:mt-10 sm:gap-6">
              {FIGURES.map((f, i) => (
                <Reveal key={f.slug} delay={0.22 + i * 0.06}>
                  <li>
                    <p className="flex flex-wrap items-baseline gap-x-2">
                      <span className="font-display text-[26px] leading-none text-accent sm:text-[30px]">
                        {f.pct}%
                      </span>
                      <span className="text-[15px] leading-[1.3] text-ink">
                        HPLC purity — {f.name}
                      </span>
                    </p>

                    {/* The track is the full scale: a bar that started at 99
                        would exaggerate a third of a percent into half the
                        width, which is the oldest way to lie with a chart. */}
                    <div className="mt-2 h-[5px] w-full bg-line-strong sm:mt-3 sm:h-[6px]">
                      <div
                        className="grad-rule h-full transition-[width] duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                        style={{ width: inView ? `${f.pct}%` : '0%', transitionDelay: `${i * 120}ms` }}
                      />
                    </div>
                  </li>
                </Reveal>
              ))}
            </ul>

            <Reveal delay={0.5} className="max-sm:hidden">
              <p className="mt-8 max-w-md text-[14px] leading-[1.5] text-muted">
                Purity as stated on each compound's certificate of analysis, independently verified
                by Janoshik. Every certificate is published with the product and traceable to the
                lot.
              </p>
            </Reveal>

            {/* Desktop: beside the figures. Phones/tablets: under the photo. */}
            <Reveal delay={0.56} className="max-lg:hidden">
              <div className="mt-6 sm:mt-8">
                <CtaLink to="/products" variant="glass" arrow>
                  Shop the catalogue
                </CtaLink>
              </div>
            </Reveal>
          </div>

          {/* The reference's 781×926 portrait ratio, capped narrower than its
              781px so the photograph sits beside the figures rather than
              dominating them. Held to the right-hand gutter, so the cap takes
              width out of the middle of the row and the band keeps its edges.
              A narrower render also drops the srcset a step. */}
          <div className="relative aspect-[16/9] sm:aspect-[4/3] lg:ml-auto lg:aspect-[781/926] lg:w-full lg:max-w-[34rem]">
            <img
              src={IMG}
              {...responsive(IMG, '(min-width: 1024px) 38vw, 100vw')}
              alt="A researcher holding an ALLUVI Glow GHK-Cu pre-filled peptide pen"
              loading="lazy"
              decoding="async"
              /* Phone crop is 16:9 of a square shot: framed high so her face
                 and the pen stay in, rather than the centre (shirt and arm). */
              className="absolute inset-0 h-full w-full object-cover object-[50%_14%] sm:object-center"
            />
        </div>

        <Reveal className="lg:hidden">
          <CtaLink to="/products" variant="glass" arrow className="w-full sm:w-auto">
            Shop the catalogue
          </CtaLink>
        </Reveal>
      </div>
    </section>
  )
}
