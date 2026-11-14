import Heading from '../ui/Heading'
import Img from '../ui/Img'
import Reveal from '../ui/Reveal'

const STAGES = [
  {
    n: 'Stage One',
    t: 'Carefully Sourced Ingredients',
    d: 'We partner with qualified suppliers and trusted laboratories to source research compounds with documented origins and consistent quality standards.',
    img: '/images/jupyter-labs/jupyter-labs-peptide-manufacturing-process.webp',
    alt: 'Jupyter Labs craftsmanship and laboratory process',
  },
  {
    n: 'Stage Two',
    t: 'Independently Tested',
    d: 'Each research compound is evaluated for key quality attributes, including identity, purity, and potency, with analytical testing performed throughout the quality-control process.',
    img: '/images/jupyter-labs/precision-dosed-peptide-vials.webp',
    alt: 'Pipetting a research compound into a sample tray during quality control',
  },
  {
    n: 'Stage Three',
    t: 'Precision-Focused Production',
    d: 'Controlled production runs allow us to maintain close oversight of every peptide pen, helping ensure consistent quality and reliable handling from manufacturing through shipment.',
    img: '/images/jupyter-labs/inside-jupyter-labs-research-facility-3.webp',
    alt: 'Molecular model of a peptide chain inside the Jupyter Labs research facility',
  },
] as const

/**
 * "How We Make It" — the three production stages as a plain grid.
 *
 * A grid, not a carousel. The reference builds its process section exactly this
 * way, and the reasoning holds: there are only three stages, they fit on one
 * row, and an ordered sequence should be visible all at once rather than
 * requiring the reader to drag stages two and three into view.
 *
 * Cards are unboxed. In this design a border signals that a card ends in an
 * action; these are read, not clicked, so the photograph is the only edge.
 */
export default function Craft() {
  return (
    <section id="craft" className="section-pad relative bg-bg">
      <div className="container-x">
        <Heading eyebrow="How We Make It" title={'Crafted with uncompromising precision.'} />

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STAGES.map((s, i) => (
            <Reveal key={s.t} delay={i * 0.06} className="h-full">
              <article className="group flex h-full flex-col">
                <div className="overflow-hidden bg-section">
                  <Img
                    src={s.img}
                    alt={s.alt}
                    aspectRatio="4/3"
                    sizes="(min-width: 1024px) 32vw, (min-width: 640px) 46vw, 90vw"
                    className="w-full transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                  />
                </div>

                <h3 className="mt-4 font-display text-[16px] uppercase leading-none text-ink">{s.n}</h3>
                <p className="mt-2 font-display text-[22px] uppercase leading-[1.2] text-ink">{s.t}</p>
                <p className="mt-2 text-[16px] leading-[1.4] text-muted text-pretty">{s.d}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
