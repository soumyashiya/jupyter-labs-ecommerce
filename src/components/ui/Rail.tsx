import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  /** Tailwind width classes applied to every slide. */
  slideClass?: string
  className?: string
  /** Hide the progress track + arrows (e.g. a rail that is purely decorative). */
  controls?: boolean
  /** Accessible name for the scrollable region. */
  label?: string
}

/**
 * The edge-bleed carousel.
 *
 * Content starts on the page grid — lined up with the section heading above it
 * — and then runs off the right edge of the viewport rather than stopping at a
 * container boundary. That asymmetry is the single most characteristic layout
 * move in the reference design: it signals "there is more here" without needing
 * a visible affordance, and it is why the page never feels boxed in.
 *
 * The alignment is handled by `.rail-x` in index.css, which reproduces the
 * container's centring margin so the first slide and the heading share a
 * vertical line at every viewport width, including past the 1420px cap.
 *
 * Below the rail sits a hairline progress track and a pair of square arrows.
 * The track is a real scroll indicator driven by scroll position, not a slide
 * counter, so it stays honest when slides are partially visible or when the
 * user flicks the rail on a touchpad.
 */
export default function Rail({
  children,
  slideClass = 'w-[78vw] sm:w-[46vw] lg:w-[31%] xl:w-[24%]',
  className = '',
  controls = true,
  label = 'Carousel',
}: Props) {
  const scroller = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  const [atStart, setAtStart] = useState(true)
  const [atEnd, setAtEnd] = useState(false)
  const [overflows, setOverflows] = useState(false)

  const measure = useCallback(() => {
    const el = scroller.current
    if (!el) return
    const max = el.scrollWidth - el.clientWidth
    setOverflows(max > 1)
    // A rail that does not overflow has no meaningful progress; report it as
    // complete so the track renders full rather than as an empty sliver.
    setProgress(max > 1 ? el.scrollLeft / max : 1)
    setAtStart(el.scrollLeft <= 1)
    setAtEnd(el.scrollLeft >= max - 1)
  }, [])

  useEffect(() => {
    const el = scroller.current
    if (!el) return
    measure()
    el.addEventListener('scroll', measure, { passive: true })

    // The rail's own width and its content's width both change on resize, and
    // lazily-loaded images change scrollWidth after mount, so a one-off
    // measurement goes stale. ResizeObserver catches both cases.
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    for (const child of Array.from(el.children)) ro.observe(child)

    return () => {
      el.removeEventListener('scroll', measure)
      ro.disconnect()
    }
  }, [measure])

  /** Steps by one slide width, falling back to 80% of the viewport. */
  const step = (dir: 1 | -1) => {
    const el = scroller.current
    if (!el) return
    const first = el.firstElementChild as HTMLElement | null
    const by = first ? first.getBoundingClientRect().width + 16 : el.clientWidth * 0.8
    el.scrollBy({ left: dir * by, behavior: 'smooth' })
  }

  return (
    <div className={className}>
      <div
        ref={scroller}
        role="region"
        aria-label={label}
        tabIndex={0}
        className="rail-x no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-1"
      >
        {Array.isArray(children)
          ? children.map((child, i) => (
              <div key={i} className={`shrink-0 snap-start ${slideClass}`}>
                {child}
              </div>
            ))
          : children}
      </div>

      {controls && overflows && (
        <div className="container-x mt-8 flex items-center gap-6">
          {/* Progress track — a hairline with a solid ink fill. */}
          <div className="h-px grow bg-line-strong" aria-hidden="true">
            <div
              className="h-px bg-ink transition-[width] duration-200 ease-out"
              style={{ width: `${Math.max(8, progress * 100)}%` }}
            />
          </div>

          <div className="flex shrink-0">
            <button
              type="button"
              onClick={() => step(-1)}
              disabled={atStart}
              aria-label="Previous"
              className="grid h-11 w-11 place-items-center !rounded-[10px] bg-[linear-gradient(90deg,rgba(255,34,119,0.8)_0%,rgba(114,76,233,0.8)_100%)] text-white transition-opacity duration-200 disabled:opacity-25"
            >
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M16 10H4M9 5l-5 5 5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              disabled={atEnd}
              aria-label="Next"
              className="ml-1.5 grid h-11 w-11 place-items-center !rounded-[10px] bg-[linear-gradient(90deg,rgba(255,34,119,0.8)_0%,rgba(114,76,233,0.8)_100%)] text-white transition-opacity duration-200 disabled:opacity-25"
            >
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M4 10h12M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
