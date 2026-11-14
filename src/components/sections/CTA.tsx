import SplitReveal from '../ui/SplitReveal'
import Reveal from '../ui/Reveal'
import CtaLink from '../ui/CtaLink'
import { responsive } from '../../lib/responsiveImage'

const CTA_IMG = '/images/alluvi/alluvi-research-grade-peptides-cta.webp'

/**
 * The closing call to action.
 *
 * A full-bleed photograph with the copy over it and a single accent button —
 * the reference design's closing band, and the one place on the page where the
 * pink CTA appears rather than the usual ink one. Saving it for the last ask is
 * what makes it register.
 *
 * This slot used to hold looping DNA footage, mounted on an observer so it was
 * only fetched once the section came near. A still needs none of that: it is a
 * quarter the weight of the clip it replaces, it decodes with the rest of the
 * page, and it carries the product rather than an abstract.
 */
export default function CTA() {
  return (
    <section id="cta" className="relative isolate overflow-hidden bg-ink text-white">
      <img
        src={CTA_IMG}
        {...responsive(CTA_IMG, '100vw')}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />

      {/* Scrim weighted to the left, where the copy sits: a flat wash dark
          enough for white type would have taken the photograph down with it. */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/85 via-ink/60 to-ink/25"
      />

      {/* Ranged left, not centred. The reference sets its closing band's copy
          against the left gutter on the same grid as every section heading
          above it, so the page ends on the line it has been reading down. */}
      <div className="container-x flex min-h-[55vh] items-center py-20 lg:min-h-[62vh] lg:py-28">
        <div className="max-w-2xl">
          <Reveal>
            <p className="eyebrow !text-white/80">Order From Jupyter Labs</p>
          </Reveal>

          <SplitReveal as="h2" delay={0.08} className="type-section-xl mt-1.5 font-display uppercase text-white">
            Your next batch, fully documented.
          </SplitReveal>

          <Reveal delay={0.18}>
            <p className="mt-3 max-w-xl text-[16px] leading-[1.4] text-white/80 text-pretty">
              HPLC-verified at 99%+. Independently tested. Traceable to the lot. Shipped sealed and
              cold, with the certificate in the box.
            </p>
          </Reveal>

          <Reveal delay={0.26}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <CtaLink to="/products" variant="accent" arrow>
                Shop the catalogue
              </CtaLink>
              <CtaLink to="/contact" variant="outline-light">
                Contact Us
              </CtaLink>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
