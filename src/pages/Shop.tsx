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
        <div className="container-x pb-6 sm:pb-10">
          <Heading
            as="h1"
            eyebrow={active ? active.name : 'Full Catalogue'}
            hideIntroOnMobile
            title={active ? `${active.name}\nreference standards.` : 'Every compound.\nOne standard.'}
            intro={
              active
                ? `${active.desc} For laboratory R&D use only.`
                : 'HPLC-verified research peptides, each batch independently tested and documented to the lot. For laboratory R&D use only.'
            }
          />
        </div>

        <div className="container-x pb-12 sm:pb-16">
          {/* The product cards are H3s. Without a section H2 the document jumps
              H1 → H3, which screen-reader users navigating by heading level
              experience as a missing level. The design has no visible subtitle
              here, so the heading is present but not painted. */}
          <h2 className="sr-only">Product catalogue</h2>

          {/* Research-area filter. Links rather than buttons: each view has its
              own URL, so it is shareable and the back button steps through it. */}
          <nav aria-label="Filter by research area" className="border-y border-line">
            <ul className="no-scrollbar flex items-center gap-x-1 gap-y-1 overflow-x-auto py-2 sm:flex-wrap sm:overflow-visible sm:py-3">
              <li>
                <Link
                  to="/products"
                  aria-current={active ? undefined : 'page'}
                  className={`inline-flex whitespace-nowrap px-4 py-2 text-[0.6rem] uppercase tracking-[0.2em] transition-colors duration-300 max-sm:h-10 max-sm:items-center max-sm:text-[11.5px] max-sm:tracking-[0.12em] ${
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
                    className={`inline-flex whitespace-nowrap px-4 py-2 text-[0.6rem] uppercase tracking-[0.2em] transition-colors duration-300 max-sm:h-10 max-sm:items-center max-sm:text-[11.5px] max-sm:tracking-[0.12em] ${
                      active?.slug === f.slug ? 'bg-ink text-bg' : 'text-muted hover:text-ink'
                    }`}
                  >
                    {f.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <p aria-live="polite" className="mt-4 sm:mt-5 text-[0.6rem] uppercase tracking-[0.2em] text-muted max-sm:text-[11.5px] max-sm:tracking-[0.12em]">
            {active
              ? `${products.length} ${products.length === 1 ? 'standard' : 'standards'} · ${active.name}`
              : `${products.length} standards · Full catalogue`}
          </p>

          {/* Two up on a phone, the way a shop listing reads there: one card per
              row made six products six screens tall. The card itself is
              shared, so its type is scaled down from here, phone only. */}
          <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-7 sm:mt-6 sm:gap-6 lg:grid-cols-3 max-sm:[&_h3]:text-[15px] max-sm:[&_a>div:nth-child(2)]:mt-3 max-sm:[&_a>div:nth-child(2)]:flex-col max-sm:[&_a>div:nth-child(2)]:gap-1 max-sm:[&_a>div:nth-child(2)_span]:text-[14px] max-sm:[&_a>p:nth-of-type(1)]:hidden max-sm:[&_a>p]:mt-1 max-sm:[&_a>p]:text-[12px]">
            {products.map((p, i) => (
              <ProductCard key={p.id} p={p} i={i} />
            ))}
          </div>
        </div>

        {/* Compliance / trust strip */}
        <div className="border-t border-line bg-section">
          <h2 className="sr-only">Our quality standards</h2>
          <div className="container-x py-10 sm:py-14 max-sm:py-8">
            {/* Phone: a stacked list — number in its own column, hairline
                between rows — so all four read at once instead of a swipe row
                that cut the second one off mid-word. The original grid from sm up. */}
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 max-sm:gap-0 max-sm:divide-y max-sm:divide-line">
              {BENEFITS.map((b) => (
                <div
                  key={b.k}
                  className="max-sm:grid max-sm:grid-cols-[2rem_1fr] max-sm:py-4 max-sm:first:pt-0 max-sm:last:pb-0"
                >
                  <p className="text-[0.71rem] uppercase text-ink max-sm:pt-[3px] max-sm:text-[12px] max-sm:text-muted">{b.k}</p>
                  <div>
                    <h3 className="mt-2 font-display text-lg text-ink max-sm:mt-0 max-sm:text-[17px] max-sm:leading-tight">{b.t}</h3>
                    <p className="mt-1.5 text-sm leading-[1.5] text-muted max-sm:mt-1 max-sm:text-[13.5px] max-sm:leading-[1.45]">{b.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
