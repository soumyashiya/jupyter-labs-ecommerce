import { Suspense, lazy, useCallback } from 'react'
import { useSeo, SITE_URL } from './lib/useSeo'
import { FAQS } from './lib/content'

import SmoothScroll from './components/SmoothScroll'
import Preloader from './components/Preloader'
import Navbar from './components/Navbar'

import Hero from './components/sections/Hero'
// Not in the lazy chunk below: on phones its heading is on the first screen, and
// waiting for that chunk left a blank white strip under the hero.
import CategoryTiles from './components/sections/CategoryTiles'

// Everything under the fold ships as its own chunk so the hero — the LCP
// element — is not stuck behind parsing and executing the whole page.
const BelowFold = lazy(() => import('./components/BelowFold'))
const Footer = lazy(() => import('./components/sections/Footer'))

function App() {
  // Preloader calls this when its curtain finishes lifting. Nothing on the page
  // is gated on it any more — it is kept because Preloader requires the
  // callback, and because it is the natural hook if anything ever does need to
  // wait for the intro.
  const handleIntroDone = useCallback(() => {}, [])

  useSeo({
    title: 'HPLC-Verified Research Peptides | Jupyter Labs',
    description:
      'Research-grade peptides HPLC-verified for purity, traceable to the lot, and documented to the milligram.',
    path: '/',
    // Built from the same list the FAQ section renders, so the markup and the
    // structured data can never drift apart.
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${SITE_URL}/#faq`,
      mainEntity: FAQS.map(({ q, a }) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    },
  })

  // No ScrollTrigger.refresh() here any more. The homepage used to pin and
  // scrub two sections, which had to be re-measured whenever the lazy chunk
  // mounted, the webfont swapped or an image decoded. Every reveal on the page
  // is now a CSS animation started by an IntersectionObserver, and neither of
  // those holds a cached offset that can go stale.

  return (
    <>
      {/* The custom cursor, the scroll-progress bar and the drifting botanical
          layer have all been removed. Each belonged to the previous visual
          language; this design uses the system cursor, marks scroll position
          only inside carousels, and never decorates a surface it is not
          actively using. The component files are left in place, unimported. */}
      <Preloader onDone={handleIntroDone} />
      <SmoothScroll />
      <Navbar />

      <main id="main-content" className="relative z-10">
        <Hero />
        <CategoryTiles />
        <Suspense fallback={null}>
          <BelowFold />
        </Suspense>
      </main>

      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </>
  )
}

export default App
