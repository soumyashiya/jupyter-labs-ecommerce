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
 * One viewport tall (on phones 9rem less, so the heading of the next section shows
 * on load instead of a blank strip), split into the photograph and the gradient credential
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
    <section id="top" className="sec-hero flex min-h-[calc(100svh-9rem)] [@media(max-width:639.98px)_and_(max-height:600px)]:min-h-[100svh] flex-col bg-ink sm:h-auto sm:min-h-[100svh] wide:h-[100svh] wide:min-h-[560px]">
      <div className="relative isolate flex flex-1 flex-col justify-between overflow-hidden sm:justify-normal wide:flex-row">
        <img
          src={HERO_IMG}
          srcSet={HERO_SRCSET}
          sizes={HERO_SIZES}
          alt="A researcher holding an ALLUVI GLOW GHK-Cu pre-filled peptide pen beside its carton"
          fetchPriority="high"
          decoding="async"
          /* Two layouts.
             wide (lg+, or any landscape window from sm up — see index.css):
             full-bleed background, centred — the band is wide enough to
             show the whole 2.4:1 scene.
             Below wide: a full-height portrait band can only show ~20% of this
             photo, which always lost her face or the pen. So the image is
             stacked instead: it starts under the fixed announcement bar +
             header (108px). On phones it takes whatever height is left over
             after the copy (12rem minimum, no maximum), so the copy and the credential strip
             always fit one screen however tall the browser chrome is; on
             tablets it is 16:10. Framed at ~73% so face, pen and carton are all in shot (and
             the man in the background mostly out of it), then
             fades into ink where the copy begins. */
          className="relative mt-[108px] aspect-[4/3] tall-phone:aspect-[5/4] max-h-[calc(100svh-108px-22.5rem)] min-h-[10rem] w-full flex-none object-cover object-[76%_center] [mask-image:linear-gradient(to_bottom,black_62%,rgba(0,0,0,0.55)_84%,transparent)] sm:[mask-image:linear-gradient(to_bottom,black_72%,transparent)] sm:aspect-[16/10] sm:max-h-none sm:min-h-0 sm:flex-none sm:basis-auto sm:object-[72%_40%] wide:absolute wide:inset-0 wide:-z-10 wide:mt-0 wide:aspect-auto wide:h-full wide:object-center wide:[mask-image:none] [@media(min-width:640px)_and_(max-width:1023px)_and_(orientation:landscape)]:object-[20%_center]"
        />

        {/* Legibility scrims — desktop only; below lg the copy sits on plain
            ink under the photograph. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 hidden bg-gradient-to-r from-[#1a1226]/75 via-[#1a1226]/30 to-transparent wide:block"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-10 hidden h-48 bg-gradient-to-b from-[#1a1226]/40 to-transparent wide:block"
        />

        {/* wide: top padding clears the fixed announcement bar + header. Below
            lg the copy follows the photograph, pulled up into its fade. */}
        <div className="container-x relative -mt-16 [@media(max-width:639.98px)_and_(min-height:740px)]:-mt-9 flex w-full flex-1 flex-col justify-center max-sm:justify-end pb-5 tall-phone:pb-8 sm:-mt-10 sm:flex-1 sm:pb-14 wide:mt-0 wide:pb-10 wide:pt-[132px]">
          <div className="max-w-[30rem] wide:max-w-[34rem]">
            <Reveal className="max-sm:hidden">
              <p className="text-[14px] font-medium uppercase leading-none text-white">
                Research-grade peptides
              </p>
            </Reveal>

            <Reveal delay={0.06}>
              <div className="flex items-center gap-2.5 sm:mt-6">
                <div className="flex">
                  {[1, 2, 3].map((n) => (
                    <img
                      key={n}
                      src={`/images/jupyter-labs/customer-stories/jupyter-labs-researcher-avatar-${n}.webp`}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="-ml-px h-5 w-5 object-cover first:ml-0 max-sm:-ml-1.5 max-sm:h-6 max-sm:w-6 max-sm:!rounded-full max-sm:ring-2 max-sm:ring-ink max-sm:first:ml-0"
                    />
                  ))}
                </div>
                <span className="whitespace-nowrap text-[13px] font-medium leading-none text-white max-[359px]:text-[12px] sm:text-[14px]">
                  Trusted by 40,000+ researchers
                </span>
              </div>
            </Reveal>

            <SplitReveal
              as="h1"
              delay={0.12}
              immediate
              className="type-hero mt-3 tall-phone:mt-4 max-sm:text-[clamp(1.75rem,1.2rem+2.6vw,1.95rem)] font-display font-medium uppercase !leading-[1.05] text-white"
            >
              Jupyter Labs. Peptides with the{' '}
              <span className="bg-[linear-gradient(90deg,#ff4f9a_0%,#a27bff_100%)] bg-clip-text text-transparent">
                paperwork.
              </span>
            </SplitReveal>

            {/* The one line that answers "what do I actually get?" before the
                visitor has scrolled anywhere. Every claim in it is made and
                substantiated further down the page. */}
            <Reveal delay={0.22}>
              <p className="mt-3.5 tall-phone:mt-4 max-w-md text-[14.5px] leading-[1.5] sm:mt-4 text-white/85 text-pretty sm:text-[16px]">
                HPLC-verified at 99%+. Independently tested. Shipped sealed and cold, with the
                certificate in the box.
              </p>
            </Reveal>

            <Reveal delay={0.3}>
              <div className="mt-5 tall-phone:mt-6 sm:mt-8">
                <CtaLink to="/products" variant="solid-light" arrow className="max-sm:!h-[52px] max-sm:min-w-[15rem] max-sm:!pr-12 max-sm:!rounded-[12px] max-sm:!bg-[linear-gradient(90deg,#ff3d8a_0%,#c040c8_50%,#7a4cf0_100%)] max-sm:!text-[16px] max-sm:!font-semibold max-sm:!tracking-[0.005em] max-sm:!normal-case max-sm:[&>span:not(:last-child)]:!pl-7 max-sm:[&>span:not(:last-child)]:!pr-2 max-sm:[&>span:last-child]:!w-12 max-sm:[&_svg]:-rotate-45 max-sm:[&_svg]:!h-[18px] max-sm:[&_svg]:!w-[18px] [&_path]:[stroke-width:1.8] [&_svg]:h-[22px] [&_svg]:w-[22px] wide:h-14 wide:pr-14 wide:[&>span:first-child]:pl-9 wide:[&>span:last-child]:w-14">
                  Shop Peptides Now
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
