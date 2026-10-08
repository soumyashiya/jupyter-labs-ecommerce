import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { NAV, PRODUCTS, RESEARCH_AREAS, type NavItem } from '../lib/content'
import { responsive } from '../lib/responsiveImage'
import { scrollToHash } from './SmoothScroll'
import { useCart } from '../lib/CartContext'
import { useAuth } from '../lib/AuthContext'

const MENU_EASE = [0.16, 1, 0.3, 1] as const

/** Grace period before a hovered panel closes, so the pointer can cross the gap
 *  between a trigger and its panel without the menu snapping shut. */
const CLOSE_DELAY = 140

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [accountOpen, setAccountOpen] = useState(false)
  /** Label of the open desktop sub-navigation panel, or null. */
  const [menu, setMenu] = useState<string | null>(null)
  /** Label of the expanded mobile accordion, or null. */
  const [mobileSection, setMobileSection] = useState<string | null>(null)
  const accountRef = useRef<HTMLDivElement>(null)
  const headerRef = useRef<HTMLElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const location = useLocation()
  const navigate = useNavigate()
  const { count } = useCart()
  const { isAuthenticated, user, logout } = useAuth()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const cancelClose = useCallback(() => {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    closeTimer.current = null
  }, [])

  const openMenu = useCallback(
    (label: string) => {
      cancelClose()
      setMenu(label)
    },
    [cancelClose],
  )

  const scheduleClose = useCallback(() => {
    cancelClose()
    closeTimer.current = setTimeout(() => setMenu(null), CLOSE_DELAY)
  }, [cancelClose])

  useEffect(() => cancelClose, [cancelClose])

  // Lock background scroll while the fullscreen menu is open. The page scroller
  // is Lenis (on <html>), so pause it; also lock body as a reduced-motion fallback.
  useEffect(() => {
    if (!open) return
    const lenis = (window as unknown as { __lenis?: { stop: () => void; start: () => void } }).__lenis
    lenis?.stop()
    const prevBody = document.body.style.overflow
    const prevHtml = document.documentElement.style.overflow
    document.body.style.overflow = 'hidden'
    document.documentElement.style.overflow = 'hidden'
    return () => {
      lenis?.start()
      document.body.style.overflow = prevBody
      document.documentElement.style.overflow = prevHtml
    }
  }, [open])

  // Close on Escape. The desktop panel returns focus to its trigger so keyboard
  // users are not dropped at the top of the document.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (menu) {
        const trigger = headerRef.current?.querySelector<HTMLButtonElement>(
          `[data-menu-trigger="${CSS.escape(menu)}"]`,
        )
        setMenu(null)
        trigger?.focus()
      }
      setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menu])

  // A click-opened panel has no pointer to leave, so it needs an outside click.
  useEffect(() => {
    if (!menu) return
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setMenu(null)
    }
    window.addEventListener('pointerdown', onPointerDown)
    return () => window.removeEventListener('pointerdown', onPointerDown)
  }, [menu])

  // Close the desktop account dropdown on outside click.
  useEffect(() => {
    if (!accountOpen) return
    const onPointerDown = (e: PointerEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setAccountOpen(false)
      }
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setAccountOpen(false)
    window.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKey)
    }
  }, [accountOpen])

  // Close every menu whenever the route changes.
  useEffect(() => {
    setAccountOpen(false)
    setMenu(null)
    setMobileSection(null)
  }, [location.pathname])

  // Scroll to the hash target after route changes (e.g. tapping "About" in the
  // mobile menu while on /cart navigates to /#about — without this, the page
  // would mount at the top and ignore the hash). Also handles deep links like
  // /#products. Delay lets the home page DOM mount + Lenis attach first.
  useEffect(() => {
    if (location.pathname !== '/' || !location.hash) return
    const id = setTimeout(() => scrollToHash(location.hash), 120)
    return () => clearTimeout(id)
  }, [location.pathname, location.hash])

  function go(e: React.MouseEvent, href: string) {
    e.preventDefault()
    const wasOpen = open
    setOpen(false)
    setMenu(null)
    // NAV entries that aren't '#section' are real app routes (e.g. /contact) —
    // navigate client-side rather than trying to scroll to a nonexistent anchor.
    if (!href.startsWith('#')) {
      navigate(href)
      return
    }
    if (location.pathname !== '/') {
      navigate('/' + href)
      return
    }
    // When the mobile menu was open, the `open` effect's cleanup restarts
    // Lenis on the next render. Defer so the scroll lands on a running engine.
    if (wasOpen) {
      setTimeout(() => scrollToHash(href), 60)
    } else {
      scrollToHash(href)
    }
  }

  const solid = scrolled || open || menu !== null || location.pathname !== '/'

  return (
    <>
      <motion.header
        ref={headerRef}
        initial={{ y: -90, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.15, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        onMouseLeave={scheduleClose}
        className="fixed inset-x-0 top-0 z-[80]"
      >
        {/* Full-bleed frosted bar (sits behind the width-capped content). */}
        <div
          className={`pointer-events-none absolute inset-0 -z-10 transition-opacity duration-500 ${
            solid ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="glass h-full w-full" />
        </div>

        <div
          className={`container-x flex items-center justify-between transition-all duration-500 ${
            scrolled ? 'py-3' : 'py-5'
          }`}
        >
          <Link to="/" className="group inline-flex items-center gap-2.5 font-display text-ink">
            <span
              className="relative text-2xl font-semibold lowercase tracking-[-0.05em]"
              style={{ fontFeatureSettings: '"ss01", "cv01"' }}
            >
              <span className="italic text-accent-dark transition-colors duration-500 group-hover:text-accent">j</span>
              upyter
              <span className="absolute -bottom-1 left-0 h-[2px] w-[0.45em] origin-left scale-x-0 bg-accent-dark transition-transform duration-500 group-hover:scale-x-100" />
            </span>
            <span className="h-5 w-px bg-accent-dark/40 transition-colors duration-500 group-hover:bg-accent" />
            <span className="text-[0.7rem] uppercase tracking-[0.34em] text-accent-dark transition-colors duration-500 group-hover:text-accent">
              Labs
            </span>
          </Link>

          {/* Desktop nav starts at lg, not md: at 768 the wordmark, four nav
              items and three utility controls collide — "Why Us" and the CTA
              both wrapped to two lines. Tablets get the overlay menu, which has
              the same sub-navigation as accordions. */}
          <nav className="hidden items-center gap-9 lg:flex">
            {NAV.map((n) =>
              n.panel ? (
                <div
                  key={n.label}
                  className="relative"
                  onMouseEnter={() => openMenu(n.label)}
                >
                  <button
                    type="button"
                    data-menu-trigger={n.label}
                    aria-haspopup="true"
                    aria-expanded={menu === n.label}
                    onClick={() => (menu === n.label ? setMenu(null) : openMenu(n.label))}
                    className={`group relative inline-flex items-center text-sm tracking-wide transition-colors ${
                      menu === n.label ? 'text-ink' : 'text-ink/75 hover:text-ink'
                    }`}
                  >
                    {n.label}
                    <span
                      className={`absolute -bottom-1 left-0 h-px bg-accent-dark transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        menu === n.label ? 'w-full' : 'w-0 group-hover:w-full'
                      }`}
                    />
                  </button>
                </div>
              ) : (
                <a
                  key={n.href}
                  href={n.href}
                  onClick={(e) => go(e, n.href!)}
                  onMouseEnter={scheduleClose}
                  className="group relative text-sm tracking-wide text-ink/75 transition-colors hover:text-ink"
                >
                  {n.label}
                  <span className="absolute -bottom-1 left-0 h-px w-0 bg-accent-dark transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:w-full" />
                </a>
              ),
            )}
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <div ref={accountRef} className="relative">
              {isAuthenticated ? (
                <button
                  type="button"
                  aria-label={`Account — ${user?.name?.split(' ')[0] || 'researcher'}`}
                  title={`Signed in as ${user?.name?.split(' ')[0] || 'researcher'}`}
                  aria-haspopup="menu"
                  aria-expanded={accountOpen}
                  onClick={() => setAccountOpen((v) => !v)}
                  className="relative grid h-10 w-10 place-items-center rounded-full border border-line bg-card text-ink transition-all hover:border-accent-dark/40 hover:text-accent-dark"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
                  </svg>
                  <span
                    aria-hidden="true"
                    className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-accent-dark ring-2 ring-bg"
                  />
                </button>
              ) : (
                <Link
                  to="/signin"
                  aria-label="Sign in"
                  title="Sign in"
                  className="relative grid h-10 w-10 place-items-center rounded-full border border-line bg-card text-ink transition-all hover:border-accent-dark/40 hover:text-accent-dark"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
                  </svg>
                </Link>
              )}

              <AnimatePresence>
                {accountOpen && isAuthenticated && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: -8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8, scale: 0.97 }}
                    transition={{ duration: 0.18, ease: MENU_EASE }}
                    className="glass absolute right-0 top-[calc(100%+0.6rem)] z-[90] w-56 overflow-hidden rounded-2xl border border-line py-1.5 shadow-lg"
                  >
                    <div className="border-b border-line px-4 py-2.5 text-sm text-muted">
                      Signed in as <span className="text-ink">{user?.name?.split(' ')[0] || 'researcher'}</span>
                    </div>
                    <Link
                      to="/orders"
                      role="menuitem"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink transition-colors hover:bg-card"
                    >
                      My orders
                    </Link>
                    <Link
                      to="/track"
                      role="menuitem"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink transition-colors hover:bg-card"
                    >
                      Track order
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setAccountOpen(false)
                        logout()
                        navigate('/signin')
                      }}
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-ink transition-colors hover:bg-card"
                    >
                      Sign out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Link
              to="/cart"
              aria-label={`Cart (${count} items)`}
              className="relative grid h-10 w-10 place-items-center rounded-full border border-line bg-card text-ink transition-all hover:border-accent-dark/40 hover:text-accent-dark"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.5L21 8H6" />
                <circle cx="9" cy="20" r="1.5" />
                <circle cx="18" cy="20" r="1.5" />
              </svg>
              {count > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-accent-dark px-1 text-[0.65rem] font-semibold text-bg">
                  {count}
                </span>
              )}
            </Link>

            <button
              aria-label="Menu"
              onClick={() => setOpen((v) => !v)}
              className="relative z-50 flex h-11 w-11 flex-col items-center justify-center gap-1.5 lg:hidden"
            >
              <span className={`h-px w-6 bg-ink transition-all ${open ? 'translate-y-[3px] rotate-45' : ''}`} />
              <span className={`h-px w-6 bg-ink transition-all ${open ? '-translate-y-[3px] -rotate-45' : ''}`} />
            </button>
          </div>
        </div>

        {/* ───── Full-bleed mega panels (desktop) ───── */}
        <AnimatePresence>
          {NAV.filter((n) => n.panel).map(
            (n) =>
              menu === n.label && (
                <motion.div
                  key={n.label}
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.28, ease: MENU_EASE }}
                  onMouseEnter={cancelClose}
                  className="absolute inset-x-0 top-full hidden border-b border-line bg-bg/98 shadow-[0_40px_80px_-40px_rgba(15,118,110,0.35)] backdrop-blur-xl lg:block"
                >
                  {n.panel === 'columns' ? (
                    <div className="container-x grid gap-10 py-9 lg:grid-cols-12">
                      {/* Link columns — one per group, sitting beside the card.
                          Column count follows the data so adding or removing a
                          group never leaves a hole in the row. */}
                      <div
                        className={`grid gap-8 ${n.featured ? 'lg:col-span-8' : 'lg:col-span-12'}`}
                        style={{
                          gridTemplateColumns: `repeat(${n.columns?.length || 1}, minmax(0, 1fr))`,
                        }}
                      >
                        {n.columns?.map((col) => (
                          <div key={col.title}>
                            <p className="eyebrow mb-3.5">{col.title}</p>
                            <ul className="space-y-0.5">
                              {col.links.map((l) => (
                                <li key={l.href}>
                                  <SubLink label={l.label} href={l.href} onNavigate={go} />
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>

                      {n.featured && (
                        <Link
                          to={n.featured.href}
                          onClick={() => setMenu(null)}
                          className="group relative block h-56 overflow-hidden rounded-[var(--radius-xl2)] border border-line transition-all duration-500 hover:-translate-y-0.5 hover:border-accent-dark/30 hover:shadow-[0_32px_64px_-28px_rgba(15,118,110,0.4)] lg:col-span-4 lg:h-full lg:min-h-[14rem]"
                        >
                          <img
                            src={n.featured.img}
                            {...responsive(n.featured.img, '(min-width: 1024px) 32vw, 100vw')}
                            /* Decorative: the card's own label and description
                               carry the link's accessible name. A described alt
                               here would be read instead of "Inside Jupyter Labs". */
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
                          />
                          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[82%] bg-gradient-to-t from-ink/92 from-25% via-ink/45 via-65% to-transparent" />
                          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[82%] bg-gradient-to-t from-accent-dark/40 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                          <span className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-bg/90 text-ink transition-all duration-500 group-hover:bg-accent-dark group-hover:text-bg">
                            <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                              <path d="M1 7h11M8 2.5 12.5 7 8 11.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </span>
                          <span className="absolute inset-x-0 bottom-0 p-5">
                            <span className="block font-display text-lg font-medium leading-[1.2] text-bg">
                              {n.featured.label}
                            </span>
                            <span className="mt-1.5 block text-xs leading-[1.45] text-bg/80">{n.featured.desc}</span>
                          </span>
                        </Link>
                      )}
                    </div>
                  ) : (
                  <div className="container-x py-9">
                    <p className="eyebrow mb-4">Shop by Research Area</p>
                    <div className="grid grid-cols-5 gap-4">
                      {RESEARCH_AREAS.map((a) => (
                        <Link
                          key={a.name}
                          to={a.href}
                          onClick={() => setMenu(null)}
                          className="group relative block h-36 overflow-hidden rounded-2xl border border-line transition-all duration-500 hover:-translate-y-0.5 hover:border-accent-dark/30 hover:shadow-[0_24px_48px_-24px_rgba(15,118,110,0.4)] xl:h-40"
                        >
                          <img
                            src={a.img}
                            {...responsive(a.img, '(min-width: 1280px) 16vw, 20vw')}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.07]"
                          />
                          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[78%] bg-gradient-to-t from-ink/92 from-25% via-ink/45 via-65% to-transparent" />
                          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[78%] bg-gradient-to-t from-accent-dark/40 to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                          <span className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-full bg-bg/90 text-ink transition-all duration-500 group-hover:bg-accent-dark group-hover:text-bg">
                            <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                              <path d="M1 7h11M8 2.5 12.5 7 8 11.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          </span>
                          <span className="absolute inset-x-0 bottom-0 p-4 font-display text-sm font-medium leading-[1.2] text-bg">
                            {a.name}
                          </span>
                        </Link>
                      ))}
                    </div>

                    <div className="mt-8 grid gap-8 border-t border-line pt-7 lg:grid-cols-12">
                      <div className="lg:col-span-8">
                        <p className="eyebrow mb-3.5">Shop by Compound</p>
                        <ul className="grid grid-cols-2 gap-x-8 gap-y-0.5 xl:grid-cols-3">
                          {PRODUCTS.map((p) => (
                            <li key={p.id}>
                              <Link
                                to={`/products/${p.slug}`}
                                onClick={() => setMenu(null)}
                                className="group block rounded-lg py-1.5 transition-colors"
                              >
                                <span className="block text-sm leading-[1.3] text-ink/85 transition-colors group-hover:text-accent-dark">
                                  {p.name}
                                </span>
                                <span className="block text-[0.7rem] leading-[1.3] text-muted">
                                  {p.tagline.split(' · ')[0]}
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="lg:col-span-4 lg:border-l lg:border-line lg:pl-8">
                        <p className="eyebrow mb-3.5">Full Catalogue</p>
                        <p className="text-sm leading-[1.5] text-muted">
                          Every compound HPLC-verified, independently tested and documented to the lot.
                        </p>
                        <Link
                          to={n.href!}
                          onClick={() => setMenu(null)}
                          className="group mt-4 inline-flex items-center gap-2 rounded-full bg-accent-dark px-5 py-2.5 text-sm text-bg transition-colors hover:bg-accent"
                        >
                          Shop All
                          <span className="transition-transform duration-500 group-hover:translate-x-1">→</span>
                        </Link>
                        <Link
                          to="/compound-finder"
                          onClick={() => setMenu(null)}
                          className="mt-4 block text-sm text-accent-dark underline underline-offset-4 transition-colors hover:text-accent"
                        >
                          Not sure which one? Find your compound
                        </Link>
                      </div>
                    </div>
                  </div>
                  )}
                </motion.div>
              ),
          )}
        </AnimatePresence>
      </motion.header>

      {/* ───── Premium fullscreen overlay menu (mobile) ───── */}
      <AnimatePresence>
        {open && (
          <motion.div
            key="overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease: MENU_EASE }}
            className="fixed inset-0 z-[70] flex flex-col overflow-y-auto overscroll-contain bg-bg/98 backdrop-blur-2xl lg:hidden"
          >
            <div className="grain pointer-events-none fixed inset-0 opacity-30" />
            <div className="pointer-events-none fixed -right-24 top-10 h-80 w-80 rounded-full bg-accent/15 blur-[120px]" />
            <div className="pointer-events-none fixed -left-24 bottom-10 h-80 w-80 rounded-full bg-sand/30 blur-[120px]" />

            <nav className="container-x relative flex min-h-full flex-col pb-[max(2rem,env(safe-area-inset-bottom))] pt-24">
              <div className="my-auto flex w-full flex-col gap-1">
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1, ease: MENU_EASE }}
                  className="eyebrow mb-6"
                >
                  Menu
                </motion.p>

                {NAV.map((n, i) => (
                  <motion.div
                    key={n.label}
                    initial={{ opacity: 0, y: 34 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.14 + i * 0.07, ease: MENU_EASE }}
                  >
                    {n.panel ? (
                      <>
                        <button
                          type="button"
                          aria-expanded={mobileSection === n.label}
                          onClick={() => setMobileSection((v) => (v === n.label ? null : n.label))}
                          className="group flex w-full items-center justify-between border-b border-line py-3.5 text-left font-display text-[clamp(1.85rem,10vw,3rem)] font-light leading-[1.1] tracking-[-0.02em] text-ink"
                        >
                          {n.label}
                          <span
                            className={`text-2xl text-accent-dark transition-transform duration-400 ${
                              mobileSection === n.label ? 'rotate-45' : ''
                            }`}
                          >
                            +
                          </span>
                        </button>

                        <AnimatePresence initial={false}>
                          {mobileSection === n.label && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.38, ease: MENU_EASE }}
                              className="overflow-hidden"
                            >
                              <div className="space-y-5 py-4">
                                {n.panel === 'catalogue' ? (
                                  <>
                                    <MobileGroup
                                      title="Research Areas"
                                      links={RESEARCH_AREAS.map((a) => ({ label: a.name, href: a.href }))}
                                      onNavigate={go}
                                    />
                                    <MobileGroup
                                      title="Compounds"
                                      links={PRODUCTS.map((p) => ({
                                        label: p.name,
                                        href: `/products/${p.slug}`,
                                      }))}
                                      onNavigate={go}
                                    />
                                    <Link
                                      to={n.href!}
                                      onClick={() => setOpen(false)}
                                      className="inline-flex items-center gap-2 text-sm font-medium text-accent-dark"
                                    >
                                      Shop All →
                                    </Link>
                                    <Link
                                      to="/compound-finder"
                                      onClick={() => setOpen(false)}
                                      className="inline-flex items-center gap-2 text-sm text-muted underline underline-offset-4"
                                    >
                                      Find your compound
                                    </Link>
                                  </>
                                ) : (
                                  n.columns?.map((col) => (
                                    <MobileGroup
                                      key={col.title}
                                      title={col.title}
                                      links={col.links}
                                      onNavigate={go}
                                    />
                                  ))
                                )}
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </>
                    ) : (
                      <a
                        href={n.href}
                        onClick={(e) => go(e, n.href!)}
                        className="group flex items-center justify-between border-b border-line py-3.5 font-display text-[clamp(1.85rem,10vw,3rem)] font-light leading-[1.1] tracking-[-0.02em] text-ink"
                      >
                        {n.label}
                        <span className="text-2xl text-accent-dark opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                          →
                        </span>
                      </a>
                    )}
                  </motion.div>
                ))}

                <motion.div
                  initial={{ opacity: 0, y: 34 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.14 + NAV.length * 0.07, ease: MENU_EASE }}
                >
                  <Link
                    to="/track"
                    onClick={() => setOpen(false)}
                    className="group flex items-center justify-between border-b border-line py-3.5 font-display text-[clamp(1.85rem,10vw,3rem)] font-light leading-[1.1] tracking-[-0.02em] text-ink"
                  >
                    Track order
                    <span className="text-2xl text-accent-dark opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                      →
                    </span>
                  </Link>
                </motion.div>

                {isAuthenticated && (
                  <motion.div
                    initial={{ opacity: 0, y: 34 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.14 + (NAV.length + 1) * 0.07, ease: MENU_EASE }}
                  >
                    <Link
                      to="/orders"
                      onClick={() => setOpen(false)}
                      className="group flex items-center justify-between border-b border-line py-3.5 font-display text-[clamp(1.85rem,10vw,3rem)] font-light leading-[1.1] tracking-[-0.02em] text-ink"
                    >
                      My orders
                      <span className="text-2xl text-accent-dark opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                        →
                      </span>
                    </Link>
                  </motion.div>
                )}

                {isAuthenticated ? (
                  <motion.button
                    type="button"
                    onClick={() => {
                      logout()
                      setOpen(false)
                      navigate('/signin')
                    }}
                    initial={{ opacity: 0, y: 34 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.14 + (NAV.length + 2) * 0.07, ease: MENU_EASE }}
                    className="group flex items-center justify-between border-b border-line py-3.5 text-left font-display text-[clamp(1.85rem,10vw,3rem)] font-light leading-[1.1] tracking-[-0.02em] text-ink"
                  >
                    <span>
                      Sign out
                      <span className="ml-3 align-middle text-sm text-muted">
                        · {user?.name?.split(' ')[0] || 'researcher'}
                      </span>
                    </span>
                    <span className="text-2xl text-accent-dark opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                      →
                    </span>
                  </motion.button>
                ) : (
                  <>
                    <motion.div
                      initial={{ opacity: 0, y: 34 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.14 + (NAV.length + 1) * 0.07, ease: MENU_EASE }}
                    >
                      <Link
                        to="/signin"
                        onClick={() => setOpen(false)}
                        className="group flex items-center justify-between border-b border-line py-3.5 font-display text-[clamp(1.85rem,10vw,3rem)] font-light leading-[1.1] tracking-[-0.02em] text-ink"
                      >
                        Sign in
                        <span className="text-2xl text-accent-dark opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                          →
                        </span>
                      </Link>
                    </motion.div>
                    <motion.div
                      initial={{ opacity: 0, y: 34 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: 0.14 + (NAV.length + 2) * 0.07, ease: MENU_EASE }}
                    >
                      <Link
                        to="/register"
                        onClick={() => setOpen(false)}
                        className="group flex items-center justify-between border-b border-line py-3.5 font-display text-[clamp(1.85rem,10vw,3rem)] font-light leading-[1.1] tracking-[-0.02em] text-ink"
                      >
                        Register
                        <span className="text-2xl text-accent-dark opacity-0 transition-all duration-300 group-hover:translate-x-1 group-hover:opacity-100">
                          →
                        </span>
                      </Link>
                    </motion.div>
                  </>
                )}

                <motion.div
                  initial={{ opacity: 0, y: 34 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.14 + (NAV.length + 3) * 0.07, ease: MENU_EASE }}
                >
                  <Link
                    to="/products"
                    onClick={() => setOpen(false)}
                    className="mt-8 inline-flex w-full items-center justify-center rounded-full bg-accent-dark py-4 text-base font-medium text-bg transition-colors hover:bg-accent"
                  >
                    Shop Jupyter Labs
                  </Link>
                </motion.div>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.5 }}
                  className="mt-6 text-[0.65rem] uppercase tracking-[0.28em] text-muted"
                >
                  For research use only · Not for human consumption
                </motion.p>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

/** One link inside a desktop dropdown — routes and in-page anchors alike. */
function SubLink({
  label,
  href,
  onNavigate,
}: {
  label: string
  href: string
  onNavigate: (e: React.MouseEvent, href: string) => void
}) {
  return (
    <a
      href={href}
      onClick={(e) => onNavigate(e, href)}
      className="group inline-flex items-center gap-1.5 py-1.5 text-sm text-ink/80 transition-colors hover:text-accent-dark"
    >
      {label}
      <span className="opacity-0 transition-all duration-400 group-hover:translate-x-0.5 group-hover:opacity-100">→</span>
    </a>
  )
}

/** A labelled group of links inside the mobile accordion. */
function MobileGroup({
  title,
  links,
  onNavigate,
}: {
  title: string
  links: readonly { label: string; href: string }[]
  onNavigate: (e: React.MouseEvent, href: string) => void
}) {
  return (
    <div>
      <p className="eyebrow mb-2.5">{title}</p>
      <ul className="space-y-0.5">
        {links.map((l) => (
          <li key={l.href}>
            <a
              href={l.href}
              onClick={(e) => onNavigate(e, l.href)}
              className="block py-2 text-lg font-light leading-[1.2] text-ink/85"
            >
              {l.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

export type { NavItem }
