import { Link, useNavigate } from 'react-router-dom'
import { useId, type ReactNode } from 'react'
import { scrollToHash } from '../SmoothScroll'

type Variant = 'solid' | 'outline' | 'solid-light' | 'outline-light' | 'accent' | 'white' | 'glass'

interface Props {
  /**
   * Destination. One of:
   *   - an app route  → "/shop"        (client-side <Link>, no page reload)
   *   - an in-page id → "#about"       (Lenis smooth scroll, or route + scroll
   *                                     when the user is not on the homepage)
   *   - an external   → "https://…"    (opened in a new tab, safely)
   * There is deliberately no way to express `href="#"` — every CTA resolves to
   * a real destination.
   */
  to: string
  children: ReactNode
  variant?: Variant
  className?: string
  /** Render the divided arrow cell on the trailing edge. */
  arrow?: boolean
  /**
   * Retained for call-site compatibility. The previous design wrapped every CTA
   * in a magnetic cursor-follow; this one does not move buttons at all, so the
   * flag no longer changes anything.
   */
  plain?: boolean
  /** Glass variant only: a 48px-tall pill for tighter spots (inside an answer, a card). */
  compact?: boolean
}

/**
 * The call-to-action button.
 *
 * Reproduces the reference design's button exactly, which is more involved than
 * it looks. At rest it is a flat, square, dark block with the label on the left
 * and an arrow on the right, separated by a 1px rule. On hover the label does
 * not simply change colour — a full-size inverted panel rolls up from below
 * while the resting label rolls up and fades out, so the button flips from
 * dark-on-light to light-on-dark in one vertical motion. The arrow stays put
 * and re-colours to match whatever panel is now behind it.
 *
 * The two labels are stacked absolutely and the container clips them, which is
 * what makes the roll read as a single mechanical movement rather than two
 * elements crossfading. Both copies carry the same text, so the button's width
 * is driven by the wider of the two states and never reflows mid-transition.
 *
 * Accessibility: renders a real <a>/<Link>, so it is focusable and activates on
 * Enter with no extra key handling. The duplicated label is hidden from the
 * accessibility tree so screen readers announce the text once. The global
 * :focus-visible ring in index.css provides the visible focus state.
 */

/** Rest state → the panel that rolls in on hover. */
const VARIANTS: Record<Variant, { rest: string; roll: string; rule: string; ruleHover: string }> = {
  // Primary — the dark block. Inverts to white on hover.
  solid: {
    rest: 'btn-grad',
    roll: 'bg-[#181818] text-white',
    rule: 'border-transparent',
    ruleHover: '',
  },
  // Primary on photography — white block that inverts to dark.
  'solid-light': {
    rest: 'btn-grad',
    roll: 'bg-[#181818] text-white',
    rule: 'border-transparent',
    ruleHover: '',
  },
  // White block — for sitting ON the gradient, where the gradient button
  // would disappear into its own background.
  white: {
    rest: 'bg-white text-ink font-semibold tracking-[0.01em]',
    roll: 'bg-[#181818] text-white',
    rule: 'border-transparent',
    ruleHover: '',
  },
  // Glass pill — lavender body, purple rim, arrow in a filled purple disc.
  glass: {
    rest: 'btn-glass text-[#2e1260] font-semibold tracking-[0.06em]',
    roll: 'bg-[linear-gradient(180deg,#ffffff_0%,#f4edff_100%)] text-[#6a2fd0]',
    rule: 'border-transparent',
    ruleHover: '',
  },
  // The accent CTA. Used sparingly — one per section at most.
  accent: {
    rest: 'btn-grad',
    roll: 'bg-[#181818] text-white',
    rule: 'border-transparent',
    ruleHover: '',
  },
  // Secondary on light backgrounds — hairline box that fills with ink.
  outline: {
    rest: 'bg-transparent text-ink border border-line-strong',
    roll: 'bg-[#181818] text-white',
    rule: 'border-ink/15',
    ruleHover: 'group-hover:border-white/20',
  },
  // Secondary on photography — hairline box that fills with white.
  'outline-light': {
    rest: 'bg-transparent text-white border border-white/50',
    roll: 'bg-white text-ink',
    rule: 'border-white/30',
    ruleHover: 'group-hover:border-ink/15',
  },
}

/** Light buttons (white, outline) draw their arrow in the brand gradient so it
 *  matches the gradient buttons instead of reading as a stray black glyph. */
const GRADIENT_ARROW: Variant[] = ['white', 'outline']

