import SplitReveal from '../ui/SplitReveal'
import Reveal from '../ui/Reveal'
import CtaLink from '../ui/CtaLink'
import { responsive } from '../../lib/responsiveImage'

const FEATURE_IMG = '/images/alluvi/alluvi-retatrutide-40mg-featured.webp'

/**
 * The gradient feature band.
 *
 * A full-bleed pink → purple panel with the copy on the left and the product
 * on the right — the reference design's single loudest mid-page moment, and
 * the one place colour is used at full strength above the footer.
 *
 * It is deliberately the only band of its kind on the page. The gradient earns
 * its volume by being rare: announcement bar, this, the closing CTA, the
 * footer. Spend it a fifth time and it stops reading as emphasis.
 *
 * From lg up the product photograph is the band's background. It is shot on
 * the same pink → purple gradient, so it is shown whole (never cropped) across
 * the right two-thirds and its left edge is masked to transparent — it dissolves into the band with
 * no seam, while the pen and carton stay clear of the copy. Below lg there is
 * no room beside the product, so it drops under the copy as a 2:1 image.
 */
export default function FeatureBand() {
  return (
    <section
      id="feature"
      className="grad-band relative isolate flex flex-col overflow-hidden text-white lg:aspect-[50/17]"
    >
      <img
        src={FEATURE_IMG}
        {...responsive(FEATURE_IMG, '(min-width: 1024px) 100vw, (min-width: 640px) 115vw, 145vw')}
        alt="An ALLUVI Retatrutide 40 mg carton and pre-filled pen"
        loading="lazy"
        decoding="async"
        /* Below lg: a taller crop (7:5, 16:9 on tablets) framed on the pen
           and carton — 7:5 keeps ~70% of the width, just enough to hold both
           pen tip and carton edge (they span ~27–95% of the frame) — so the product is large rather than a strip of empty
           gradient, and a top mask so the photo's own gradient dissolves into
           the band instead of meeting it at a hard seam. The negative margin
           tucks that fade under the copy's bottom padding. */
        className="order-2 -mt-10 aspect-[7/5] w-full object-cover object-[85%_50%] [mask-image:linear-gradient(to_bottom,transparent,black_30%)] sm:-mt-14 sm:aspect-[16/9] lg:absolute lg:bottom-0 lg:right-0 lg:-z-10 lg:order-none lg:mt-0 lg:aspect-[2/1] lg:h-auto lg:w-[68%] lg:object-center lg:[mask-composite:intersect] lg:[mask-image:linear-gradient(to_right,transparent,black_22%),linear-gradient(to_bottom,transparent,black_12%)]"
      />

      {/* lg: the band is 50:17 — exactly the height of a 2:1 image at 68% of
          the width — so the photograph shows uncropped, top to bottom. If the
          copy ever needs more height, the image stays whole and anchored to
          the bottom edge, and its masked top fades into the band. */}
      <div className="container-x relative z-[1] order-1 flex w-full items-center pb-6 pt-12 sm:pb-8 sm:pt-14 lg:order-none lg:flex-1 lg:py-12">
        <div className="max-w-xl lg:max-w-[min(34rem,36vw)]">
          <Reveal>
            <p className="eyebrow !text-white/80">Featured at Jupyter Labs</p>
          </Reveal>

          <SplitReveal as="h2" delay={0.08} className="type-section-xl mt-1.5 font-display uppercase text-white">
            Every batch, documented to the milligram.
          </SplitReveal>

          <Reveal delay={0.18}>
            <p className="mt-3 text-[16px] leading-[1.4] text-white/85 text-pretty">
              A pre-filled pen, its Janoshik certificate, the MSDS and reconstitution guidance — in
              one box. The lot number on the device matches the paperwork beside it.
            </p>
          </Reveal>

          <Reveal delay={0.26}>
            {/* Phones: both buttons on one row, same styles and arrows as
                desktop, sized down to fit (wraps only on the narrowest phones). */}
            <div className="mt-7 flex flex-wrap gap-2 min-[360px]:max-sm:flex-nowrap sm:mt-8 sm:items-center sm:gap-3">
              <CtaLink to="/products" variant="glass" arrow className="sm:w-auto max-sm:min-w-0 max-sm:flex-auto max-sm:!h-12 max-sm:!text-[clamp(10px,2.75vw,12px)] max-sm:!tracking-[0.01em] max-sm:whitespace-nowrap max-sm:[&>span:not(:last-child)]:!pl-3.5 max-sm:[&>span:not(:last-child)]:!pr-1.5 max-sm:!pr-11 max-sm:[&>span:last-child]:!right-1 max-sm:[&>span:last-child]:!w-10 max-sm:[&>span:last-child>span]:!h-9 max-sm:[&>span:last-child>span]:!w-9">
                Browse Catalogue
              </CtaLink>
              <CtaLink
                to="#verify"
                variant="outline-light"
                arrow
                className="font-semibold tracking-[0.01em] sm:w-auto max-sm:min-w-0 max-sm:flex-auto max-sm:!h-12 max-sm:!text-[clamp(10px,2.75vw,12px)] max-sm:!tracking-[0.01em] max-sm:whitespace-nowrap max-sm:[&>span:not(:last-child)]:!pl-3.5 max-sm:[&>span:not(:last-child)]:!pr-1.5 max-sm:!pr-10 max-sm:[&>span:last-child]:!w-10 [&>span:last-child]:!border-transparent [&>span:last-child]:transition-colors hover:[&>span:last-child]:text-ink"
              >
                Verify A Batch
              </CtaLink>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
