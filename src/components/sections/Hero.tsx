import CtaLink from '../ui/CtaLink'
import SplitReveal from '../ui/SplitReveal'
import Reveal from '../ui/Reveal'
import CredentialBand from './CredentialBand'

// Kept in sync with the <link rel="preload" imagesrcset> in index.html — the two
// must resolve to the same candidate or the preload is wasted and fetched twice.
const HERO_BASE = '/images/alluvi/alluvi-peptide-pen-hero'
const HERO_IMG = `${HERO_BASE}.webp`
const HERO_SRCSET = [640, 1024, 1536]
  .map((w) => `${HERO_BASE}-${w}.webp ${w}w`)
  .concat(`${HERO_IMG} 1600w`)
  // The master is only 1600px, but cover stretches it to ~1950 CSS px on a
  // desktop (×2 on retina). These two are Lanczos upscales with a light unsharp
  // pass — no new detail, but visibly crisper than the browser's own bilinear
  // stretch of the 1600 file. Replace with a true high-res export if one exists.
  .concat(`${HERO_BASE}-2400.webp 2400w`, `${HERO_BASE}-3200.webp 3200w`)
  .join(', ')

/**
 * Not `100vw`, which is what a full-bleed image normally wants.
 *
 * This one is `object-cover` on a band whose shape has nothing to do with the
 * file's: the photograph is 2.4:1 and the band is roughly 1.8:1 on a desktop
 * and 0.46:1 on a phone, so cover scales to match *height* and the bitmap ends
 * up far wider than the viewport — about 1950px of it on a 1440×814 screen,
 * and more on a phone. Declaring 100vw told the browser it needed 1440 and it
 * duly picked the 1536 file, which was then stretched 27% to fill.
 *
 * 160vw is deliberately generous rather than exact: `sizes` cannot express
 * "whatever cover works out to", and an overstatement only ever costs the next
 * candidate up, while an understatement costs sharpness on the LCP image.
 */
const HERO_SIZES = '160vw'

/**
 * The hero — laid out to the reference's first screen.
 *
 * One viewport tall, split into the photograph and the gradient credential
 * strip at its foot, so the strip is always visible on load. The photograph
 * runs up behind the fixed header (which has no background over it, so this
 * section must start at y=0). Copy sits left on the container margin and is
 * centred vertically in the photograph: overline, proof row, a two-line
 * headline, and a single split CTA.
 *
 * The photograph is the LCP element — preloaded in index.html and exempt from
 * the image reveal, so it paints immediately; only the text animates.
 */
export default function Hero() {
  return (
    <section id="top" className="flex h-[100svh] min-h-[560px] flex-col bg-ink">
      <div className="relative isolate flex flex-1 overflow-hidden">
        <img
          src={HERO_IMG}
          srcSet={HERO_SRCSET}
          sizes={HERO_SIZES}
          alt="A researcher holding an ALLUVI GLOW GHK-Cu pre-filled peptide pen beside its carton"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />

        {/* Legibility scrim, heaviest at the left where the copy sits. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-ink/70 via-ink/30 to-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-10 h-48 bg-gradient-to-b from-ink/40 to-transparent"
        />

        {/* Top padding clears the fixed announcement bar + header. */}
        <div className="container-x flex w-full flex-col justify-center pb-14 pt-[150px] lg:pb-10 lg:pt-[132px]">
          <div className="max-w-[30rem] lg:max-w-[34rem]">
            <Reveal>
              <p className="text-[14px] font-medium uppercase leading-none text-white">
                Research-grade peptides
              </p>
            </Reveal>

            <Reveal delay={0.06}>
              <div className="mt-6 flex items-center gap-2.5">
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
              delay={0.12}
              immediate
              className="type-hero mt-3 font-display font-medium uppercase !leading-[1.05] text-white"
            >
              Jupyter Labs. Peptides with the paperwork.
            </SplitReveal>

            {/* The one line that answers "what do I actually get?" before the
                visitor has scrolled anywhere. Every claim in it is made and
                substantiated further down the page. */}
            <Reveal delay={0.22}>
              <p className="mt-4 max-w-md text-[16px] leading-[1.45] text-white/85 text-pretty">
                HPLC-verified at 99%+. Independently tested. Shipped sealed and cold, with the
                certificate in the box.
              </p>
            </Reveal>

            <Reveal delay={0.3}>
              <div className="mt-8">
                <CtaLink to="/products" variant="solid-light" arrow>
                  Shop peptides now
                </CtaLink>
              </div>
            </Reveal>
          </div>
        </div>
      </div>

      <CredentialBand />
    </section>
  )
}