function Arrow({ gradient = false }: { gradient?: boolean }) {
  const id = useId()
  return (
    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      {gradient && (
        <defs>
          <linearGradient id={id} x1="4" y1="5" x2="16" y2="15" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#ff1f6e" />
            <stop offset="1" stopColor="#7a3fe0" />
          </linearGradient>
        </defs>
      )}
      <path
        d="M4 10h12M11 5l5 5-5 5"
        stroke={gradient ? `url(#${id})` : 'currentColor'}
        strokeWidth={gradient ? 1.8 : 1.4}
        strokeLinecap="square"
      />
    </svg>
  )
}

export default function CtaLink({
  to,
  children,
  variant = 'solid',
  className = '',
  arrow = false,
  compact = false,
}: Props) {
  const navigate = useNavigate()
  const v = VARIANTS[variant]

  // h-11 (44px) and the 44px arrow cell are the reference's own measurements.
  const classes = [
    'btn-round group relative inline-flex h-11 max-sm:h-12 items-stretch overflow-hidden',
    'text-[16px] leading-none uppercase select-none',
    'transition-colors duration-300 ease-[cubic-bezier(0.165,0.84,0.44,1)]',
    v.rest,
    variant === 'glass' ? (compact ? '!h-12 !text-[14px]' : '!h-14 !text-[15px]') : '',
    arrow ? (variant === 'glass' ? 'pr-14 [&>span:not(:last-child)]:pl-7' : 'pr-11') : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const content = (
    <>
      {/* Resting label — rolls up and fades as the panel takes over. */}
      <span className="flex items-center px-6 transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.165,0.84,0.44,1)] group-hover:-translate-y-1/2 group-hover:opacity-0">
        {children}
      </span>

      {/* Hover panel — parked a full height below, rolls up to cover. */}
      <span
        aria-hidden="true"
        className={`absolute inset-0 flex translate-y-full items-center px-6 transition-transform duration-300 ease-[cubic-bezier(0.165,0.84,0.44,1)] group-hover:translate-y-0 ${v.roll}`}
      >
        {children}
      </span>

      {/* Arrow cell — sits above both panels so it never gets covered, and
          re-colours to whichever panel is currently behind it. */}
      {arrow && variant === 'glass' && (
        // Glass button: the arrow sits in its own filled purple disc.
        <span aria-hidden="true" className="absolute inset-y-0 right-1.5 z-10 grid w-11 place-items-center">
          <span className={`grid ${compact ? 'h-9 w-9' : 'h-11 w-11'} place-items-center !rounded-full bg-[linear-gradient(135deg,#ff2277_0%,#a335c9_50%,#724ce9_100%)] text-white shadow-[0_6px_14px_-6px_rgba(114,76,233,0.8),inset_0_1px_0_rgba(255,255,255,0.35)] transition-transform duration-300 ease-[cubic-bezier(0.165,0.84,0.44,1)] group-hover:scale-105 [&_svg]:transition-transform [&_svg]:duration-300 group-hover:[&_svg]:translate-x-0.5`}>
            <Arrow />
          </span>
        </span>
      )}
      {arrow && variant !== 'glass' && (
        <span
          aria-hidden="true"
          className={`absolute inset-y-0 right-0 z-10 grid w-11 place-items-center border-l transition-colors duration-300 ease-[cubic-bezier(0.165,0.84,0.44,1)] ${v.rule} ${v.ruleHover}`}
        >
          <Arrow gradient={GRADIENT_ARROW.includes(variant)} />
        </span>
      )}
    </>
  )

  const isExternal = /^https?:\/\//.test(to)
  const isHash = to.startsWith('#')

  if (isExternal) {
    return (
      <a href={to} target="_blank" rel="noopener noreferrer" className={classes}>
        {content}
      </a>
    )
  }

  if (isHash) {
    // Real href (so it is copyable, opens in a new tab, and is crawlable as an
    // internal link) with the smooth-scroll behaviour layered on top. Off the
    // homepage it falls through to a normal navigation to /#id, which Navbar's
    // hash effect then scrolls to.
    return (
      <a
        href={`/${to}`}
        onClick={(e) => {
          if (!document.querySelector(to)) {
            e.preventDefault()
            navigate(`/${to}`)
            return
          }
          e.preventDefault()
          scrollToHash(to)
        }}
        className={classes}
      >
        {content}
      </a>
    )
  }

  return (
    <Link to={to} className={classes}>
      {content}
    </Link>
  )
}
