import SplitReveal from '../ui/SplitReveal'
import Reveal from '../ui/Reveal'
import CtaLink from '../ui/CtaLink'
import Img from '../ui/Img'

/**
 * "About Jupyter Labs" — copy left, photograph right.
 *
 * The reference design's `tw_image_with_text`: an overline, a two-line
 * uppercase heading, a short paragraph and one button, set against a single
 * image taking the other half of the grid. It is the quietest full-width
 * section on the page and sits deliberately between the loud ones.
 *
 * This replaces the four-cell photo mosaic that used to occupy this slot. The
 * mosaic had no counterpart in the reference, and it was doing the same job
 * twice — the facility photography it held now appears in the process section
 * and the feature banner, where each image has a caption explaining what is
 * being looked at.
 *
 * The pull-quote the mosaic carried is kept, below the paragraph, because it
 * is the only customer voice above the testimonials.
 */
export default function AboutBand() {
  return (
    <section id="about-band" className="section-pad relative bg-bg">
      <div className="container-x grid items-center gap-7 sm:gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="max-w-xl">
          <Reveal>
            <p className="eyebrow">About Jupyter Labs</p>
          </Reveal>

          <SplitReveal as="h2" delay={0.08} className="type-section mt-3 font-display uppercase text-ink">
            We document, not just market.
          </SplitReveal>

          <Reveal delay={0.16}>
            <p className="mt-4 text-[15px] leading-[1.4] text-muted text-pretty sm:mt-6 sm:text-[16px]">
              Jupyter Labs exists to make peptide sourcing transparent: clear information,
              documented quality, and a batch-specific certificate with every order.
            </p>
          </Reveal>

          <Reveal delay={0.22} className="max-sm:hidden">
            <blockquote className="mt-10 border-l-2 border-ink pl-5">
              <p className="font-display text-[17px] uppercase leading-[1.35] text-ink">
                “The COA is provided with every peptide pen. Clear batch data, transparent testing and
                no guesswork.”
              </p>
              <footer className="mt-3 text-[14px] text-muted">A Jupyter Labs researcher</footer>
            </blockquote>
          </Reveal>

          <Reveal delay={0.3}>
            <div className="mt-6 sm:mt-10">
              <CtaLink to="/about" arrow>
                Our Story
              </CtaLink>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.12}>
          <Img
            src="/images/alluvi/alluvi-bpc-157-tb-500-story.webp"
            alt="An ALLUVI BPC-157 & TB-500 carton and pre-filled pen on a café table"
            aspectRatio="10/11"
            sizes="(min-width: 1024px) 46vw, 92vw"
            className="w-full max-sm:aspect-[4/3]! max-sm:[&>img]:object-[50%_30%]"
          />
        </Reveal>
      </div>
    </section>
  )
}
