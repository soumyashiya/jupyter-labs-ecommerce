import { useCallback, useEffect, useState, type ReactNode, type RefObject } from 'react'

interface Props {
  /** The `m-rail` row these controls drive. */
  target: RefObject<HTMLElement | null>
  className?: string
  /** Shown on the left in place of the progress track (e.g. a Shop All link). */
  leading?: ReactNode
}

/**
 * Progress track + previous / next squares for a phone swipe row (`.m-rail`).
 *
 * A copy of the controls the Rail carousel puts under the featured products —
 * hairline track on the left, two 44px ink squares on the right with the
 * unavailable direction faded — so every swipe row on a phone ends the same
 * way. Hidden from sm up, where `.m-rail` is a plain grid with nothing to
 * scroll.
 */
export default function RailArrows({ target, className = '', leading }: Props) {
  const [progress, setProgress] = useState(0)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)

  const measure = useCallback(() => {
    const el = target.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setProgress(max > 1 ? el.scrollLeft / max : 1)
    setAtStart(el.scrollLeft <= 1)
    setAtEnd(max <= 1 || el.scrollLeft >= max - 1)
  }, [target])

  useEffect(() => {
    const el = target.current
    if (!el) return
    measure()
    el.addEventListener('scroll', measure, { passive: true })
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => {
      el.removeEventListener('scroll', measure)
      ro.disconnect()
    }
  }, [target, measure])

  /** One card per press: the first card's width plus the 0.75rem row gap. */
  const step = (dir: 1 | -1) => {
    const el = target.current
    if (!el) return
    const first = el.firstElementChild as HTMLElement | null
    const by = first ? first.getBoundingClientRect().width + 12 : el.clientWidth * 0.8
    el.scrollBy({ left: dir * by, behavior: 'smooth' })
  }

  const btn =
    'grid h-11 w-11 place-items-center !rounded-[10px] bg-[linear-gradient(90deg,rgba(255,34,119,0.8)_0%,rgba(114,76,233,0.8)_100%)] text-white transition-opacity duration-200 disabled:opacity-25'

  return (
    <div className={`flex items-center gap-6 sm:hidden ${className}`}>
      {leading ? (
        <div className="min-w-0 grow">{leading}</div>
      ) : (
        <div className="h-px grow bg-line-strong" aria-hidden="true">
          <div
            className="h-px bg-ink transition-[width] duration-200 ease-out"
            style={{ width: `${Math.max(8, progress * 100)}%` }}
          />
        </div>
      )}
      <div className="flex shrink-0">
        <button type="button" onClick={() => step(-1)} disabled={atStart} aria-label="Previous" className={btn}>
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M16 10H4M9 5l-5 5 5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
          </svg>
        </button>
        <button type="button" onClick={() => step(1)} disabled={atEnd} aria-label="Next" className={`ml-1.5 ${btn}`}>
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
            <path d="M4 10h12M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
          </svg>
        </button>
      </div>
    </div>
  )
}
