import { useLayoutEffect } from 'react'

/**
 * Site-wide image reveal.
 *
 * Mounted once at the root. Every <img> on every route — including ones added
 * later by lazy routes, menus and modals — is wiped up from its bottom edge
 * and faded in the first time it scrolls into view and has decoded.
 *
 * Done in the DOM rather than per component so that no raw <img> can be
 * forgotten. The state lives in a `data-reveal` attribute that index.css
 * styles:
 *   pending → hidden, waiting to enter the viewport and finish loading
 *   in      → transitioning to fully shown
 *   done    → no reveal styles at all, so the image's own transitions (hover
 *             zooms, gallery fades) and filters are untouched afterwards
 *
 * Opted out (never touched):
 *   - `data-reveal` already set — the Img component sets "off" because it has
 *     its own reveal
 *   - fetchpriority="high" — the LCP image must paint immediately
 *   - anything inside [data-no-reveal]
 *   - everything, when the visitor prefers reduced motion
 */

const STAGGER_MS = 70
const MAX_STAGGER = 5
const FALLBACK_MS = 1800

function shouldReveal(img: HTMLImageElement) {
  if (img.hasAttribute('data-reveal')) return false
  if (img.getAttribute('fetchpriority') === 'high') return false
  if (img.closest('[data-no-reveal]')) return false
  return true
}

function finish(img: HTMLImageElement) {
  img.setAttribute('data-reveal', 'done')
  img.style.animationDelay = ''
}

function show(img: HTMLImageElement, delay: number) {
  img.style.animationDelay = delay ? `${delay}ms` : ''
  img.setAttribute('data-reveal', 'in')
  const onEnd = (e: AnimationEvent) => {
    if (e.animationName !== 'img-wipe') return
    done()
  }
  const done = () => {
    window.clearTimeout(timer)
    img.removeEventListener('animationend', onEnd)
    finish(img)
  }
  const timer = window.setTimeout(done, FALLBACK_MS + delay)
  img.addEventListener('animationend', onEnd)
}

/**
 * Touch screens only: start lazy images two screens early. Safari's built-in
 * lazy loading waits until an image is nearly on screen, so on mobile data a
 * flick always outran it.
 */
function usePreloadAhead() {
  useLayoutEffect(() => {
    if (!window.matchMedia('(hover: none)').matches) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue
          ;(e.target as HTMLImageElement).loading = 'eager'
          io.unobserve(e.target)
        }
      },
      { rootMargin: '200% 0px' },
    )
    const watch = (root: ParentNode) =>
      root.querySelectorAll('img[loading="lazy"]').forEach((img) => io.observe(img))
    watch(document)
    const mo = new MutationObserver((records) => {
      for (const r of records)
        r.addedNodes.forEach((n) => {
          if (!(n instanceof Element)) return
          if (n.matches('img[loading="lazy"]')) io.observe(n)
          watch(n)
        })
    })
    mo.observe(document.body, { childList: true, subtree: true })
    return () => {
      mo.disconnect()
      io.disconnect()
    }
  }, [])
}

export default function ImageReveal() {
  usePreloadAhead()

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const io = new IntersectionObserver(
      (entries) => {
        let batch = 0
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const img = entry.target as HTMLImageElement
          io.unobserve(img)
          const delay = Math.min(batch++, MAX_STAGGER) * STAGGER_MS
          if (img.complete) {
            show(img, delay)
          } else {
            // Reveal on load or error — never leave a failed image hidden.
            const go = () => show(img, 0)
            img.addEventListener('load', go, { once: true })
            img.addEventListener('error', go, { once: true })
          }
        }
      },
      { rootMargin: window.matchMedia('(max-width: 1023.98px)').matches ? '0px 0px 15% 0px' : '0px 0px -8% 0px' },
    )

    const register = (root: ParentNode) => {
      const imgs =
        root instanceof HTMLImageElement ? [root] : Array.from(root.querySelectorAll('img'))
      for (const img of imgs) {
        if (!shouldReveal(img)) continue
        img.setAttribute('data-reveal', 'pending')
        io.observe(img)
      }
    }

    register(document.body)

    // MutationObserver callbacks run as microtasks, before the next paint, so
    // a newly mounted image is hidden before it is ever drawn.
    const mo = new MutationObserver((records) => {
      for (const r of records) {
        r.addedNodes.forEach((n) => {
          if (n instanceof Element) register(n)
        })
      }
    })
    mo.observe(document.body, { childList: true, subtree: true })

    return () => {
      mo.disconnect()
      io.disconnect()
      // Release anything still waiting, so a remount (StrictMode runs effects
      // twice in dev) can pick it up again instead of leaving it hidden.
      document.querySelectorAll('img[data-reveal="pending"]').forEach((img) => {
        img.removeAttribute('data-reveal')
      })
    }
  }, [])

  return null
}
