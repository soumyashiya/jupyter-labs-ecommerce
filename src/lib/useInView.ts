import { useEffect, useRef, useState } from 'react'

/**
 * Drives the reveal system: reports when an element should become visible, and
 * whether it should animate getting there.
 *
 * Reveals are CSS animations rather than JS tweens — every effect is a keyframe
 * in index.css and all this hook does is add the class that starts it. That
 * keeps them off the main thread and makes `prefers-reduced-motion` a pure CSS
 * concern.
 *
 * ── Why this is more than one IntersectionObserver ──
 *
 * The resting state is `opacity: 0`, so anything that fails to be revealed is
 * *invisible content*. That makes the edge cases matter far more than the
 * animation does, and an IntersectionObserver alone does not cover them:
 *
 *   An observer only fires when the intersection ratio *crosses* a threshold.
 *   An element that goes from entirely below the viewport to entirely above it
 *   between two sampled frames never crosses anything — the ratio reads 0 both
 *   times — so no callback ever runs and it stays invisible permanently. This
 *   is not theoretical: a fast flick, a scrollbar drag, an anchor jump or
 *   browser scroll restoration all do it, and it was reproducible here by
 *   stepping the page in viewport-sized jumps.
 *
 * So there are two mechanisms:
 *
 *   1. The observer, which handles the normal case and triggers the animation.
 *   2. A shared sweep on scroll-end, which catches anything that was jumped
 *      past and reveals it without animating.
 *
 * The sweep runs once the page has been still for a moment rather than on
 * every scroll event, because it measures elements and a forced layout on
 * every frame of a scroll would be exactly the wrong trade.
 */

/** Elements waiting to be revealed, shared across every instance of the hook. */
const pending = new Set<{ el: Element; reveal: () => void }>()
let idleTimer: ReturnType<typeof setTimeout> | undefined
let listening = false

function sweep() {
  for (const entry of Array.from(pending)) {
    // Entirely above the fold: it has been scrolled past without the observer
    // ever seeing it intersect.
    if (entry.el.getBoundingClientRect().bottom <= 0) {
      pending.delete(entry)
      entry.reveal()
    }
  }
  if (pending.size === 0) stopListening()
}

function onScroll() {
  clearTimeout(idleTimer)
  idleTimer = setTimeout(sweep, 150)
}

function startListening() {
  if (listening) return
  listening = true
  window.addEventListener('scroll', onScroll, { passive: true })
}

function stopListening() {
  if (!listening) return
  listening = false
  window.removeEventListener('scroll', onScroll)
  clearTimeout(idleTimer)
}

export function useInView<T extends HTMLElement = HTMLElement>(
  options?: { rootMargin?: string; threshold?: number },
) {
  const ref = useRef<T>(null)
  const [state, setState] = useState<{ inView: boolean; instant: boolean }>({
    inView: false,
    instant: false,
  })

  useEffect(() => {
    const el = ref.current
    if (!el) return

    // No IntersectionObserver (or SSR/jsdom): show the content rather than
    // leaving it permanently invisible.
    if (typeof IntersectionObserver === 'undefined') {
      setState({ inView: true, instant: true })
      return
    }

    // Revealed without animating. Used whenever the element is outside the
    // viewport at the moment it is revealed — Chrome does not advance
    // animations on elements far off-screen, so one started there would sit at
    // frame zero, which with `opacity: 0` means invisible content.
    const entry = { el, reveal: () => setState({ inView: true, instant: true }) }
    pending.add(entry)
    startListening()

    const done = () => {
      pending.delete(entry)
      if (pending.size === 0) stopListening()
      io.disconnect() // reveals play once; nothing re-arms them
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            setState({ inView: true, instant: false })
            done()
            return
          }
          // Already above the fold the first time we see it — a reload
          // restored mid-page, or a deep link landed below this point.
          if (e.boundingClientRect.bottom <= 0) {
            entry.reveal()
            done()
            return
          }
        }
      },
      {
        // Pulls the trigger point up from the very bottom edge so content
        // starts animating slightly before it is scrolled to, rather than
        // popping once it is already on screen.
        // Phones and tablets start it just below the fold instead: a flick
        // covers a whole screen before a late trigger has faded anything in,
        // which reads as a blank section.
        rootMargin:
          options?.rootMargin ??
          (window.matchMedia('(max-width: 1023.98px)').matches ? '0px 0px 15% 0px' : '0px 0px -12% 0px'),
        threshold: options?.threshold ?? 0,
      },
    )

    io.observe(el)

    return () => {
      pending.delete(entry)
      if (pending.size === 0) stopListening()
      io.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options?.rootMargin, options?.threshold])

  return { ref, inView: state.inView, instant: state.instant }
}

/** The class pair every reveal component applies. */
export function revealClass(inView: boolean, instant: boolean) {
  if (!inView) return ''
  return instant ? 'is-shown' : 'is-in'
}
