import { Link, useSearchParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/sections/Footer'
import Heading from '../components/ui/Heading'
import ProductCard from '../components/ui/ProductCard'
import { PRODUCTS, BENEFITS, RESEARCH_AREAS } from '../lib/content'
import { useSeo } from '../lib/useSeo'

/**
 * Research areas that actually narrow the catalogue. The "Formulation" area
 * resolves to every product, so it is the unfiltered view — the "All" chip —
 * rather than a sixth filter that changes nothing.
 */
const FILTERS = RESEARCH_AREAS.filter((a) => a.products.length > 0)

export default function Shop() {
  const [params] = useSearchParams()
  const active = FILTERS.find((f) => f.slug === params.get('area')) ?? null
  // An unknown ?area= falls through to the full catalogue rather than an empty
  // grid — a stale or hand-edited link should still show the shop.
  const products = active
    ? PRODUCTS.filter((p) => (active.products as readonly string[]).includes(p.id))
    : PRODUCTS

  useSeo({
    title: active ? `${active.name} Research Standards — Jupyter Labs` : 'Shop — Jupyter Labs',
    description: active
      ? active.desc
      : 'Browse the full Jupyter Labs catalogue — HPLC-verified research peptides, each batch documented and traceable to the lot.',
    // Filtered views canonicalise to the unfiltered catalogue so the same
    // products are not indexed five times over.
    path: '/products',
  })

  return (
    <>
      <Navbar />
      <main id="main-content" className="relative z-10 bg-bg pt-28 lg:pt-32">
        <div className="container-x pb-10">
          <Heading
            as="h1"
            eyebrow={active ? active.name : 'Full Catalogue'}
            title={active ? `${active.name}\nreference standards.` : 'Every compound.\nOne standard.'}
            intro={
              active
                ? `${active.desc} For laboratory R&D use only.`
                : 'HPLC-verified research peptides, each batch independently tested and documented to the lot. For laboratory R&D use only.'
            }
          />
        </div>

        <div className="container-x pb-16">
          {/* The product cards are H3s. Without a section H2 the document jumps
              H1 → H3, which screen-reader users navigating by heading level
              experience as a missing level. The design has no visible subtitle
              here, so the heading is present but not painted. */}
          <h2 className="sr-only">Product catalogue</h2>

          {/* Research-area filter. Links rather than buttons: each view has its
              own URL, so it is shareable and the back button steps through it. */}
          <nav aria-label="Filter by research area" className="border-y border-line">
            <ul className="-mx-4 flex flex-wrap items-center gap-x-1 gap-y-1 px-1 py-3 sm:mx-0 sm:px-0">
              <li>
                <Link
                  to="/products"
                  aria-current={active ? undefined : 'page'}
                  className={`inline-flex px-4 py-2 text-[0.6rem] uppercase tracking-[0.2em] transition-colors duration-300 ${
                    active ? 'text-muted hover:text-ink' : 'bg-ink text-bg'
                  }`}
                >
                  All
                </Link>
              </li>
              {FILTERS.map((f) => (
                <li key={f.slug}>
                  <Link
                    to={`/products?area=${f.slug}`}
                    aria-current={active?.slug === f.slug ? 'page' : undefined}
                    className={`inline-flex px-4 py-2 text-[0.6rem] uppercase tracking-[0.2em] transition-colors duration-300 ${
                      active?.slug === f.slug ? 'bg-ink text-bg' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {f.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <p aria-live="polite" className="mt-5 text-[0.6rem] uppercase tracking-[0.2em] text-muted">
            {active
              ? `${products.length} ${products.length === 1 ? 'standard' : 'standards'} · ${active.name}`
              : `${products.length} standards · Full catalogue`}
          </p>

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p, i) => (
              <ProductCard key={p.id} p={p} i={i} />
            ))}
          </div>
        </div>

        {/* Compliance / trust strip */}
        <div className="border-t border-line bg-section">
          <h2 className="sr-only">Our quality standards</h2>
          <div className="container-x grid gap-8 py-14 sm:grid-cols-2 lg:grid-cols-4">
            {BENEFITS.map((b) => (
              <div key={b.k}>
                <p className="text-[0.71rem] uppercase text-ink">{b.k}</p>
                <h3 className="mt-2 font-display text-lg text-ink">{b.t}</h3>
                <p className="mt-1.5 text-sm leading-[1.5] text-muted">{b.d}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
