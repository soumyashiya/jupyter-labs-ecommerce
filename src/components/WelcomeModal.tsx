import { useEffect, useRef, useState, type TouchEvent } from 'react'
import { useLocation } from 'react-router-dom'
import CtaLink from './ui/CtaLink'
import { responsive } from '../lib/responsiveImage'
import { isQuietRoute } from '../lib/quietRoute'

/** Already on disk for the "Dosed" pillar — same file, no second download. */
const IMG = '/images/alluvi/alluvi-cjc-1295-dosed.webp'
/** Phone banner — landscape, so it shows whole in a 16:9 frame. Also used by the Science section. */
const IMG_PHONE = '/images/alluvi/alluvi-glow-ghk-cu-discover.webp'

/**
 * Set once the modal has been shown, so it does not reappear while the visitor
 * moves around the site.
 *
 * `sessionStorage`, not `localStorage`: the notice is what the site says when
 * you arrive, so it should greet every new visit rather than being spent once
 * and never seen again. A session ends when the tab closes, so a returning
 * visitor gets it again tomorrow but is not nagged between pages today.
 *
 * To show it on every page load instead, drop the two storage calls below.
 */
const SEEN_KEY = 'jl:welcome-seen'

/** How long to let the page settle before interrupting it. */
const DELAY_MS = 2600
/**
 * On a phone the sheet arrives almost straight away — just after the ~1s intro
 * curtain lifts. A phone visitor scrolls past the hero within a couple of
 * seconds, so the desktop delay meant it landed mid-scroll.
 */
const PHONE_DELAY_MS = 1300
const isPhone = () => window.matchMedia("(max-width: 767.98px)").matches

/**
 * Routes where a popup would be hostile: a visitor part-way through paying,
 * signing in or tracking an order is mid-task, and this has nothing to do with
 * the task. The homepage, the catalogue and the editorial pages are fair game.
 */
const QUIET_ROUTES = [
  '/cart',
  '/checkout',
  '/payment-capture',
  '/signin',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/track',
  '/orders',
]

const MARKS = ['Genuine Alluvi batches', 'Janoshik verified'] as const

