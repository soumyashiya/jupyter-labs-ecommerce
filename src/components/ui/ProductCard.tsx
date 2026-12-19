import { Link } from 'react-router-dom'
import Reveal from './Reveal'
import Img from './Img'
import { PRODUCTS } from '../../lib/content'
import { formatPrice } from '../../lib/CartContext'

type Product = (typeof PRODUCTS)[number]

/**
 * The product card.
 *
 * Image on top, then the name and price on one row with the tagline beneath —
 * set directly on the page with no box around it.
 *
 * The missing border is deliberate and specific. The reference design boxes
 * only two things: feature cards that end in a "read more", and category tiles
 * that end in an arrow. Product cards, testimonials and process steps are left
 * unboxed, so a rule always means "there is an action at the end of this".
 * Drawing one here would make the price look clickable and flatten that
 * distinction everywhere else.
 *
 * Name and price share a baseline rather than stacking, which is what lets a
 * row of cards be scanned down the right-hand edge for price alone.
 *
 * The only motion is a slow push-in on the photograph — no lift, no shadow.
 */
export default function ProductCard({ p, i, boxed = false }: { p: Product; i: number; boxed?: boolean }) {
  return (
    <Reveal delay={i * 0.06} className="h-full">
      <Link
        to={`/products/${p.slug}`}
        className="group flex h-full flex-col focus-visible:outline-offset-4"
      >
        {/* Photograph. `overflow-hidden` on the frame is what lets the image
            push in on hover without growing the card. */}
        <div className="relative overflow-hidden bg-section">
          <Img
            src={p.image}
            alt={p.name}
            aspectRatio="1/1"
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 78vw"
            className="w-full transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
          />

          {/* Second shot, stacked on the first and cross-faded in on hover —
              the same push-in runs underneath, so the swap reads as one move
              rather than two. It is decorative: the packshot above already
              names the product, and a device without hover never sees this,
              so it carries no alt text and is hidden from assistive tech.
              `fallback` is transparent so the frame shows the first image, not
              a grey plate, while this one decodes. */}
          {p.hover && (
            <span className="pointer-events-none absolute inset-0 block opacity-0 transition-opacity [@media(hover:none)]:hidden duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:opacity-100">
              <Img
                src={p.hover}
                alt=""
                fallback="transparent"
                reveal="none"
                sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 78vw"
                className="h-full w-full transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
              />
            </span>
          )}
        </div>

        {/* Name + price on one line, tagline under. The price is `shrink-0` and
            the name wraps, so a long compound name pushes down rather than
            squeezing the figure onto two lines. */}
        <div
          className={
            boxed
              ? 'flex grow flex-col border border-t-0 border-line bg-white px-4 pb-4 pt-4 transition-[border-color,box-shadow] duration-300 group-hover:border-[#cdb8f6] group-hover:shadow-[0_16px_32px_-20px_rgba(114,76,233,0.45)] sm:px-5 sm:pb-5'
              : 'contents'
          }
        >
        <div className={`${boxed ? '' : 'mt-4 '}flex items-start justify-between gap-4 max-[359px]:flex-wrap max-[359px]:gap-1`}>
          <h3 className="font-display text-[22px] uppercase leading-[1.2] text-ink">{p.name}</h3>
          <span className="shrink-0 text-[16px] leading-[1.3] text-ink">
            {formatPrice(p.price, p.currency)}
          </span>
        </div>
        <p className="mt-1.5 text-[15px] leading-[1.4] text-muted">{p.tagline}</p>
        <p className={`mt-2 text-[14px] leading-[1.4] ${boxed ? 'font-medium text-[#8246d9]' : 'text-faint'}`}>{p.stat}</p>
        </div>
      </Link>
    </Reveal>
  )
}
