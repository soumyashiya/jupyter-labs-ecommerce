import FeatureBand from './sections/FeatureBand'
import Benefits from './sections/Benefits'
import Testimonials from './sections/Testimonials'
import Proof from './sections/Proof'
import Products from './sections/Products'
// TEMPORARILY HIDDEN — see the <Craft /> note in the render below.
// import Craft from './sections/Craft'
import AboutBand from './sections/AboutBand'
import BatchVerification from './sections/BatchVerification'
import CTA from './sections/CTA'
import Faq from './sections/Faq'
// TEMPORARILY HIDDEN — see the <Journey /> note in the render below.
// import Journey from './sections/Journey'

/**
 * Every section below the hero and CategoryTiles, in one lazily-loaded chunk.
 * (App renders CategoryTiles itself: on phones it starts on the first screen.)
 *
 * None of this is on screen at first paint, but bundling it with the hero meant
 * the browser had to download, parse and execute all of it before React could
 * render anything — which is what LCP was actually waiting on. Splitting it out
 * lets the hero paint on a much smaller bundle; this chunk then streams in
 * behind it, well before a user can scroll to it.
 *
 * ──────────────────────────  SECTION ORDER  ──────────────────────────
 * The lineup mirrors the reference design's homepage position for position.
 * Each entry below is annotated with the reference section it corresponds to,
 * so the two can be diffed without opening both pages side by side.
 *
 *   reference                     here
 *   ───────────────────────────── ─────────────────────────────────────
 *   scrolling "AS SEEN IN" strip  CredentialBand (rendered inside Hero, so
 *                                 it is on the first screen like the reference)
 *   collection_list               CategoryTiles
 *   gradient product band         FeatureBand
 *   multi_column (4 cards)        WhyChoose
 *   dynamic_content_grid          Benefits
 *   study_results                 Science
 *   tabbed_reviews                Testimonials
 *   study_results (figures+bars)  Proof
 *   featured_collection           Products
 *   how_to_make                   Craft — temporarily hidden, see below
 *   tw_image_with_text            AboutBand
 *   dynamic_slider (2nd reviews)  BatchVerification  ← see note
 *   image_overlay_content         CTA
 *   faq_tabs                      Faq
 *   video                         Journey — temporarily hidden, see below
 *   instagram                     — omitted, see note
 *
 * Two deliberate departures:
 *
 *   BatchVerification has no counterpart. The reference runs a second,
 *   larger review slider in this slot; a second pass over the same six
 *   testimonials would be padding. The batch lookup is a real tool, it is
 *   the subject of an FAQ answer that links to `#verify`, and removing it
 *   would break that link — so it takes the slot instead.
 *
 *   The Instagram grid is omitted outright. The footer states that Jupyter
 *   Labs operates no social accounts and warns about impersonators; adding
 *   a feed would contradict it.
 */
export default function BelowFold() {
  // The ScrollTrigger re-measurement that used to live here is gone, along with
  // the pinned sections it existed for. Reveals are now CSS animations started
  // by an IntersectionObserver (see lib/useInView), which measures at
  // intersection time rather than caching an offset, so there is nothing left
  // to invalidate when the webfont swaps or an image decodes.

  return (
    <>
      {/* Colour → white rhythm: Hero (colour) · CategoryTiles (white) ·
          FeatureBand (colour) · Products (white) · Proof (colour) · Benefits
          (lavender) · Testimonials (white) · AboutBand (colour) · Verify
          (lavender) · CTA (photo) · FAQ (lavender). WhyChoose and Science now
          live on /about. */}
      <FeatureBand />
      <Products />
      <Proof />
      <Benefits />
      <Testimonials />
      {/* TEMPORARILY HIDDEN — "How We Make It". Restoring it means uncommenting
          the import above, this line, and the Learn → "How We Make It" nav link
          in content.ts, and pointing the WhyChoose "Sourced" card back at
          #craft. */}
      {/* <Craft /> */}
      <AboutBand />
      <BatchVerification />
      <CTA />
      <Faq />
      {/* TEMPORARILY HIDDEN — "Inside the lab", the click-to-play video band.
          Restoring it means uncommenting the import above and this line. It
          was the last thing holding /videos/dna-video.mp4 and its poster on
          the page, so those two files are now unreferenced. */}
      {/* <Journey /> */}
    </>
  )
}
