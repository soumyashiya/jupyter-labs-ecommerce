import Heading from '../ui/Heading'
import Reveal from '../ui/Reveal'
import Img from '../ui/Img'

/**
 * "Inside the lab" — a mosaic of facility photography with a pull-quote
 * occupying one cell of the grid.
 *
 * The quote sits on the gradient, which is the design's way of marking the one
 * cell that is not a photograph. It is the same band used by the announcement
 * bar and the footer, so the colour reads as the site's accent rather than as
 * decoration invented for this section.
 *
 * The scroll-linked parallax on each image has been removed. The reference
 * design moves images on entry and then leaves them still; parallax that
 * continues as you scroll belongs to a different visual language, and it was
 * forcing a 15% vertical overscan on every photograph to hide the travel.
 */
export default function Lifestyle() {
  return (
    <section id="lifestyle" className="section-pad relative overflow-hidden bg-bg">
      <div className="container-x">
        <Heading eyebrow="Inside The Lab" title={'Research-grade peptides for the serious bench.'} />

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-12">
          <Reveal className="sm:col-span-7">
            <Img
              src="/images/jupyter-labs/inside-jupyter-labs-research-facility-1.webp"
              alt="Peptide liquid in laboratory glassware — Jupyter Labs workflow"
              aspectRatio="16/11"
              sizes="(min-width: 640px) 58vw, 92vw"
              className="w-full"
              reveal="panel"
            />
          </Reveal>

          <Reveal delay={0.08} className="sm:col-span-5">
            <Img
              src="/images/jupyter-labs/inside-jupyter-labs-research-facility-2.webp"
              alt="Glow peptide — Jupyter Labs research compound"
              aspectRatio="16/11"
              sizes="(min-width: 640px) 40vw, 92vw"
              className="w-full"
            />
          </Reveal>

          <Reveal delay={0.12} className="sm:col-span-5">
            <blockquote className="grad-band flex h-full flex-col justify-between p-7 text-white lg:p-9">
              <p className="font-display text-[22px] leading-[1.25] lg:text-[26px]">
                “The COA is provided with every peptide pen. Clear batch data, transparent testing and no
                guesswork.”
              </p>
              <footer className="mt-8 text-[14px] uppercase text-white/85">
                A Jupyter Labs researcher
              </footer>
            </blockquote>
          </Reveal>

          <Reveal delay={0.16} className="sm:col-span-7">
            <Img
              src="/images/jupyter-labs/inside-jupyter-labs-research-facility-3.webp"
              alt="DNA double helix — Jupyter Labs peptide research"
              aspectRatio="16/9"
              sizes="(min-width: 640px) 58vw, 92vw"
              className="w-full"
            />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