function Tick() {
  return (
    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
      <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.2" />
      <path d="M5 8.2l2 2L11 6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * The welcome modal — the authorised-reseller notice, once per visitor.
 *
 * The first thing a visitor to a peptide site wants to know is whether the
 * goods are genuine, so that is what the one interruption this site allows
 * itself is spent on: the partnership, the batch verification, and a route
 * into both. Everything it claims is claimed elsewhere on the site too.
 *
 * It waits ~2.6s rather than appearing on load. Arriving over the hero before
 * a visitor has seen the page is what makes these things feel like an ambush;
 * arriving after they have started reading reads as an offer.
 *
 * Accessibility: a real dialog — labelled, modal, focus moved in on open and
 * returned to the previously focused element on close, Escape closes, and the
 * backdrop is a button rather than a div with a click handler. Lenis is
 * stopped while it is open so the page behind cannot be scrolled.
 */
export default function WelcomeModal() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  // Phone sheet state: `settled` once it has risen, `closing` while it slides out.
  const [settled, setSettled] = useState(false)
  const [closing, setClosing] = useState(false)
  const [dragging, setDragging] = useState(false)
  const panelRef = useRef<HTMLDivElement>(null)
  const returnTo = useRef<Element | null>(null)
  const drag = useRef<{ y0: number; dy: number } | null>(null)
  const closingRef = useRef(false)

  /** Close — on a phone the sheet slides out first; elsewhere it goes at once. */
  const close = () => {
    const animate =
      isPhone() && !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!animate) {
      setOpen(false)
      return
    }
    if (closingRef.current) return
    closingRef.current = true
    setClosing(true)
    window.setTimeout(() => {
      closingRef.current = false
      setOpen(false)
      setClosing(false)
      setSettled(false)
      panelRef.current?.style.removeProperty('--ws-drag')
    }, 340)
  }

  // Swipe down to dismiss (phone only, and only from the top of the sheet's scroll).
  const setDrag = (px: number) => panelRef.current?.style.setProperty('--ws-drag', `${px}px`)
  const onTouchStart = (e: TouchEvent) => {
    if (!settled || closing || !isPhone()) return
    if ((panelRef.current?.scrollTop ?? 0) > 0) return
    if ((e.target as HTMLElement).closest('a,button')) return
    drag.current = { y0: e.touches[0].clientY, dy: 0 }
  }
  const onTouchMove = (e: TouchEvent) => {
    if (!drag.current) return
    const dy = e.touches[0].clientY - drag.current.y0
    drag.current.dy = dy
    if (dy <= 0) {
      setDrag(0)
      return
    }
    if (!dragging) setDragging(true)
    setDrag(dy)
  }
  const onTouchEnd = () => {
    const d = drag.current
    drag.current = null
    setDragging(false)
    if (!d) return
    if (d.dy > 110) close()
    else setDrag(0)
  }

  // Arm the timer once, on the first page the visitor lands on.
  useEffect(() => {
    if (QUIET_ROUTES.some((r) => pathname.startsWith(r))) return
    try {
      if (sessionStorage.getItem(SEEN_KEY)) return
      // Clears the flag left by the earlier once-per-visitor build, which
      // would otherwise keep the modal hidden on browsers that saw it then.
      localStorage.removeItem(SEEN_KEY)
    } catch {
      // Private mode with storage disabled: show it, just don't remember.
    }

    const t = setTimeout(() => {
      // Checked here rather than above: the 404 page marks itself quiet from
      // its own mount effect, which runs after this one arms the timer. By the
      // time the timer fires the flag is settled. Returning without setting
      // SEEN_KEY matches what a QUIET_ROUTES landing already does.
      if (isQuietRoute()) return
      returnTo.current = document.activeElement
      setOpen(true)
      try {
        sessionStorage.setItem(SEEN_KEY, '1')
      } catch {
        /* nothing to do */
      }
    }, isPhone() ? PHONE_DELAY_MS : DELAY_MS)

    return () => clearTimeout(t)
    // Deliberately mount-only: the timer belongs to the session, not the route.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!open) return

    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis
    lenis?.stop()
    document.body.style.overflow = 'hidden'
    // Focus the panel, not the close button: moving focus to a control paints
    // a focus ring on open, which reads as a pressed button rather than as a
    // dialog arriving. Tab from here still lands on the close button first.
    panelRef.current?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close()
    }
    window.addEventListener('keydown', onKey)

    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      lenis?.start()
      ;(returnTo.current as HTMLElement | null)?.focus?.()
    }
  }, [open])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[95] flex items-center justify-center p-3 min-[400px]:p-4 max-md:items-end max-md:!p-0 sm:p-6">
      {/* The scrim is a button so it is reachable and announced, rather than a
          div that only a mouse can use. */}
      <button
        type="button"
        aria-label="Close"
        tabIndex={-1}
        onClick={close}
        className={`ws-scrim absolute inset-0 h-full w-full cursor-default bg-ink/75 motion-safe:animate-[fade-in_300ms_ease-out] max-md:bg-[#120a1f]/70 max-md:backdrop-blur-[3px] ${closing ? 'is-closing' : ''}`}
      />

      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-title"
        /* The panel takes focus on open so the dialog is where the keyboard
           is, but it is not an interactive element — the global accent ring
           around the whole modal would read as a selection, not a focus. */
        onAnimationEnd={(e) => {
          if (e.target === e.currentTarget && isPhone()) setSettled(true)
        }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchEnd}
        className={`ws-sheet ${settled ? 'is-settled' : ''} ${dragging ? 'is-dragging' : ''} ${closing ? 'is-closing' : ''} no-scrollbar relative grid max-h-[calc(100svh-1.5rem)] w-full max-w-[56rem] overflow-y-auto overscroll-contain border border-white/10 bg-ink text-white focus:outline-none shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)] motion-safe:animate-[modal-in_520ms_cubic-bezier(0.16,1,0.3,1)] max-md:max-w-[26rem] md:max-h-[92svh] md:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] md:border-0 max-md:max-h-[92svh] max-md:max-w-none max-md:!rounded-t-[26px] max-md:border-x-0 max-md:border-b-0 max-md:border-white/15 max-md:pb-[env(safe-area-inset-bottom)] max-md:shadow-[0_-24px_60px_-20px_rgba(0,0,0,0.7)]`}
      >

        {/* Photograph. Beside the copy from sm up; on a phone it is a short
            16:9 banner over the copy, so the dialog still fits one screen. */}
        {/* Phone: a landscape shot of the same range (GLOW carton and pen on
            the table), shown whole at its own 16:9 — the portrait desktop
            photograph cannot fit a phone-width banner without losing either
            her face or the product. */}
        <div className="relative max-md:aspect-video md:aspect-auto">
          {/* Grab handle — tells a phone visitor the sheet can be swiped away. */}
          <span aria-hidden="true" className="absolute left-1/2 top-2.5 z-10 h-1 w-10 -translate-x-1/2 !rounded-full bg-white/70 shadow-[0_1px_4px_rgba(0,0,0,0.35)] md:hidden" />
          <img
            src={IMG_PHONE}
            {...responsive(IMG_PHONE, '26rem')}
            alt="A researcher reading at a café table beside an ALLUVI GLOW carton and pre-filled pen"
            className="absolute inset-0 h-full w-full object-cover md:hidden"
          />
          <img
            src={IMG}
            {...responsive(IMG, '24rem')}
            alt="A researcher with an ALLUVI CJC-1295 carton and pre-filled pen"
            className="absolute inset-0 h-full w-full object-cover object-center max-md:hidden"
          />
          {/* The photograph dissolves into the panel rather than meeting it on
              a hard edge — the one soft join in an otherwise square design. */}
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-b from-transparent to-ink md:inset-x-auto md:inset-y-0 md:right-0 md:h-auto md:w-1/3 md:bg-gradient-to-r"
          />
        </div>

        <div className="ws-copy px-5 pb-4 pt-4 md:p-8 lg:p-10">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-accent" />
            <p className="text-[13px] uppercase leading-none tracking-[0.08em] text-accent">
              Official partner<span className="md:hidden"> · Alluvi®</span>
            </p>
          </div>

          <p className="mt-4 font-display text-[20px] uppercase leading-none text-white max-md:hidden md:mt-5 md:text-[22px]">
            Alluvi<span className="align-super text-[11px]">®</span> Healthcare
          </p>

          <h2
            id="welcome-title"
            className="type-section mt-3 max-w-[20ch] font-display uppercase leading-[1.1] text-white max-md:mt-2.5 max-md:max-w-none max-md:text-[23px] max-md:text-balance max-[359px]:text-[21px] md:mt-4"
          >
            Authorised reseller of Alluvi Healthcare peptide pens.
          </h2>

          <p className="mt-4 max-w-md text-[15px] leading-[1.55] text-white/75 text-pretty max-md:hidden">
            Every pen on this site is a genuine Alluvi Healthcare kit, supplied through our
            authorised partnership, batch-verified by Janoshik Analytical and shipped sealed and
            cold.
          </p>

          <ul className="mt-3.5 flex flex-wrap gap-x-4 gap-y-1.5 md:mt-6 md:gap-x-2 md:gap-y-2">
            {MARKS.map((m) => (
              <li
                key={m}
                className="flex items-center gap-1.5 text-[11px] uppercase md:gap-2 md:border md:border-white/25 leading-none text-white/85 md:px-3 md:py-2 md:text-[13px]"
              >
                <Tick />
                {m}
              </li>
            ))}
          </ul>

          {/* One row from sm up: the column is ~400px, so the labels' side
              padding is tightened to fit both buttons side by side. On a
              phone the two are stacked full width — side by side they would
              not fit, and wrapping left them ragged. */}
          {/* Following either link closes the dialog — otherwise "Verify a batch"
              scrolls the page underneath while the dialog stays on top. */}
          <div
            onClickCapture={(e) => {
              if ((e.target as HTMLElement).closest('a')) setOpen(false)
            }}
            className="mt-4 flex flex-col gap-2 md:mt-7 md:flex-row md:flex-wrap md:items-center lg:flex-nowrap"
          >
            <CtaLink
              to="/products"
              variant="glass"
              compact
              arrow
              className="shrink-0 whitespace-nowrap max-md:hidden !text-[13px] !tracking-[0.04em] [&>span:not(:last-child)]:!pl-4 [&>span:not(:last-child)]:!pr-2"
            >
              Shop the range
            </CtaLink>
            <CtaLink
              to="#verify"
              variant="outline-light"
              arrow
              className="!h-12 shrink-0 whitespace-nowrap !pr-10 !text-[13px] font-semibold tracking-[0.01em] max-md:hidden [&>span:not(:last-child)]:!px-4 [&>span:last-child]:!w-10 [&>span:last-child]:!border-transparent [&>span:last-child]:transition-colors hover:[&>span:last-child]:text-ink"
            >
              Verify a batch
            </CtaLink>
            {/* Phone: the two actions side by side at equal size — the white
                glass pill for the main one — and a quiet way out beneath. */}
            <div className="grid grid-cols-2 gap-2 md:hidden">
              <CtaLink to="/products" variant="glass" compact className="w-full whitespace-nowrap !text-[13px] [&>span]:w-full [&>span]:justify-center [&>span]:px-2">
                Shop range
              </CtaLink>
              <CtaLink to="#verify" variant="outline-light" className="!h-12 w-full whitespace-nowrap !text-[13px] font-semibold tracking-[0.02em] [&>span]:w-full [&>span]:justify-center [&>span]:px-2">
                Verify batch
              </CtaLink>
            </div>
            <button
              type="button"
              onClick={close}
              className="mx-auto h-10 px-4 text-[13px] uppercase text-white/60 transition-colors hover:text-white md:hidden"
            >
              Not now
            </button>
          </div>

          <p className="mt-1 text-center text-[10.5px] uppercase md:mt-7 md:text-left md:text-[12px] leading-[1.5] tracking-[0.04em] text-white/45">
            For research use only — not for human or veterinary use.
          </p>
        </div>

        <button
          type="button"
          onClick={close}
          aria-label="Close"
          className="is-round absolute right-3 top-3 grid h-10 w-10 place-items-center border border-white/30 bg-ink/70 text-white transition-colors hover:border-white"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
            <path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </div>
  )
}
