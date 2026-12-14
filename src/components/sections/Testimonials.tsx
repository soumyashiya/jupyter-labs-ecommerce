import Heading from '../ui/Heading'
import Rail from '../ui/Rail'
import Reveal from '../ui/Reveal'
import Img from '../ui/Img'
import { TESTIMONIALS } from '../../lib/content'

type T = (typeof TESTIMONIALS)[number]

/**
 * "From the bench" — customer quotes on an edge-bleed rail.
 *
 * Replaces two counter-scrolling marquees. A marquee reads as decoration: the
 * text is always moving, so nobody can finish a quote without chasing it, and
 * pausing on hover only helps a visitor who has already worked out that hover
 * is what stops it. The reference design puts testimonials on the same rail it
 * uses for products — the reader moves the content, not the other way round.
 *
 * Each portrait was previously hidden until hover and used as a background
 * wash. Here it is simply the top of the card, which is both the reference's
 * layout and the obvious one: a face attached to a quote is evidence, not
 * texture.
 */
export default function Testimonials() {
  return (
    <section id="testimonials" className="section-pad relative overflow-hidden bg-bg">
      <div className="container-x">
        <Heading
          eyebrow="From The Bench"
          title={'Why labs choose Jupyter Labs.'}
          hideIntroOnMobile
          intro="Buyers, analytical chemists and QA teams on what it is like to order from us."
        />
      </div>

      <Rail
        className="mt-6 sm:mt-12"
        label="Customer testimonials"
        slideClass="w-[64vw] sm:w-[46vw] lg:w-[31%] xl:w-[24%]"
      >
        {TESTIMONIALS.map((t, i) => (
          <Quote key={t.name} t={t} i={i} />
        ))}
      </Rail>
    </section>
  )
}

function Quote({ t, i }: { t: T; i: number }) {
  return (
    <Reveal delay={i * 0.06} className="h-full">
      <figure className="flex h-full flex-col">
        <Img
          src={t.image}
          alt={`${t.name}, ${t.role}`}
          aspectRatio="3/4"
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 64vw"
          className="w-full max-sm:aspect-square!"
        />

        {/* No box. The reference leaves testimonials unboxed — the photograph
            is the card's edge, and the quote reads as a caption under it. */}
        <div className="mt-4 flex grow flex-col">
          <div className="flex gap-0.5 text-accent" aria-label="Rated 5 out of 5">
            {Array.from({ length: 5 }).map((_, n) => (
              <svg key={n} width="13" height="13" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="M10 1l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.8 4.8 17.1l1-5.8L1.5 7.2l5.9-.9L10 1z" />
              </svg>
            ))}
          </div>

          <blockquote className="mt-3 font-display text-[15px] uppercase leading-[1.35] text-ink sm:text-[16px]">
            “{t.quote}”
          </blockquote>

          <figcaption className="mt-auto pt-3 text-[14px] leading-[1.4] text-muted">
            {t.name} · {t.role}
          </figcaption>
        </div>
      </figure>
    </Reveal>
  )
}
