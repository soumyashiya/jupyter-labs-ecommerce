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
    <section id="about-band" className="sec-deep section-pad relative overflow-hidden pb-20 sm:pb-28 lg:pb-32">
      {/* Peptide-chain backdrop (AI-generated, pink → violet to match the
          brand gradient). Decorative; the gradient underneath shows while it
          loads. A soft scrim on the copy side keeps the white text crisp. */}
      <img
        src="/images/about-peptide-bg.webp"
        srcSet="/images/about-peptide-bg-sm.webp 900w, /images/about-peptide-bg.webp 1920w"
        sizes="(min-width: 1024px) 100vw, 320vw"
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[70%_50%] lg:object-center"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(70,12,90,0.22)_0%,transparent_60%)] max-lg:bg-[linear-gradient(180deg,rgba(60,10,90,0.18),rgba(60,10,90,0.08))]"
      />

      {/* Wave into the lavender verify section below. */}
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 -bottom-px h-12 w-full sm:h-20 lg:h-24"
      >
        <path className="max-sm:hidden" d="M0 70C220 20 420 110 720 80C1000 52 1220 10 1440 48V120H0Z" fill="rgb(255 255 255 / 0.08)" />
        <path d="M0 92C260 52 480 120 760 98C1020 78 1240 44 1440 70V120H0Z" fill="#f1eaff" />
      </svg>

      <div className="container-x relative grid items-center gap-7 sm:gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="max-w-xl">
          <Reveal>
            <p className="eyebrow flex items-center gap-3 !font-medium !tracking-[0.18em] !text-white/85">
              About Jupyter Labs
              <span aria-hidden="true" className="h-px w-16 bg-[linear-gradient(90deg,rgba(255,255,255,0.8),transparent)]" />
            </p>
          </Reveal>

          <SplitReveal as="h2" delay={0.08} className="type-section mt-3 font-display font-medium uppercase text-white">
            We document, not just market.
          </SplitReveal>

          <Reveal delay={0.16}>
            <p className="mt-4 text-[15px] leading-[1.4] text-muted text-pretty sm:mt-6 sm:text-[16px]">
              Jupyter Labs exists to make peptide sourcing transparent: clear information,
              documented quality, and a batch-specific certificate with every order.
            </p>
          </Reveal>

          <Reveal delay={0.22} className="max-sm:hidden">
            <blockquote className="mt-10 border-l-2 border-white/70 pl-5">
              <p className="font-display text-[17px] uppercase leading-[1.35] text-ink">
                “The COA is provided with every peptide pen. Clear batch data, transparent testing and
                no guesswork.”
              </p>
              <footer className="mt-3 text-[14px] text-muted">A Jupyter Labs researcher</footer>
            </blockquote>
          </Reveal>

          {/* Desktop: under the copy. Phones/tablets: under the photo. */}
          <Reveal delay={0.3} className="max-lg:hidden">
            <div className="mt-6 sm:mt-10">
              <CtaLink to="/about" variant="glass" arrow>
                Our Story
              </CtaLink>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.12} className="overflow-hidden !rounded-[20px] ring-1 ring-white/40 shadow-[0_0_0_6px_rgba(255,255,255,0.10),0_30px_70px_-25px_rgba(60,10,110,0.55)]">
          <Img
            src="/images/alluvi/alluvi-bpc-157-tb-500-story.webp"
            alt="An ALLUVI BPC-157 & TB-500 carton and pre-filled pen on a café table"
            aspectRatio="10/11"
            sizes="(min-width: 1024px) 46vw, 92vw"
            className="w-full max-sm:aspect-[4/3]! lg:aspect-[5/4]! max-sm:[&>img]:object-[50%_30%] lg:[&>img]:object-[50%_35%]"
          />
        </Reveal>

        <Reveal className="lg:hidden">
          <CtaLink to="/about" variant="glass" arrow className="w-full sm:w-auto">
            Our Story
          </CtaLink>
        </Reveal>
      </div>
    </section>
  )
}
