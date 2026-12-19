import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/sections/Footer'
import { PRODUCTS } from '../lib/content'
import { useCart, formatPrice } from '../lib/CartContext'
import { useSeo, SITE_URL } from '../lib/useSeo'

const TABS = ['Package Contents', 'Storage Logic'] as const
type Tab = (typeof TABS)[number]

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>()
  const { add } = useCart()

  const product = useMemo(() => PRODUCTS.find((p) => p.slug === slug), [slug])
  const [active, setActive] = useState(0)
  const [qty, setQty] = useState(1)
  const [tab, setTab] = useState<Tab>('Package Contents')
  const [coaOpen, setCoaOpen] = useState(false)
  const [introOpen, setIntroOpen] = useState(true)
  // Phone only: the long description is cut to four lines until asked for.
  const [descOpen, setDescOpen] = useState(false)
  // Phone only: a bottom buy bar shows whenever the real Add to Cart row is
  // off-screen (above or below), so buying never needs a scroll to find it.
  // It hides again over the footer, where it would cover the legal line.
  const buyRowRef = useRef<HTMLDivElement>(null)
  const [buyRowVisible, setBuyRowVisible] = useState(true)
  const [footerVisible, setFooterVisible] = useState(false)
  useEffect(() => {
    const row = buyRowRef.current
    const footer = document.getElementById('contact')
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === row) setBuyRowVisible(e.isIntersecting)
        else setFooterVisible(e.isIntersecting)
      }
    })
    if (row) io.observe(row)
    if (footer) io.observe(footer)
    return () => io.disconnect()
  }, [slug])

  useEffect(() => {
    window.scrollTo(0, 0)
    setActive(0)
    setQty(1)
    setTab('Package Contents')
    setCoaOpen(false)
    setIntroOpen(true)
  }, [slug])

  useEffect(() => {
    if (!coaOpen && !introOpen) return
    // Lock the page behind the dialog. body alone is not enough here: Lenis
    // drives the scroll on <html>, so it is paused too, the same way the
    // navbar menu and the welcome modal lock it.
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis
    lenis?.stop()
    const previous = document.body.style.overflow
    const previousHtml = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (coaOpen) setCoaOpen(false)
      else if (introOpen) setIntroOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      lenis?.start()
      document.documentElement.style.overflow = previousHtml
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [coaOpen, introOpen])

  useSeo(
    product
      ? {
          // Per-product title/description from the SEO sheet (content.ts →
          // product.seo). Falls back to the previous generated values for any
          // product that has no sheet entry, so adding a product without SEO
          // copy still produces sane metadata.
          title: product.seo?.title ?? `${product.name} — ${product.category} | Jupyter Labs`,
          description: product.seo?.description ?? product.longDesc,
          path: `/products/${product.slug}`,
          image: SITE_URL + product.image,
          jsonLd: [
            {
              '@context': 'https://schema.org',
              '@type': 'Product',
              name: product.name,
              image: SITE_URL + product.image,
              description: product.longDesc,
              category: product.category,
              brand: { '@type': 'Brand', name: 'Jupyter Labs' },
              offers: {
                '@type': 'Offer',
                price: product.price,
                priceCurrency: product.currency,
                availability: 'https://schema.org/InStock',
                url: `${SITE_URL}/products/${product.slug}`,
              },
            },
            {
              '@context': 'https://schema.org',
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL + '/' },
                { '@type': 'ListItem', position: 2, name: 'Shop', item: SITE_URL + '/#products' },
                { '@type': 'ListItem', position: 3, name: product.name },
              ],
            },
          ],
        }
      : { title: 'Product not found — Jupyter Labs', path: '/products', noindex: true },
  )

  if (!product) {
    return (
      <>
        <Navbar />
        <main id="main-content" className="container-x flex min-h-[70vh] flex-col items-center justify-center text-center">
          <p className="text-[0.71rem] uppercase text-muted">404</p>
          <h1 className="mt-3 font-display text-3xl text-ink">Product not found</h1>
          <Link to="/#products" className="btn-grad mt-8 rounded-full bg-ink px-6 py-3 text-[16px] uppercase text-bg">
            Back to Shop
          </Link>
        </main>
        <Footer />
      </>
    )
  }

  const related = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 3)

  function addToCart() {
    add(product!.id, qty)
  }

  return (
    <>
      <Navbar />
      <main id="main-content" className="relative z-10 bg-bg pt-28 max-lg:pb-12 lg:pt-32">
        <div className="container-x">
          <nav className="mb-3 flex min-w-0 items-center gap-2 text-xs uppercase text-muted sm:mb-8">
            <Link to="/" className="hover:text-ink max-sm:-my-3 max-sm:inline-block max-sm:py-3">Home</Link>
            <span>/</span>
            <Link to="/#products" className="hover:text-ink max-sm:-my-3 max-sm:inline-block max-sm:py-3">Shop</Link>
            <span>/</span>
            <span className="truncate text-ink">{product.name}</span>
          </nav>

          <div className="grid items-start gap-4 sm:gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
            {/* Sticky Gallery */}
            <div className="flex flex-col gap-0 lg:sticky lg:top-28 lg:self-start">
              {/* A tinted panel rather than raw page white: some gallery shots
                  are cut out on transparency, and on white they have no edge
                  at all. */}
              <div className="relative -mx-5 aspect-[4/3] overflow-hidden bg-section min-[480px]:-mx-6 sm:mx-0 sm:aspect-square sm:w-full rounded-[var(--radius-xl2)] sm:border sm:border-line">
                <img
                  src={product.gallery[active]}
                  alt={product.name}
                  /* `drop-shadow`, not `box-shadow`: it follows the alpha
                     channel, so a cut-out carton casts a shadow in the shape
                     of the carton instead of a rectangle behind it. On the
                     opaque packshots the filter resolves to a shadow on the
                     image's own edges, which the frame clips — so one rule
                     does the right thing for every shot in the gallery. */
                  className="absolute inset-0 h-full w-full object-cover transition-opacity duration-500 [filter:drop-shadow(0_18px_26px_rgba(24,24,24,0.22))]"
                />
                <span className="absolute left-4 top-4 rounded-full bg-bg/95 px-3 py-1 text-[0.65rem] uppercase max-sm:text-[11.5px] text-ink">
                  {product.category}
                </span>
              </div>
              <div className="no-scrollbar mt-2.5 flex gap-2 overflow-x-auto sm:-mt-20 sm:flex-wrap sm:justify-center sm:gap-3 sm:overflow-visible">
                {product.gallery.map((src, i) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => setActive(i)}
                    /* The thumbnails ride over the foot of the main image, so
                       they need their own ground to read against it: an opaque
                       tile, a hairline, and a shadow that lifts them off the
                       photograph behind. */
                    className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border bg-bg transition-all sm:h-24 sm:shadow-[0_10px_22px_-8px_rgba(24,24,24,0.35)] sm:w-24 lg:h-28 lg:w-28 ${
                      active === i
                        ? 'border-ink sm:ring-2 sm:ring-ink sm:ring-offset-2 sm:ring-offset-bg'
                        : 'border-line opacity-80 hover:-translate-y-0.5 hover:opacity-100 hover:shadow-[0_14px_28px_-8px_rgba(24,24,24,0.4)]'
                    }`}
                    aria-label={`View image ${i + 1}`}
                  >
                    <img src={src} alt="" className="absolute inset-0 h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            </div>

            {/* Scrolling info column */}
            <div>
              <p className="text-[0.71rem] uppercase text-ink max-sm:hidden">Compound Analysis</p>
              {/* H1 text comes from the SEO sheet where one is defined; classes
                  are unchanged, so the existing size/weight/tracking and
                  responsive behaviour are untouched and longer strings simply
                  wrap. Falls back to the product name when no sheet H1 exists. */}
              <h1 className="font-display text-4xl text-ink max-sm:text-[23px] max-sm:leading-[1.15] max-sm:text-balance sm:mt-3 lg:text-5xl">{product.seo?.h1 ?? product.name}</h1>
              <p className="mt-2 font-display text-2xl text-ink sm:mt-4 sm:text-3xl">{formatPrice(product.price, product.currency)}</p>

              <p className={`mt-4 text-sm leading-relaxed text-muted sm:mt-6 ${descOpen ? '' : 'max-sm:line-clamp-4'}`}>
                {product.longDesc}
              </p>
              <button
                type="button"
                onClick={() => setDescOpen((o) => !o)}
                aria-expanded={descOpen}
                className="mt-1 block py-3.5 text-xs uppercase text-ink underline underline-offset-4 sm:hidden"
              >
                {descOpen ? 'Show less' : 'Read more'}
              </button>

              {/* Safety preface. Hidden on a phone only, where the same notice sits
                  beside Add to Cart a few lines further down. */}
              <div className="mt-6 items-start gap-3 rounded-2xl max-sm:hidden sm:flex border border-line bg-section px-4 py-3">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink/10 text-ink" aria-hidden>
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z" />
                    <path d="M9 12l2 2 4-4" />
                  </svg>
                </span>
                <p className="text-xs leading-relaxed text-ink">
                  <span className="font-medium">For research purposes only.</span> Not intended for human or veterinary use.
                  Not intended to diagnose, treat, cure, or prevent any disease. Supplied strictly for laboratory and analytical
                  research conducted by qualified professionals.
                </p>
              </div>

              {/* View Janoshik Analytical Report */}
              {product.coa && product.coa.image && (
                <button
                  type="button"
                  onClick={() => setCoaOpen(true)}
                  className="mt-4 inline-flex items-center gap-2 text-left text-sm font-medium text-ink hover:text-accent max-sm:mt-2 max-sm:min-h-11"
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                  View Janoshik Analytical Report
                </button>
              )}

              {/* Compound analysis card */}
              {product.coa && (
                <div className="mt-5 rounded-[var(--radius-xl2)] border border-line bg-bg p-4 sm:mt-6 sm:p-6">
                  <p className="text-center text-[0.71rem] uppercase text-ink">
                    Janoshik Third-Party Lab Analysis
                  </p>
                  <p className="mt-1 text-center text-[0.71rem] text-muted max-sm:hidden">
                    Independently tested and verified by Janoshik Analytical
                  </p>

                  {/* Phone: one labelled row per figure. Three columns at this width
                      wrapped the compound and formula a word per line. */}
                  <dl className="mt-3 divide-y divide-line border-y border-line sm:hidden">
                    {[
                      ['Purity', product.coa.purity],
                      ['Assay ID', product.coa.taskId],
                      ['Fill volume', product.coa.fillVolume],
                      ['Total content', product.coa.totalContent],
                      ['Compound', product.coa.compound],
                      ['Sequence', product.coa.sequence],
                    ].map(([label, value]) => (
                      <div key={label} className="flex items-baseline justify-between gap-4 py-2.5">
                        <dt className="shrink-0 text-[0.65rem] uppercase text-muted max-sm:text-[11.5px]">{label}</dt>
                        <dd className="min-w-0 break-words text-right text-[13px] text-ink">{value}</dd>
                      </div>
                    ))}
                  </dl>

                  <div className="mt-4 hidden grid-cols-3 gap-3 border-y border-line py-3 text-center sm:mt-5 sm:grid sm:gap-4 sm:py-4">
                    <div>
                      <p className="text-[0.6rem] uppercase text-muted">Assay ID</p>
                      <p className="mt-1 text-sm font-medium text-ink">{product.coa.taskId}</p>
                    </div>
                    <div>
                      <p className="text-[0.6rem] uppercase text-muted">Fill Volume</p>
                      <p className="mt-1 text-sm font-medium text-ink">{product.coa.fillVolume}</p>
                    </div>
                    <div>
                      <p className="text-[0.6rem] uppercase text-muted">Purity</p>
                      <p className="mt-1 text-sm font-medium text-ink">{product.coa.purity}</p>
                    </div>
                  </div>

                  <div className="mt-3 hidden grid-cols-3 gap-3 text-center sm:mt-4 sm:grid sm:gap-4">
                    <div>
                      <p className="text-[0.6rem] uppercase text-muted">Compound</p>
                      <p className="mt-1 text-sm text-ink">{product.coa.compound}</p>
                    </div>
                    <div>
                      <p className="text-[0.6rem] uppercase text-muted">Sequence</p>
                      <p className="mt-1 text-sm text-ink">{product.coa.sequence}</p>
                    </div>
                    <div>
                      <p className="text-[0.6rem] uppercase text-muted">Total Content</p>
                      <p className="mt-1 text-sm text-ink">{product.coa.totalContent}</p>
                    </div>
                  </div>

                  <p className="mt-5 text-center text-[0.71rem] leading-relaxed text-muted max-sm:hidden">
                    Concentration is measured per mL; combined content reflects the total quantity across the dispenser barrel
                    ({product.coa.concentrationLabel}).
                  </p>
                </div>
              )}

              {/* Tabs: Package Contents / Storage / Supply Chain */}
              <div className="mt-6 sm:mt-8">
                <div className="flex flex-wrap gap-1 max-sm:flex-nowrap rounded-full border border-line bg-section p-1">
                  {TABS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setTab(t)}
                      className={`flex-1 whitespace-nowrap rounded-full px-4 py-2 max-sm:min-h-11 max-[359px]:whitespace-normal max-[359px]:px-2 max-[359px]:leading-tight text-[0.76rem] uppercase transition-all ${
                        tab === t ? 'bg-ink text-bg' : 'text-muted hover:text-ink'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                <div className="mt-4 text-sm text-ink sm:mt-5 sm:min-h-[7rem]">
                  {tab === 'Package Contents' && product.included && (
                    <>
                      <p className="text-xs text-muted">Each {product.name} research kit includes:</p>
                      <ul className="mt-3 space-y-2">
                        {product.included.map((item) => (
                          <li key={item} className="flex items-start gap-2 leading-relaxed">
                            <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                  {tab === 'Storage Logic' && (
                    <ul className="space-y-2">
                      <li className="flex items-start gap-2 leading-relaxed">
                        <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink" />
                        <span>Store refrigerated (2–8°C). Do not freeze.</span>
                      </li>
                      <li className="flex items-start gap-2 leading-relaxed">
                        <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ink" />
                        <span>Supplied in fixed-volume sealed format for laboratory analysis.</span>
                      </li>
                    </ul>
                  )}
                </div>
              </div>

              <div ref={buyRowRef} className="mt-6 flex flex-wrap items-stretch gap-3 sm:mt-8">
                <div className="flex shrink-0 items-center rounded-full border border-line">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="grid h-12 w-12 place-items-center text-ink hover:text-ink"
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="w-10 text-center text-sm">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    className="grid h-12 w-12 place-items-center text-ink hover:text-ink"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={addToCart}
                  className="btn-grad min-h-12 flex-1 whitespace-nowrap rounded-full bg-ink px-6 py-3 text-[16px] uppercase text-bg transition-all hover:bg-accent"
                >
                  Add to Cart
                </button>
              </div>

              {/* Required research-only disclaimer, immediately beside the purchase action */}
              <p className="mt-4 rounded-2xl border border-line bg-section px-4 py-3 text-[0.76rem] leading-relaxed text-muted">
                <span className="font-medium uppercase text-ink">For research purposes only.</span>{' '}
                Not intended for human or veterinary use. Not intended to diagnose, treat, cure, or prevent any disease.
                Products are supplied strictly for laboratory and analytical research conducted by qualified professionals.
              </p>

            </div>
          </div>

          {/* Continue Your Research */}
          <section className="mt-12 border-t border-line pt-8 sm:mt-16 sm:pt-12 lg:mt-20">
            <div className="flex flex-col items-start justify-between gap-3 lg:flex-row lg:items-end">
              <div>
                <h2 className="font-display text-2xl text-ink lg:text-3xl">Continue Your Research</h2>
                <p className="mt-2 text-sm text-muted max-sm:hidden">Handpicked research kits that pair well with {product.name}.</p>
              </div>
              <Link to="/#products" className="text-sm text-ink hover:text-accent max-sm:py-3">View all →</Link>
            </div>
            {/* m-rail: a swipe row on a phone; the grid is untouched from sm up. */}
            <div className="m-rail mt-5 grid gap-6 sm:mt-10 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <Link
                  key={p.id}
                  to={`/products/${p.slug}`}
                  className="group relative flex flex-col overflow-hidden rounded-[var(--radius-xl2)] border border-line bg-bg transition-all hover:border-ink/30"
                >
                  <div className="relative aspect-square overflow-hidden bg-section">
                    <img src={p.image} alt={p.name} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                  </div>
                  <div className="p-5">
                    <p className="text-[0.65rem] uppercase text-muted max-sm:text-[11.5px]">Compound</p>
                    <h3 className="mt-2 font-display text-lg text-ink">{p.name}</h3>
                    <p className="mt-2 text-sm text-ink">{formatPrice(p.price, p.currency)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          {/* Product-footer compliance band */}
          <section className="mt-10 rounded-[var(--radius-xl2)] border border-line bg-section p-5 text-center sm:mt-14 sm:p-6 lg:p-8">
            <p className="text-[0.65rem] uppercase max-sm:text-[11.5px] text-ink">Compliance Notice</p>
            <p className="mx-auto mt-3 max-w-3xl text-xs leading-relaxed text-muted">
              <span className="font-medium text-ink">FOR RESEARCH PURPOSES ONLY.</span> Not intended for human or veterinary
              use. Not intended to diagnose, treat, cure, or prevent any disease. Products are supplied strictly for laboratory
              and analytical research conducted by qualified professionals. Nothing on this page constitutes medical, therapeutic
              or usage guidance.
            </p>
          </section>
        </div>
      </main>

      {/* Phone buy bar — see buyRowRef above. */}
      <div
        aria-hidden={buyRowVisible || footerVisible}
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/95 px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] sm:hidden ${
          buyRowVisible || footerVisible || introOpen || coaOpen ? 'pointer-events-none translate-y-full' : 'translate-y-0'
        }`}
      >
        <div className="flex items-center gap-3">
          <img src={product.gallery[0]} alt="" className="h-11 w-11 shrink-0 border border-line object-cover" data-reveal="off" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] uppercase text-ink">{product.name}</p>
            <p className="font-display text-[15px] text-ink">{formatPrice(product.price, product.currency)}</p>
          </div>
          <button
            type="button"
            onClick={addToCart}
            tabIndex={buyRowVisible || footerVisible ? -1 : 0}
            className="btn-grad h-11 max-sm:h-12 shrink-0 bg-ink px-5 text-[14px] uppercase text-bg transition-colors hover:bg-accent"
          >
            Add to Cart
          </button>
        </div>
      </div>

      {/* Intro / Auto-open Janoshik Lab Analysis Modal */}
      {introOpen && product.coa && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Janoshik Third-Party Lab Analysis — ${product.name}`}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
          onClick={() => setIntroOpen(false)}
        >
          <div
            aria-hidden
            className="absolute inset-0 bg-ink/75 backdrop-blur-[2px] motion-safe:animate-[fade-in_400ms_ease-out]"
          />

          {/* Split panel: an ink data rail against a paper record. */}
          <div
            className="relative grid max-h-[92svh] w-full max-w-3xl overflow-hidden bg-bg shadow-[0_50px_130px_-45px_rgba(0,0,0,0.7)] motion-safe:animate-[modal-in_620ms_cubic-bezier(0.16,1,0.3,1)] sm:grid-cols-[16.5rem_1fr]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* A single hairline of colour across the whole panel */}
            <div
              aria-hidden
              className="absolute inset-x-0 top-0 z-10 h-[2px] bg-[linear-gradient(90deg,var(--color-accent),var(--color-accent-dark))]"
            />

            {/* Rail — the verdict, oversized */}
            <div className="relative flex flex-col justify-between gap-4 bg-[linear-gradient(170deg,#1f1f1f_0%,#141414_100%)] px-6 py-5 text-bg sm:gap-10 sm:px-7 sm:py-9">
              <div>
                <p className="text-[0.6rem] uppercase tracking-[0.2em] max-sm:text-[11px] max-sm:tracking-[0.14em] text-bg/50">Janoshik</p>
                <p className="mt-1.5 text-[0.6rem] uppercase tracking-[0.2em] max-sm:text-[11px] max-sm:tracking-[0.14em] text-bg/50">Third-Party Verified</p>
              </div>
              <div>
                <p className="font-display text-3xl leading-none tracking-[-0.015em] tabular-nums text-bg sm:text-4xl">
                  {product.coa.purity}
                </p>
                <div aria-hidden className="mt-4 h-px w-10 bg-accent sm:mt-5" />
                <p className="mt-4 text-[0.6rem] uppercase tracking-[0.2em] max-sm:text-[11px] max-sm:tracking-[0.14em] text-bg/50">Assayed Purity</p>
              </div>
              <div className="hidden sm:block">
                <p className="text-[0.6rem] uppercase tracking-[0.2em] max-sm:text-[11px] max-sm:tracking-[0.14em] text-bg/50">Batch</p>
                <p className="mt-2 text-sm tabular-nums text-bg/90">{product.coa.batch}</p>
              </div>
            </div>

            {/* Record */}
            <div className="flex min-h-0 flex-col">
              <div className="flex items-start justify-between gap-4 px-6 pt-6 sm:px-8 sm:pt-8">
                <div className="min-w-0">
                  <p className="text-[0.6rem] uppercase tracking-[0.2em] max-sm:text-[11px] max-sm:tracking-[0.14em] text-muted">Specimen</p>
                  <h2 className="mt-2 font-display text-xl text-ink">{product.name}</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setIntroOpen(false)}
                  className="-mr-2 -mt-2 grid h-10 w-10 shrink-0 place-items-center text-muted transition-colors duration-300 hover:text-ink max-sm:h-11 max-sm:w-11"
                  aria-label="Close"
                >
                  <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M18 6L6 18" />
                    <path d="M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto px-6 pb-6 pt-5 sm:px-8 sm:pb-8 sm:pt-7">
                <dl className="flex flex-col gap-3.5">
                  {[
                    { label: 'Batch No.', value: product.coa.batch },
                    { label: 'Fill Volume', value: product.coa.fillVolume },
                    { label: 'Compound', value: product.coa.compound },
                    { label: 'Concentration', value: product.coa.concentrationLabel },
                    { label: 'Verified Content', value: product.coa.totalContent },
                  ].map((row) => (
                    <div key={row.label} className="flex items-baseline gap-4">
                      <dt className="shrink-0 text-[0.6rem] uppercase tracking-[0.2em] max-sm:text-[11px] max-sm:tracking-[0.14em] text-muted">{row.label}</dt>
                      <span aria-hidden className="mb-[0.3rem] flex-1 border-b border-line-strong" />
                      <dd className="shrink-0 text-sm tabular-nums text-ink max-sm:min-w-0 max-sm:shrink max-sm:text-right">{row.value}</dd>
                    </div>
                  ))}
                </dl>

                <p className="mt-7 border-t border-line pt-5 text-xs leading-relaxed text-muted">
                  Concentration is measured per mL; verified content reflects the total assayed mass across the
                  stated fill volume.
                </p>
              </div>

              {product.coa.image ? (
                <button
                  type="button"
                  onClick={() => {
                    setIntroOpen(false)
                    setCoaOpen(true)
                  }}
                  className="group/cta flex shrink-0 items-center justify-between gap-4 bg-ink px-6 py-4 sm:px-8 sm:py-5 text-[0.6rem] uppercase tracking-[0.2em] max-sm:text-[11px] max-sm:tracking-[0.14em] text-bg transition-colors duration-500 hover:bg-accent"
                >
                  Open Full Janoshik Report
                  <span
                    aria-hidden
                    className="arrow-grad transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/cta:translate-x-1.5"
                  >
                    →
                  </span>
                </button>
              ) : (
                <p className="shrink-0 border-t border-line px-8 py-5 text-[0.6rem] uppercase tracking-[0.2em] max-sm:text-[11px] max-sm:tracking-[0.14em] text-muted">
                  A batch-specific COA ships with every order
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* COA Modal */}
      {coaOpen && product.coa && product.coa.image && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Janoshik Certificate of Analysis — ${product.name}`}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
          onClick={() => setCoaOpen(false)}
        >
          <div
            aria-hidden
            className="absolute inset-0 bg-ink/75 backdrop-blur-[2px] motion-safe:animate-[fade-in_400ms_ease-out]"
          />

          <div
            className="relative flex max-h-[92svh] w-full max-w-5xl flex-col overflow-hidden bg-bg shadow-[0_50px_130px_-45px_rgba(0,0,0,0.7)] motion-safe:animate-[modal-in_620ms_cubic-bezier(0.16,1,0.3,1)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              aria-hidden
              className="absolute inset-x-0 top-0 z-10 h-[2px] bg-[linear-gradient(90deg,var(--color-accent),var(--color-accent-dark))]"
            />

            {/* Toolbar */}
            <div className="flex shrink-0 items-stretch justify-between gap-4 bg-[linear-gradient(180deg,#1f1f1f,#191919)] pl-6 text-bg sm:pl-8">
            <div className="flex min-w-0 items-center gap-5">
              <p className="shrink-0 text-[0.6rem] uppercase tracking-[0.2em] max-sm:text-[11px] max-sm:tracking-[0.14em] text-bg/50">
                Janoshik Analytical
              </p>
              <span aria-hidden className="hidden h-3 w-px bg-bg/20 sm:block" />
              <p className="hidden truncate text-[0.6rem] uppercase tracking-[0.2em] max-sm:text-[11px] max-sm:tracking-[0.14em] text-bg/90 sm:block">
                COA · Batch {product.coa.batch}
              </p>
            </div>
            <div className="flex items-stretch">
              <a
                href={product.coa.verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group/verify hidden items-center gap-3 border-l border-bg/15 px-7 text-[0.6rem] uppercase tracking-[0.2em] max-sm:text-[11px] max-sm:tracking-[0.14em] text-bg/90 transition-colors duration-500 hover:bg-accent hover:text-bg sm:inline-flex"
              >
                Verify on Janoshik
                <span
                  aria-hidden
                  className="arrow-grad transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/verify:translate-x-1"
                >
                  →
                </span>
              </a>
              <button
                type="button"
                onClick={() => setCoaOpen(false)}
                className="grid w-14 place-items-center border-l border-bg/15 text-bg/70 transition-colors duration-300 hover:bg-bg/10 hover:text-bg sm:w-16"
                aria-label="Close certificate"
              >
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d="M18 6L6 18" />
                  <path d="M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

            <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:grid lg:grid-cols-[21rem_1fr] lg:overflow-hidden">
            {/* Data rail — the record lives beside the document, not above it */}
            <aside className="shrink-0 bg-[linear-gradient(170deg,#1f1f1f_0%,#141414_100%)] px-7 py-10 text-bg sm:px-9 lg:h-full lg:overflow-y-auto">
              <p className="text-[0.6rem] uppercase tracking-[0.2em] max-sm:text-[11px] max-sm:tracking-[0.14em] text-bg/50">Specimen</p>
              <h2 className="mt-2 font-display text-2xl text-bg">{product.name}</h2>

              {/* The headline figure */}
              <div className="mt-9 border-t border-bg/12 pt-7">
                <p className="font-display text-3xl leading-none tracking-[-0.015em] tabular-nums text-bg sm:text-4xl">
                  {product.coa.purity}
                </p>
                <div aria-hidden className="mt-4 h-px w-10 bg-accent sm:mt-5" />
                <p className="mt-4 text-[0.6rem] uppercase tracking-[0.2em] max-sm:text-[11px] max-sm:tracking-[0.14em] text-bg/50">Assayed Purity</p>
              </div>

              <dl className="mt-9 flex flex-col gap-3.5 border-t border-bg/12 pt-7">
                {[
                  { label: 'Batch No.', value: product.coa.batch },
                  { label: 'Task ID', value: product.coa.taskId },
                  { label: 'Fill Volume', value: product.coa.fillVolume },
                  { label: 'Test Date', value: product.coa.testDate },
                  { label: 'Compound', value: product.coa.compound },
                  { label: 'Concentration', value: product.coa.concentrationLabel },
                  { label: 'Verified Content', value: product.coa.totalContent },
                ].map((row) => (
                  <div key={row.label} className="flex items-baseline gap-4">
                    <dt className="shrink-0 text-[0.6rem] uppercase tracking-[0.2em] max-sm:text-[11px] max-sm:tracking-[0.14em] text-bg/50">{row.label}</dt>
                    <span aria-hidden className="mb-[0.3rem] flex-1 border-b border-bg/12" />
                    <dd className="shrink-0 text-sm tabular-nums text-bg/90 max-sm:min-w-0 max-sm:shrink max-sm:text-right">{row.value}</dd>
                  </div>
                ))}
              </dl>

              <p className="mt-9 border-t border-bg/12 pt-7 text-xs leading-relaxed text-bg/50">
                Concentration is measured per mL; verified content reflects the total assayed mass across the
                stated fill volume. Issued by Janoshik Analytical and specific to this batch.
              </p>

              <a
                href={product.coa.verifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 flex items-center justify-between gap-4 border border-bg/25 px-5 py-3.5 text-[0.6rem] uppercase tracking-[0.2em] max-sm:text-[11px] max-sm:tracking-[0.14em] text-bg transition-colors duration-500 hover:bg-bg hover:text-ink sm:hidden"
              >
                Verify on Janoshik
                <span aria-hidden className="arrow-grad">→</span>
              </a>
            </aside>

            {/* Document canvas — the report sits on a surface, like paper on a desk */}
            <div className="min-h-0 flex-1 bg-bg-deep px-5 py-9 sm:px-12 lg:h-full lg:overflow-y-auto lg:py-14">
              <p className="mx-auto mb-5 w-full max-w-3xl text-[0.6rem] uppercase tracking-[0.2em] max-sm:text-[11px] max-sm:tracking-[0.14em] text-muted">
                Exhibit A · Full Janoshik Report
              </p>
              {/* Intrinsic size is declared so the sheet reserves its box and
                  paints white before the bitmap arrives — a 230 KB PNG on a
                  shadow-only frame otherwise reads as "nothing loaded". */}
              <img
                src={product.coa.image}
                alt={`Janoshik Certificate of Analysis — ${product.name}`}
                width={1600}
                height={2360}
                decoding="async"
                fetchPriority="high"
                className="mx-auto block h-auto w-full max-w-3xl bg-bg shadow-[0_24px_60px_-32px_rgba(0,0,0,0.45)]"
              />

              {'sampleImages' in product.coa &&
                Array.isArray(product.coa.sampleImages) &&
                product.coa.sampleImages.length > 0 && (
                  <div className="mx-auto mt-14 w-full max-w-3xl border-t border-line-strong pt-8">
                    <p className="text-[0.6rem] uppercase tracking-[0.2em] max-sm:text-[11px] max-sm:tracking-[0.14em] text-muted">
                      Exhibit B · Sample as received · Batch {product.coa.batch}
                    </p>
                    <div className="mt-5 flex flex-col gap-7">
                      {product.coa.sampleImages.map((src, i) => (
                        <a
                          key={src}
                          href={src}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block overflow-hidden bg-bg shadow-[0_24px_60px_-32px_rgba(0,0,0,0.45)]"
                          aria-label={`Open Janoshik sample photo ${i + 1}`}
                        >
                          <img
                            src={src}
                            alt={`Janoshik sample photo ${i + 1} — ${product.name}`}
                            width={1000}
                            height={1000}
                            decoding="async"
                            className="mx-auto block h-auto w-full bg-bg"
                          />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
            </div>
          </div>
            <div className="flex shrink-0 items-center justify-between gap-4 border-t border-line px-8 py-4">
              <span className="text-[0.6rem] uppercase tracking-[0.2em] max-sm:text-[11px] max-sm:tracking-[0.14em] text-muted">
                Issued by Janoshik Analytical<span className="hidden sm:inline"> · Document is batch-specific</span>
              </span>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </>
  )
}
