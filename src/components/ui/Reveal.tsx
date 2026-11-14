import type { ReactNode } from 'react'
import { useInView, revealClass } from '../../lib/useInView'

interface Props {
  children: ReactNode
  className?: string
  /** Seconds to hold before the rise starts — used to stagger siblings. */
  delay?: number
  /** Retained for call-site compatibility; the rise distance is fixed at 20px. */
  y?: number
  /** Retained for call-site compatibility; this design does not blur content in. */
  blur?: boolean
  /** Retained for call-site compatibility; reveals always play once. */
  once?: boolean
}

/**
 * The content reveal — a 20px rise and fade on an ease-out-expo curve.
 *
 * Everything that is not a heading uses this: overlines, body copy, buttons,
 * cards. Siblings are staggered by passing increasing `delay` values, which is
 * how the reference sequences an overline → heading → paragraph → button block
 * rather than animating the whole group as one lump.
 *
 * Deliberately plainer than what it replaces. The previous version faded in
 * from a 10px blur, and blur is both expensive to composite and wrong for this
 * design — the reference never blurs text, it only ever moves and fades it.
 */
export default function Reveal({ children, className = '', delay = 0 }: Props) {
  const { ref, inView, instant } = useInView<HTMLDivElement>()

  return (
    <div
      ref={ref}
      className={`reveal-rise ${revealClass(inView, instant)} ${className}`}
      // No delay when revealing instantly — a stagger on something that is not
      // animating is just a pause before content appears.
      style={delay && !instant ? { animationDelay: `${delay}s` } : undefined}
    >
      {children}
    </div>
  )
}
