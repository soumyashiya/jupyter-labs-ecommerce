import Navbar from '../components/Navbar'
import Footer from '../components/sections/Footer'
import CredentialBand from '../components/sections/CredentialBand'
import StoryBand from '../components/sections/StoryBand'
import Testimonials from '../components/sections/Testimonials'
import WhyChoose from '../components/sections/WhyChoose'
import Science from '../components/sections/Science'
import Products from '../components/sections/Products'
import Faq from '../components/sections/Faq'
import SplitReveal from '../components/ui/SplitReveal'
import Reveal from '../components/ui/Reveal'
import CtaLink from '../components/ui/CtaLink'
import { responsive } from '../lib/responsiveImage'
import { CREDENTIALS } from '../lib/content'
import { useSeo, SITE_URL } from '../lib/useSeo'

const HERO_IMG = '/images/alluvi/about/alluvi-about-hero-retro.webp'

/**
 * The panel bands sit on the site's alternate surface rather than a colour
 * pulled from the artwork: these photographs are full-bleed, with no flat half
 * to continue. It is also what the reference does — its `image_with_text`
 * bands are near-white, and the gradient between them carries the colour.
 */
const PANEL = 'var(--color-section)'

/**
 * About — the origin story, laid out to the reference design's `our-story`
 * page rather than as a column of centred prose.
 *
 * ──────────────────────────  SECTION ORDER  ──────────────────────────
 *   reference                     here
 *   ───────────────────────────── ─────────────────────────────────────
 *   slideshow (full-bleed hero)   the magenta hero band
 *   scrolling "AS SEEN IN" strip  CredentialBand, as on the homepage
 *   tw_image_with_text            StoryBand — "Our Story"            panel
 *   tw_generic_usps_and_img       — removed, see below
 *   dynamic_slider (reviews)      Testimonials
 *   featured_collections          Products
 *   tw_image_with_text (values)   StoryBand — "Quality Guarantee"    panel
 *   faq_tabs                      Faq
 *   image_overlay_content         the closing band
 *   instagram                     — omitted, as on the homepage: the footer
 *                                   states Jupyter Labs runs no social accounts
 *
 * A band carries its copy on the left against the gutter and its photograph on
 * the right; the reviews and the catalogue rail sit between the two, which is
 * the separation — no dividers anywhere.
 *
 * Both of the reference's gradient bands are gone from this page. "Our
 * Standard" occupied the first and was removed outright; the second belongs to
 * its flagship product, and there is no flagship here. If a gradient band comes
 * back, StoryBand still takes `tone="gradient"` — it wants a photograph whose
 * ground runs into the gradient rather than a portrait on a flat colour.
 */
