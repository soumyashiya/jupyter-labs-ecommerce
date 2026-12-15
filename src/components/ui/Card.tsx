import type { ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Reveal from './Reveal'
import Img from './Img'
import { scrollToHash } from '../SmoothScroll'

interface Props {
  image?: string
  alt?: string
  title: string
  body?: ReactNode
  /** Renders the underlined trailing link. Omit for a card that is not a link. */
  linkLabel?: string
  /** An app route ("/products") or an in-page id ("#science"). */
  to?: string
  /** Stagger index — multiplies the reveal delay so a row arrives in sequence. */
  i?: number
  className?: string
  /** Image proportion. The reference uses 1/1 for feature tiles, 4/5 for people. */
  aspectRatio?: string
  /** Extra classes for the image, e.g. a phone-only object-position for a portrait shot. */
  imageClassName?: string
}

/**
 * The hairline feature card.
 *
 * The workhorse of the reference design: a square photograph, then a 1px box
 * holding an uppercase title, a short paragraph and an underlined link. Rows of
 * three or four of these carry most of the page's middle ground.
 *
 * Separation comes entirely from the 1px rule — there is no shadow, no radius
 * and no fill. That is why the cards can sit flush against each other in a grid
 * and still read as distinct: the shared border *is* the gutter.
 *
 * The link uses the retracting underline (`link-sweep-on`): it is underlined at
 * rest and the rule withdraws on hover, which is the reference's treatment and
 * the opposite of the usual convention.
 */
export default function Card({
  image,
  alt = '',
  title,
  body,
  linkLabel,
  to,
  i = 0,
  className = '',
  aspectRatio = '1/1',
  imageClassName = '',
}: Props) {
  const inner = (
    <>
      {image && (
        <div className="relative overflow-hidden bg-section">
          <Img
            src={image}
            alt={alt}
            aspectRatio={aspectRatio}
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 46vw, 86vw"
            className={`w-full transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04] max-sm:aspect-[4/3]! ${imageClassName}`}
          />
        </div>
      )}

      <div className="flex grow flex-col border border-line p-4 sm:p-5">
        <h3 className="font-display text-[19px] uppercase leading-[1.2] text-ink sm:text-[22px]">{title}</h3>
        {body && <div className="mt-2 text-[15px] leading-[1.4] text-muted max-sm:line-clamp-3 sm:text-[16px]">{body}</div>}
        {linkLabel && (
          <span className="mt-auto pt-4 sm:pt-5">
            <span className="link-sweep-on inline-block text-[14px] uppercase leading-[1.4] text-ink">
              {linkLabel}
            </span>
          </span>
        )}
      </div>
    </>
  )

  const classes = `group flex h-full flex-col ${className}`

  return (
    <Reveal delay={i * 0.06} className="h-full">
      {to ? (
        <CardLink to={to} className={`${classes} focus-visible:outline-offset-4`}>
          {inner}
        </CardLink>
      ) : (
        <div className={classes}>{inner}</div>
      )}
    </Reveal>
  )
}

/**
 * Resolves a card's destination.
 *
 * In-page ids get a real `href` — so the card is copyable, opens in a new tab
 * and is crawlable as an internal link — with Lenis smooth scrolling layered
 * on top. Off the homepage it falls through to a normal navigation to `/#id`,
 * which Navbar's hash effect then scrolls to. Same rules as CtaLink; without
 * this a `<Link to="#science">` would be treated as a relative route and
 * navigate to a path that does not exist.
 */
function CardLink({
  to,
  className,
  children,
}: {
  to: string
  className: string
  children: ReactNode
}) {
  const navigate = useNavigate()

  if (!to.startsWith('#')) {
    return (
      <Link to={to} className={className}>
        {children}
      </Link>
    )
  }

  return (
    <a
      href={`/${to}`}
      onClick={(e) => {
        e.preventDefault()
        // Scroll if the target is on this page (homepage or /about);
        // otherwise go to the homepage copy.
        if (!document.querySelector(to)) {
          navigate(`/${to}`)
          return
        }
        scrollToHash(to)
      }}
      className={className}
    >
      {children}
    </a>
  )
}
