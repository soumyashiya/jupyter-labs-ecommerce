import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { useGSAP } from '@gsap/react'
import { gsap, ScrollTrigger } from '../../lib/gsap'
import Heading from '../ui/Heading'
import { RESEARCH_AREAS } from '../../lib/content'
import { responsive } from '../../lib/responsiveImage'
import { useReducedMotion } from '../../lib/useReducedMotion'

/**
 * Research-area discovery grid — a visitor can enter the catalogue by scientific
 * focus rather than by individual compound.
 *
 * This renders as its own route (/research, reached from Learn → Research Areas)
 * rather than as a homepage band, so `variant="page"` is the normal case: it
 * owns the document's h1 and leaves the top padding to the page, whose <main>
 * already clears the fixed header. `variant="section"` keeps the original
 * in-page behaviour (h2 + section-pad) for reuse inside a longer page.
 *
 * Content (names, copy, art, destinations) lives in lib/content.ts so the Shop
 * mega-menu renders the same five areas. Only the layout lives here, indexed to
 * match that list.
 *
 * Motion is GSAP/ScrollTrigger, matching the heading (SplitReveal) and the rest
 * of the scroll work on this page. Nothing here pins.
 */
const LAYOUT = [
  {
    sizes: '(min-width: 1024px) 58vw, 100vw',
    // Spans: 1 column on mobile, feature card full-width on tablet, 7/12 on desktop.
    span: 'sm:col-span-2 lg:col-span-7',
    // Pairs with Cellular on the desktop row, so both share the taller height.
    height: 'h-[19rem] xs:h-[23rem] sm:h-[26rem] lg:h-[30rem] xl:h-[33rem]',
    // The feature card drifts furthest — depth reads as a difference in rate.
    depth: 9,
  },
  {
    sizes: '(min-width: 1024px) 38vw, (min-width: 640px) 50vw, 100vw',
    span: 'lg:col-span-5',
    height: 'h-[17rem] xs:h-[20rem] sm:h-[22rem] lg:h-[30rem] xl:h-[33rem]',
    depth: 6,
  },
  {
    sizes: '(min-width: 1024px) 31vw, (min-width: 640px) 50vw, 100vw',
    span: 'lg:col-span-4',
    height: 'h-[17rem] xs:h-[20rem] sm:h-[22rem] lg:h-[22rem] xl:h-[24rem]',
    depth: 5,
  },
  {
    sizes: '(min-width: 1024px) 31vw, (min-width: 640px) 50vw, 100vw',
    span: 'lg:col-span-4',
    height: 'h-[17rem] xs:h-[20rem] sm:h-[22rem] lg:h-[22rem] xl:h-[24rem]',
    depth: 7,
  },
  {
    sizes: '(min-width: 1024px) 31vw, (min-width: 640px) 50vw, 100vw',
    span: 'lg:col-span-4',
    height: 'h-[17rem] xs:h-[20rem] sm:h-[22rem] lg:h-[22rem] xl:h-[24rem]',
    depth: 5,
  },
] as const

const AREAS = RESEARCH_AREAS.map((a, i) => ({ ...a, ...LAYOUT[i] }))

/**
 * The wipe's corner radius, which has to match the card's own.
 *
 * Zero, like every other radius in this design. It cannot be dropped from the
 * clip-path entirely without changing it: GSAP is animating the `inset(…)`
 * string, and both the start and end values must have the same shape for it to
 * interpolate, so the `round 0px` term stays and simply resolves square.
 *
 * This value also has to be set here rather than inherited: a clip-path is an
 * inline style, which outranks the unlayered zero-radius reset in index.css.
 */
const CARD_RADIUS = '0px'

interface Props {
  /**
   * 'page'    — standalone route: renders the h1, no top padding (the page's
   *             <main> already offsets the fixed header).
   * 'section' — band inside a longer page: h2 and symmetric section padding.
   */
  variant?: 'page' | 'section'
}