export default function AboutUs() {
  useSeo({
    title: 'USA Research Peptide Supplier | About Jupyter Labs',
    description:
      'Jupyter Labs, a USA research peptide supplier providing innovative laboratory compounds, science-backed formulations, Janoshik-tested products',
    path: '/about',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      '@id': `${SITE_URL}/about#aboutpage`,
      url: `${SITE_URL}/about`,
      name: 'About Jupyter Labs',
      description:
        'Jupyter Labs was founded by two scientists frustrated by the lack of transparency in peptide sourcing.',
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#organization` },
    },
  })

  return (
    <>
      <Navbar />
      <main id="main-content" className="relative z-10 bg-bg pt-[108px] lg:pt-[132px]">
        {/* ───── HERO ─────
            The reference opens on a full-bleed photograph with the copy ranged
            left against the gutter. The artwork is anchored right so the subject
            survives every crop, and the band is painted in the file's own
            magenta so the left side is flat ground for the copy rather than a
            stretched photograph. The ink wash over it is what carries the white
            type past 4.5:1 — magenta alone sits just under it. */}
        {/* On lg the band takes the artwork's own ratio, so `object-cover` has
            nothing to crop horizontally and the subject stays where she was
            shot — right of centre, clear of the copy. Forcing a taller band
            here would crop width instead, dragging her into the headline.

            Below lg there is no width to share: an 8:3 banner cropped to a
            phone is four-fifths gone, and copy over what survives lands on her
            face. So the photograph becomes a plate and the copy drops beneath
            it onto ink — the same move the story bands make, and the same dark
            copy block the homepage hero ends on. */}
        <section className="relative isolate flex flex-col overflow-hidden bg-ink text-white lg:aspect-auto lg:min-h-[76svh] lg:justify-end">
          <img
            src={HERO_IMG}
            /* 160vw, not 100vw — same reason as the homepage hero: this is a
               cover crop on a band far taller than the file's 3:1, so the
               bitmap is scaled to well past the viewport width. */
            {...responsive(HERO_IMG, '160vw')}
            alt="A researcher holding an ALLUVI NAD+ pre-filled peptide pen at a studio desk"
            fetchPriority="high"
            decoding="async"
            /* Anchored left on lg, where the band is far taller than the file's
               8:3 and the crop is horizontal: holding the left edge puts the
               posters and the dog behind the copy and leaves the subject out
               to the right of it. Below lg the band stacks, and 70% simply
               keeps her in the plate. */
            className="aspect-[4/3] w-full object-cover object-[70%_center] max-sm:aspect-[16/11] max-sm:[mask-image:linear-gradient(to_bottom,black_75%,transparent)] sm:aspect-[2/1] lg:absolute lg:inset-0 lg:-z-10 lg:aspect-auto lg:h-full lg:object-left"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-ink/45 via-ink/15 to-transparent lg:block"
          />

          {/* `w-full`: container-x centres itself with auto margins, and as a
              flex item it would otherwise shrink to its content and float to
              the middle of the band instead of starting on the page gutter. */}
          <div className="container-x w-full py-12 max-sm:-mt-4 max-sm:pb-8 max-sm:pt-0 lg:py-20">
            <div className="max-w-xl">
              <Reveal>
                <p className="eyebrow !text-white/75">About Jupyter Labs</p>
              </Reveal>

              {/* The proof row the reference sets above its hero headline — a
                  rating badge there, the researcher count here, because that
                  is the number this site can actually stand behind. Same row,
                  same position, same job. */}
              <Reveal delay={0.04}>
                <div className="mt-5 flex items-center gap-2.5 max-sm:mt-3">
                  <div className="flex">
                    {[1, 2, 3].map((n) => (
                      <img
                        key={n}
                        src={`/images/jupyter-labs/customer-stories/jupyter-labs-researcher-avatar-${n}.webp`}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className="-ml-px h-5 w-5 object-cover first:ml-0"
                      />
                    ))}
                  </div>
                  <span className="text-[14px] font-medium leading-none text-white">
                    Trusted by 40,000+ researchers
                  </span>
                </div>
              </Reveal>

              <SplitReveal
                as="h1"
                delay={0.1}
                immediate
                className="type-hero mt-3 font-display uppercase text-white"
              >
                Explore Jupyter Lab Peptides
              </SplitReveal>

              <Reveal delay={0.18}>
                <p className="mt-4 max-w-md text-[16px] leading-[1.45] text-white/85 text-pretty max-sm:mt-3 max-sm:text-[15px]">
                  Built by scientists. Driven by transparency. Every compound we supply is documented
                  to the lot and specified in milligrams.
                </p>
              </Reveal>

              <Reveal delay={0.26}>
                <div className="mt-8 max-sm:mt-6">
                  <CtaLink to="/products" variant="solid-light" arrow className="max-sm:w-full lg:!h-14 lg:!text-[15px]">
                    Explore the catalogue
                  </CtaLink>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        <CredentialBand />

        {/* ───── OUR STORY ─────
            The reference's first `image_with_text`: copy on the left gutter,
            photograph running off the right edge. */}
        <StoryBand
          id="story"
          image="/images/alluvi/about/alluvi-about-lounge.webp"
          alt="A researcher with an ALLUVI Retatrutide pen and carton in a studio lounge"
          copy="left"
          tint={PANEL}
          focus="center"
          eyebrow="Our Story"
          title="We believed researchers deserved more than a label."
        >
          <Reveal delay={0.16}>
            <p className="mt-3 text-[15px] leading-[1.5] text-ink/70 text-pretty sm:mt-4 sm:text-[16px]">
              Jupyter Labs was founded by two scientists frustrated by the lack of transparency in
              peptide sourcing.
            </p>
          </Reveal>

          <Reveal delay={0.22} className="max-sm:hidden">
            <p className="mt-4 text-[16px] leading-[1.5] text-ink/70 text-pretty">
              They deserved clear documentation, traceability, and measurable quality information —
              the same evidence any analytical lab would expect of a reference material.
            </p>
          </Reveal>

          <Reveal delay={0.3}>
            <div className="mt-6 sm:mt-8">
              <CtaLink to="/research" arrow className="lg:!h-14 lg:!text-[15px]">
                Explore research areas
              </CtaLink>
            </div>
          </Reveal>
        </StoryBand>

        {/* Moved here from the homepage: the four pillars and the
            three-stage process. */}
        <WhyChoose />
        <Science />

        <Testimonials />
        {/* Two white bands in a row: on phones their paddings read as one
            96px hole, so the second drops its top half. */}
        <div className="max-sm:[&>section]:pt-2">
          <Products />
        </div>

        {/* ───── QUALITY GUARANTEE ─────
            Back to a panel band, copy left: the reference's values section,
            which pairs a statement with a short list of bordered claims. */}
        <StoryBand
          id="quality"
          image="/images/alluvi/about/alluvi-about-garden.webp"
          alt="A researcher holding an ALLUVI Glow GHK-Cu pre-filled peptide pen"
          copy="left"
          tint={PANEL}
          focus="center"
          eyebrow="Quality Guarantee"
          title="We document, not just market."
        >
          <Reveal delay={0.16} className="max-sm:hidden">
            <p className="mt-4 text-[16px] leading-[1.5] text-ink/70 text-pretty">
              Every Jupyter Labs peptide is backed by a quality-focused process spanning sourcing,
              production, testing, and packaging. Where applicable, batches undergo HPLC analysis and
              are supported by lot-level documentation and clearly stated milligram specifications.
            </p>
          </Reveal>

          <Reveal delay={0.22}>
            <ul className="mt-5 flex flex-wrap gap-1.5 sm:mt-7 sm:grid sm:gap-2">
              {CREDENTIALS.map((c) => (
                <li
                  key={c}
                  className="border border-ink/15 px-3 py-2 text-[13px] uppercase leading-[1.3] text-ink sm:px-4 sm:py-3 sm:text-[15px]"
                >
                  {c}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.3}>
            <div className="mt-6 sm:mt-8">
              <CtaLink to="#verify" arrow>
                Verify a batch
              </CtaLink>
            </div>
          </Reveal>
        </StoryBand>

        <Faq />

        {/* ───── CLOSING + RESEARCH USE ─────
            The reference closes on a dark band. The research-use notice rides
            inside it rather than in its own strip below, which was adding a
            full band of empty space for one line of small print. */}
        <section className="bg-ink text-white">
          <div className="container-x py-12 sm:py-16">
            <div className="max-w-2xl">
              <SplitReveal as="h2" className="type-section-xl font-display uppercase text-white">
                {'Science first.\nDocumentation always.'}
              </SplitReveal>

              <Reveal delay={0.16}>
                <p className="mt-4 max-w-xl text-[15px] leading-[1.55] text-white/80 text-pretty sm:text-[16px] sm:leading-[1.45]">
                  Jupyter Labs exists to make peptide sourcing more transparent for modern research
                  environments, with products built around clear information, documented quality, and
                  accountability.
                </p>
              </Reveal>

              <Reveal delay={0.24}>
                <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center">
                  <CtaLink to="/products" variant="accent" arrow className="w-full sm:w-auto lg:!h-14 lg:!text-[15px]">
                    Explore the catalogue
                  </CtaLink>
                  <CtaLink
                    to="/contact"
                    variant="outline-light"
                    arrow
                    className="w-full font-semibold tracking-[0.01em] sm:w-auto lg:!h-14 lg:!text-[15px] [&>span:last-child]:!border-transparent [&>span:last-child]:transition-colors hover:[&>span:last-child]:text-ink"
                  >
                    Contact Us
                  </CtaLink>
                </div>
              </Reveal>
            </div>

            <p className="mt-10 max-w-3xl border-t border-white/20 pt-6 text-[13px] leading-[1.6] text-white/60 sm:mt-14 sm:text-[14px]">
              <span className="text-white">Research Use Only:</span> Jupyter Labs products are intended
              for laboratory research and R&amp;D purposes only and are not intended for human or
              veterinary consumption.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  )
}
