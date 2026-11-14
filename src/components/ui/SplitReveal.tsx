import type { ElementType, ReactNode } from 'react'
import { useInView, revealClass } from '../../lib/useInView'

type Mode = 'chars' | 'words' | 'lines'

interface Props {
  children: ReactNode
  as?: ElementType
  className?: string
  /**
   * Retained for call-site compatibility. The previous implementation split the
   * heading into chars/words/lines with SplitType and staggered them; this
   * design wipes the heading as a single block, so the granularity no longer
   * has anything to select.
   */
  mode?: Mode
  /** Retained for call-site compatibility — see `mode`. */
  stagger?: number
  /** Seconds to hold before the wipe starts. */
  delay?: number
  /** Retained for call-site compatibility; this design does not blur text in. */
  blur?: boolean
  /** Retained for call-site compatibility — the trigger point is set globally. */
  start?: string
  /** Play on mount instead of waiting for the element to be scrolled to. */
  immediate?: boolean
}

/**
 * The heading reveal — the single most recognisable piece of motion in this
 * design.
 *
 * A horizontal mask grows from 0% to 120% of the element's width while the
 * text rises and fades in, so a heading reads as being *painted on from the
 * left* rather than simply fading up. The keyframes are ported from the
 * reference design's own `contentHeadingAnimation`, including the 120%
 * overshoot, which is what stops the last character from appearing to arrive
 * late on a wide heading.
 *
 * This replaces a SplitType + GSAP implementation. Splitting is not needed
 * when the whole block is masked at once, and dropping it removes a measurable
 * hazard on this page: SplitType rewrites the heading's DOM, so it had to be
 * re-run whenever the webfont swapped or a lazy section mounted, and a reveal
 * caught mid-refresh could be left invisible. A CSS mask has no such state.
 */
export default function SplitReveal({
  children,
  as: Tag = 'div',
  className = '',
  delay = 0,
  immediate = false,
}: Props) {
  const { ref, inView, instant } = useInView<HTMLElement>()
  const Component: ElementType = Tag

  const state = immediate ? 'is-in' : revealClass(inView, instant)

  return (
    <Component
      ref={ref}
      className={`reveal-heading ${state} ${className}`}
      // No delay when revealing instantly — see Reveal.
      style={delay && state === 'is-in' ? { animationDelay: `${delay}s` } : undefined}
    >
      {children}
    </Component>
  )
}
