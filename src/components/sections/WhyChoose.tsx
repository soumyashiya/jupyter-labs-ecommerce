import { useRef } from 'react'
import Heading from '../ui/Heading'
import RailArrows from '../ui/RailArrows'
import Card from '../ui/Card'

const PILLARS = [
  {
    t: 'Sourced',
    d: 'Research compounds are sourced through qualified suppliers and tracked through documented production stages, giving visibility from synthesis to finished peptide pen.',
    image: '/images/alluvi/alluvi-cjc-1295-sourced.webp',
    // Was #craft, which is hidden (see BelowFold.tsx). The process section is
    // the surviving account of how a batch is made.
    to: '#science',
    link: 'Our process',
  },
  {
    t: 'Dosed',
    d: 'Clearly specified milligram amounts on every peptide pen, with transparent product documentation for laboratory research.',
    image: '/images/alluvi/alluvi-cjc-1295-dosed.webp',
    // Portrait shot: a 4:3 phone crop can't hold both her eyes and the carton;
    // 40% keeps her face and the CJC-1295 label instead of cutting her eyes.
    imageClassName: 'max-sm:[&>img]:object-[50%_40%]',
    to: '/products',
    link: 'See the catalogue',
  },
  {
    t: 'Tested',
    d: 'Independently HPLC-verified batches with supporting certificates of analysis for transparent quality documentation.',
    image: '/images/alluvi/alluvi-glow-ghk-cu-tested.webp',
    to: '#science',
    link: 'Our process',
  },
  {
    t: 'Crafted',
    d: 'Carefully packaged peptide pens designed to support compound integrity throughout storage and transit.',
    image: '/images/alluvi/alluvi-tesamorelin-crafted.webp',
    to: '/about',
    link: 'About the lab',
  },
] as const

/**
 * "Why Jupyter Labs" — the four pillars.
 *
 * The reference design's `multi_column`: an overline, a two-line uppercase
 * heading, and a row of four bordered cards each ending in an underlined link.
 * Nothing else — no banner, no footnote.
 *
 * Both of those used to be here and both have gone. The full-width banner was
 * doing the same job as the gradient feature band higher up the page, and two
 * statement banners in one scroll cancel each other out. The trust footnote
 * ("cGMP · HPLC-verified · COA published") duplicated the credential strip
 * under the hero.
 *
 * Each card's link goes somewhere real. The reference's "READ MORE" expands
 * truncated copy in place; there is no second level of copy here, so rather
 * than fake the affordance each card points at the section that actually
 * elaborates on it.
 */
export default function WhyChoose() {
  const rail = useRef<HTMLDivElement>(null)
  return (
    <section id="why" className="section-pad relative bg-bg">
      <div className="container-x">
        <Heading
          eyebrow="Why Jupyter Labs"
          title={'Proof, in writing. Peptides, in your hand.'}
          hideIntroOnMobile
          intro="Sourced, dosed, tested, crafted — and documented at every step. Four reasons labs reorder from Jupyter Labs."
        />

        <div ref={rail} className="m-rail mt-6 grid gap-4 sm:mt-10 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((p, i) => (
            <Card
              key={p.t}
              i={i}
              image={p.image}
              alt={p.t}
              title={p.t}
              body={p.d}
              linkLabel={p.link}
              to={p.to}
              imageClassName={'imageClassName' in p ? p.imageClassName : undefined}
            />
          ))}
        </div>

        {/* Phone only: track + arrows under the swipe row, as on the featured products. */}
        <RailArrows target={rail} className="mt-6" />
      </div>
    </section>
  )
}
