import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import CtaLink from './ui/CtaLink'
import { responsive } from '../lib/responsiveImage'
import { isQuietRoute } from '../lib/quietRoute'

/** Already on disk for the "Dosed" pillar — same file, no second download. */
const IMG = '/images/alluvi/alluvi-cjc-1295-dosed.webp'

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
const isPhone = () => window.matchMedia('(max-width: 639.98px)').matches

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
  const panelRef = useRef<HTMLDivElement>(null)
  const returnTo = useRef<Element | null>(null)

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
      if (e.key === 'Escape') setOpen(false)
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
    <div className="fixed inset-0 z-[95] flex items-end justify-center sm:items-center sm:p-6">
      {/* The scrim is a button so it is reachable and announced, rather than a
          div that only a mouse can use. */}
      <button
        type="button"
        aria-label="Close"
        tabIndex={-1}
        onClick={() => setOpen(false)}
        className="absolute inset-0 h-full w-full cursor-default bg-ink/75 motion-safe:animate-[fade-in_300ms_ease-out]"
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
        className="no-scrollbar relative grid max-h-[90svh] w-full max-w-[56rem] overflow-y-auto overscroll-contain bg-ink text-white focus:outline-none shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)] motion-safe:animate-[sheet-up_480ms_cubic-bezier(0.16,1,0.3,1)] sm:max-h-[92svh] sm:grid-cols-[0.85fr_1fr] sm:motion-safe:animate-[modal-in_520ms_cubic-bezier(0.16,1,0.3,1)]"
      >
        {/* Phone: a bottom sheet, so it carries the sheet's grab handle. Purely
            visual; the close button and the scrim do the closing. */}
        <span
          aria-hidden="true"
          className="absolute left-1/2 top-2.5 z-10 h-1 w-10 -translate-x-1/2 bg-white/60 sm:hidden"
        />

        {/* Photograph. Beside the copy from sm up; on a phone it is a short
            16:9 banner over the copy, so the dialog still fits one screen. */}
        <div className="relative aspect-[2/1] sm:aspect-auto">
          <img
            src={IMG}
            {...responsive(IMG, '(min-width: 640px) 24rem, 92vw')}
            alt="A researcher with an ALLUVI CJC-1295 carton and pre-filled pen"
            className="absolute inset-0 h-full w-full object-cover object-[50%_22%] sm:object-center"
          />
          {/* The photograph dissolves into the panel rather than meeting it on
              a hard edge — the one soft join in an otherwise square design. */}
          <span
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-b from-transparent to-ink sm:inset-x-auto sm:inset-y-0 sm:right-0 sm:h-auto sm:w-1/3 sm:bg-gradient-to-r"
          />
        </div>

        <div className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-1 sm:p-8 lg:p-10">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-accent" />
            <p className="text-[13px] uppercase leading-none tracking-[0.08em] text-accent">
              Official partner
            </p>
          </div>

          <p className="mt-4 font-display text-[20px] uppercase leading-none text-white sm:mt-5 sm:text-[22px]">
            Alluvi<span className="align-super text-[11px]">®</span> Healthcare
          </p>

          <h2
            id="welcome-title"
            className="type-section mt-3 max-w-[20ch] sm:mt-4 font-display uppercase leading-[1.1] text-white"
          >
            Authorised reseller of Alluvi Healthcare peptide pens.
          </h2>

          <p className="mt-4 max-w-md text-[15px] leading-[1.55] text-white/75 text-pretty max-sm:hidden">
            Every pen on this site is a genuine Alluvi Healthcare kit, supplied through our
            authorised partnership, batch-verified by Janoshik Analytical and shipped sealed and
            cold.
          </p>

          <ul className="mt-4 flex flex-wrap gap-2 sm:mt-6">
            {MARKS.map((m) => (
              <li
                key={m}
                className="flex items-center gap-2 border border-white/25 px-2.5 py-1.5 text-[12px] uppercase leading-none text-white/85 sm:px-3 sm:py-2 sm:text-[13px]"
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
          <div className="mt-5 flex flex-col gap-2 sm:mt-7 sm:flex-row sm:flex-nowrap sm:items-center">
            <CtaLink
              to="/products"
              variant="accent"
              arrow
              className="shrink-0 whitespace-nowrap max-sm:w-full [&>span:not(:last-child)]:px-4"
            >
              Shop the range
            </CtaLink>
            <CtaLink
              to="#verify"
              variant="outline-light"
              className="shrink-0 whitespace-nowrap max-sm:w-full [&>span]:px-4"
            >
              Verify a batch
            </CtaLink>
            {/* Phone: the sheet's plain way out, under the two actions. */}
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="h-10 text-[13px] uppercase text-white/60 underline-offset-4 hover:text-white hover:underline sm:hidden"
            >
              Continue browsing
            </button>
          </div>

          <p className="mt-3 text-center text-[11px] uppercase sm:mt-7 sm:text-left sm:text-[12px] leading-[1.5] tracking-[0.04em] text-white/45">
            For research use only — not for human or veterinary use.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setOpen(false)}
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
