import type { ReactNode } from 'react'
import SplitReveal from './SplitReveal'
import Reveal from './Reveal'

interface Props {
  eyebrow?: string
  title: string
  intro?: string
  align?: 'left' | 'center' | 'right'
  className?: string
  light?: boolean
  /** Tailwind margin-bottom class for the eyebrow → controls the gap before the title. */
  eyebrowGap?: string
  /**
   * Heading level to render. Defaults to h2, which is correct for the section
   * headings this component was built for. Pages that use it as their single
   * page title (e.g. /shop, /contact) pass "h1" so the document has exactly one
   * top-level heading — the visual styling is identical either way.
   */
  as?: 'h1' | 'h2'
  /**
   * Optional trailing control — a CTA, carousel arrows, a tab row. The
   * reference pairs most section headings with one of these on the opposite
   * edge, sharing a baseline with the heading rather than sitting under it.
   */
  action?: ReactNode
  /** Drop the intro below 640px, where it pushes the section past one screen. */
  hideIntroOnMobile?: boolean
}

/**
 * The section heading.
 *
 * Three stacked parts, revealed in sequence: a small muted overline, the
 * heading itself (wiped in behind a horizontal mask), then the intro copy. The
 * delays are what make it read as one deliberate movement instead of three
 * things arriving at once.
 *
 * Headings are forced to uppercase. In the reference every section title is set
 * in caps, and since the copy in this codebase is written in sentence case, the
 * transform has to come from the stylesheet rather than the content — which
 * also means the source text stays readable and correctly cased for search
 * engines and screen readers.
 */
export default function Heading({
  eyebrow,
  title,
  intro,
  align = 'left',
  className = '',
  light = false,
  // The reference sets the overline tight against the heading — a few pixels,
  // not a gap. They read as one block that way, which is the point of an
  // overline; anything looser and it floats as a separate line of text.
  eyebrowGap = 'mb-1.5',
  as = 'h2',
  action,
  hideIntroOnMobile = false,
}: Props) {
  const center = align === 'center'
  const right = align === 'right'

  const block = (
    <div className={center ? 'mx-auto max-w-2xl text-center' : right ? 'ml-auto max-w-2xl text-right' : 'max-w-2xl'}>
      {eyebrow && (
        <Reveal>
          <p className={`eyebrow ${eyebrowGap} ${light ? '!text-white/70' : ''}`}>{eyebrow}</p>
        </Reveal>
      )}

      <SplitReveal
        as={as}
        delay={eyebrow ? 0.08 : 0}
        className={`type-section font-display uppercase ${light ? 'text-white' : 'text-ink'}`}
      >
        {title}
      </SplitReveal>

      {intro && (
        <Reveal delay={0.16} className={hideIntroOnMobile ? 'max-sm:hidden' : ''}>
          <p
            className={`type-sub mt-2 max-w-2xl text-pretty ${light ? 'text-white/75' : 'text-muted'} ${
              center ? 'mx-auto' : right ? 'ml-auto' : ''
            }`}
          >
            {intro}
          </p>
        </Reveal>
      )}
    </div>
  )

  // With an action the heading becomes a split row: text left, control right,
  // aligned to the bottom so the control sits on the heading's baseline rather
  // than floating against the top of a multi-line title.
  // With an action the heading becomes a split row: text left, control right.
  // Aligned to the *top*, not the baseline — the reference lines its buttons and
  // tab rows up with the heading's first line, so a two- or three-line title
  // grows downward past a control that stays put.
  if (action) {
    return (
      <div className={`flex flex-col gap-4 sm:gap-6 sm:flex-row sm:items-start sm:justify-between ${className}`}>
        {block}
        <Reveal delay={0.24} className="shrink-0">
          {action}
        </Reveal>
      </div>
    )
  }

  return <div className={className}>{block}</div>
}
