import Heading from '../ui/Heading'
import Reveal from '../ui/Reveal'
import CtaLink from '../ui/CtaLink'
import Rail from '../ui/Rail'
import ProductCard from '../ui/ProductCard'
import { PRODUCTS } from '../../lib/content'

/**
 * The featured catalogue.
 *
 * Presented as an edge-bleed rail rather than a three-up grid. A grid that ends
 * neatly inside the container says "this is all of it"; a rail that runs off the
 * right edge says there is more, which is true — the catalogue is longer than
 * what fits — and it is the reference design's treatment for exactly this case.
 *
 * Because the rail can show the whole catalogue, the "show the first three plus
 * a Shop All" split is gone. Every compound is reachable by dragging, and the
 * Shop All button sits on the heading's baseline for anyone who would rather
 * see them laid out.
 */
export default function Products() {
  return (
    <section id="products" className="section-pad relative bg-bg">
      <div className="container-x">
        <Heading
          eyebrow="Featured Compounds"
          title={'Shop the Jupyter Labs catalogue.'}
          action={
            <CtaLink to="/products" arrow>
              Shop All
            </CtaLink>
          }
        />

        <Reveal delay={0.3} className="max-sm:hidden">
          <p className="mt-6 max-w-2xl text-[16px] leading-[1.4] text-muted text-pretty">
            Six compounds. Every one HPLC-verified, independently tested, traceable to the lot and
            packed stability-grade.
          </p>
        </Reveal>
      </div>

      <Rail className="mt-6 sm:mt-12" label="Featured compounds">
        {PRODUCTS.map((p, i) => (
          <ProductCard key={p.id} p={p} i={i} />
        ))}
      </Rail>
    </section>
  )
}