export default function ResearchAreas({ variant = 'page' }: Props = {}) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const isPage = variant === 'page'

  useGSAP(
    () => {
      if (reduced || !ref.current) return

      const cards = gsap.utils.toArray<HTMLElement>('.area-card')

      // Entrance: a letterbox wipe that opens as each card arrives, rather than
      // a plain fade. The hidden state is set here in JS, never in markup, so
      // the cards still render if this never runs.
      gsap.set(cards, {
        yPercent: 7,
        opacity: 0,
        clipPath: `inset(14% 8% 14% 8% round ${CARD_RADIUS})`,
      })

      const batch = ScrollTrigger.batch(cards, {
        start: 'top 88%',
        once: true,
        onEnter: (group) =>
          gsap.to(group, {
            yPercent: 0,
            opacity: 1,
            clipPath: `inset(0% 0% 0% 0% round ${CARD_RADIUS})`,
            duration: 1.25,
            ease: 'power3.out',
            stagger: 0.12,
            overwrite: true,
          }),
      })

      // Only let a clip run while its card is on screen. Two autoplaying videos
      // decoding continuously down the whole page is wasted battery for art the
      // visitor cannot see.
      const videos = gsap.utils.toArray<HTMLVideoElement>('.area-video')
      const playback = videos.map((v) =>
        ScrollTrigger.create({
          trigger: v,
          start: 'top bottom',
          end: 'bottom top',
          onToggle: (self) => {
            if (self.isActive) void v.play().catch(() => {})
            else v.pause()
          },
        }),
      )

      // Per-card drift at its own rate. A single shared transform moved the whole
      // grid as one flat plane; separate rates are what give the set depth.
      const drifts = cards.map((card, i) =>
        gsap.fromTo(
          card.querySelector('.area-art'),
          { yPercent: -(LAYOUT[i]?.depth ?? 6) / 2 },
          {
            yPercent: (LAYOUT[i]?.depth ?? 6) / 2,
            ease: 'none',
            scrollTrigger: {
              trigger: card,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
              invalidateOnRefresh: true,
            },
          },
        ),
      )

      return () => {
        batch.forEach((t) => t.kill())
        playback.forEach((t) => t.kill())
        drifts.forEach((t) => {
          t.scrollTrigger?.kill()
          t.kill()
        })
      }
    },
    // revertOnUpdate so that if the preference flips at runtime, the hidden
    // state this effect applied is cleared rather than stranded on the cards.
    { scope: ref, dependencies: [reduced], revertOnUpdate: true },
  )

  return (
    <section
      id="research"
      className={`relative bg-bg ${isPage ? 'pb-[clamp(3.5rem,1.9rem+5vw,7.5rem)]' : 'section-pad'}`}
    >
      <div className="container-x">
        <Heading
          as={isPage ? 'h1' : 'h2'}
          eyebrow="Research Areas"
          title="Explore Research"
          hideIntroOnMobile
          intro="Explore our research materials by scientific focus and research area."
        />

        <div ref={ref} className="m-rail mt-6 grid gap-5 sm:mt-12 sm:grid-cols-2 lg:mt-14 lg:grid-cols-12 lg:gap-6">
          {AREAS.map((a) => (
            <div key={a.name} className={`area-card ${a.span}`}>
              <Link
                to={a.href}
                aria-label={`${a.name} — explore research`}
                className={`group relative block w-full overflow-hidden rounded-[var(--radius-xl2)] border border-line bg-bg transition-[transform,box-shadow,border-color] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:border-ink/30 max-sm:!h-[23rem] ${a.height}`}
              >
                {/* Art layer. Scaled past the frame so the drift never exposes an
                    edge, and so the hover zoom has room to run. */}
                <span className="area-art absolute inset-0 block scale-[1.08] overflow-hidden">
                  {'video' in a && a.video && !reduced ? (
                    // The still stays the poster, so the card paints immediately
                    // and never shows a blank frame while the clip loads.
                    <video
                      className="area-video h-full w-full object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.07]"
                      poster={a.img}
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="none"
                      aria-hidden="true"
                      tabIndex={-1}
                    >
                      <source src={`${a.video}.webm`} type="video/webm" />
                      <source src={`${a.video}.mp4`} type="video/mp4" />
                    </video>
                  ) : (
                    <img
                      src={a.img}
                      {...responsive(a.img, a.sizes)}
                      alt={a.alt}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.07]"
                    />
                  )}
                </span>

                {/* Scrim. The art is deliberately pale and airy, so this is
                    anchored to the bottom rather than washed over the whole card
                    — the copy gets its contrast floor while the top of each image
                    stays bright and legible as artwork. Taller on phones, where
                    the copy wraps to more lines and rides higher up the card. */}
                <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[88%] bg-gradient-to-t from-ink/94 from-30% via-ink/52 via-62% to-transparent sm:h-[68%] sm:via-ink/45 sm:via-60%" />

                {/* Teal wash on hover — the same accent the rest of the page uses
                    to signal an interactive surface. */}
                <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[88%] bg-gradient-to-t from-ink/40 via-ink/10 to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100 sm:h-[68%]" />

                <span className="pointer-events-none absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-accent transition-transform duration-700 ease-out group-hover:scale-x-100" />

                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 lg:p-7">
                  <h3 className="font-display text-xl font-medium leading-[1.15] text-bg lg:text-2xl">
                    {a.name}
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-[1.5] text-bg/80 text-pretty max-sm:line-clamp-3">{a.desc}</p>

                  <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-bg">
                    Explore Research
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 16 16"
                      fill="none"
                      aria-hidden="true"
                      className="transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5"
                    >
                      <path
                        d="M1 8h14M9 2l6 6-6 6"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>

                  <span className="mt-4 block h-px w-full origin-left scale-x-0 bg-accent/80 transition-transform duration-700 ease-out group-hover:scale-x-100" />
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
