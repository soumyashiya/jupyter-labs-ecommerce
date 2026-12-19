import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { NAV, PRODUCTS, RESEARCH_AREAS, type NavItem } from '../lib/content'
import { responsive } from '../lib/responsiveImage'
import { scrollToHash } from './SmoothScroll'
import { useCart } from '../lib/CartContext'
import { useAuth } from '../lib/AuthContext'
import AnnouncementBar from './AnnouncementBar'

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
    if (!location.hash) return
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
    // Not on this page (e.g. #verify from /about): go to the homepage copy.
    if (!document.querySelector(href)) {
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
  // Over the homepage hero the header has no background of its own and sits on
  // the photograph, so everything in it inverts to white. Everywhere else — and
  // as soon as the page scrolls — it is dark type on a white bar.
  const onDark = !solid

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
        <AnnouncementBar />

        {/* The bar itself. Flat white with a single hairline beneath it — this
            design separates the header from the page with a 1px rule, never a
            shadow or a blur. */}
        <div
          className={`pointer-events-none absolute inset-x-0 bottom-0 top-9 -z-10 border-b transition-opacity duration-500 ${
            solid ? 'border-line bg-white opacity-100' : 'border-transparent opacity-0'
          }`}
        />

        <div
          className={`container-x flex h-[72px] items-center justify-between transition-colors duration-500 lg:h-[88px] ${
            onDark ? 'text-white' : 'text-ink'
          }`}
        >
          {/* Wordmark lockup: "JUPYTER" as the heavy display word, a square
              accent mark, and "LABS" set small and widely tracked as the
              descriptor. Colour is inherited, so it flips with the bar
              (white over the hero, ink once solid); the accent mark reads on
              both. */}
          <Link
            to="/"
            aria-label="Jupyter Labs — home"
            className="inline-flex items-center gap-2 leading-none lg:gap-2.5"
          >
            <span className="font-display text-[22px] font-semibold uppercase tracking-[-0.02em] lg:text-[26px]">
              Jupyter
            </span>
            <span aria-hidden="true" className="h-[7px] w-[7px] shrink-0 bg-accent lg:h-2 lg:w-2" />
            <span className="text-[11px] font-medium uppercase tracking-[0.32em] opacity-75 lg:text-[12px]">
              Labs
            </span>
          </Link>

          {/* Desktop nav starts at lg, not md: at 768 the wordmark, four nav
              items and three utility controls collide — "Why Us" and the CTA
              both wrapped to two lines. Tablets get the overlay menu, which has
              the same sub-navigation as accordions. */}
          {/* Centred nav. The first entry is boxed as the primary route into
              the catalogue — the reference gives exactly one nav item a solid
              block and leaves the rest as plain labels, which is what stops a
              row of equal-weight links from reading as undifferentiated. */}
          <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 lg:flex">
            {NAV.map((n, i) => {
              const primary = i === 0
              const boxed = primary
                ? onDark
                  ? 'bg-white px-4 py-2 text-ink'
                  : 'bg-ink px-4 py-2 text-white uppercase'
                : ''
              const label = (
                <span className={primary ? '' : 'link-sweep'}>{n.label}</span>
              )

              return n.panel ? (
                <div key={n.label} className="relative" onMouseEnter={() => openMenu(n.label)}>
                  <button
                    type="button"
                    data-menu-trigger={n.label}
                    aria-haspopup="true"
                    aria-expanded={menu === n.label}
                    onClick={() => (menu === n.label ? setMenu(null) : openMenu(n.label))}
                    className={`inline-flex items-center text-[16px] uppercase leading-none transition-colors duration-300 ${boxed}`}
                  >
                    {label}
                  </button>
                </div>
              ) : (
                <a
                  key={n.href}
                  href={n.href}
                  onClick={(e) => go(e, n.href!)}
                  onMouseEnter={scheduleClose}
                  className={`inline-flex items-center text-[16px] uppercase leading-none transition-colors duration-300 ${boxed}`}
                >
                  {label}
                </a>
              )
            })}
          </nav>

          <div className="flex items-center gap-0 min-[360px]:gap-1 sm:gap-3">
            <div ref={accountRef} className="relative">
              {isAuthenticated ? (
                <button
                  type="button"
                  aria-label={`Account — ${user?.name?.split(' ')[0] || 'researcher'}`}
                  title={`Signed in as ${user?.name?.split(' ')[0] || 'researcher'}`}
                  aria-haspopup="menu"
                  aria-expanded={accountOpen}
                  onClick={() => setAccountOpen((v) => !v)}
                  className="relative grid h-10 w-10 min-[360px]:max-lg:h-11 min-[360px]:max-lg:w-11 place-items-center transition-opacity duration-300 hover:opacity-60"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square">
                    <circle cx="12" cy="8" r="4" />
                    <path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
                  </svg>
                  {/* Signed-in marker. A square pip, like every other small
                      indicator in this design. */}
                  <span aria-hidden="true" className="absolute right-1 top-1 h-1.5 w-1.5 bg-accent" />
                </button>
              ) : (
                <Link
                  to="/signin"
                  aria-label="Sign in"
                  title="Sign in"
                  className="relative grid h-10 w-10 min-[360px]:max-lg:h-11 min-[360px]:max-lg:w-11 place-items-center transition-opacity duration-300 hover:opacity-60"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square">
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
                    className="absolute right-0 top-[calc(100%+0.75rem)] z-[90] w-56 border border-line bg-white"
                  >
                    <div className="border-b border-line px-4 py-2.5 text-[14px] uppercase text-muted">
                      Signed in as <span className="text-ink">{user?.name?.split(' ')[0] || 'researcher'}</span>
                    </div>
                    <Link
                      to="/orders"
                      role="menuitem"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-[16px] text-ink transition-colors hover:bg-section"
                    >
                      My orders
                    </Link>
                    <Link
                      to="/track"
                      role="menuitem"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-[16px] text-ink transition-colors hover:bg-section"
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
                      className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-[16px] text-ink transition-colors hover:bg-section"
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
              className="relative grid h-10 w-10 min-[360px]:max-lg:h-11 min-[360px]:max-lg:w-11 place-items-center transition-opacity duration-300 hover:opacity-60"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square">
                <path d="M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.5L21 8H6" />
                <circle cx="9" cy="20" r="1.5" />
                <circle cx="18" cy="20" r="1.5" />
              </svg>
              {count > 0 && (
                <span className="absolute right-0 top-0 grid h-4 min-w-4 place-items-center bg-accent px-1 text-[11px] leading-none text-white">
                  {count}
                </span>
              )}
            </Link>

            <button
              aria-label="Menu"
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
              className="relative z-50 flex h-11 w-11 flex-col items-center justify-center gap-[5px] lg:hidden"
            >
              <span
                className={`h-px w-5 bg-current transition-transform duration-300 ${
                  open ? 'translate-y-[3px] rotate-45' : ''
                }`}
              />
              <span
                className={`h-px w-5 bg-current transition-transform duration-300 ${
                  open ? '-translate-y-[3px] -rotate-45' : ''
                }`}
              />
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
                  className="absolute inset-x-0 top-full hidden border-y border-line bg-white lg:block"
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
                          className="group relative block h-56 overflow-hidden lg:col-span-4 lg:h-full lg:min-h-[14rem]"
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
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                          />
                          {/* A single scrim, dark enough at the foot to carry
                              white type over any part of the photograph. */}
                          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[82%] bg-gradient-to-t from-ink/90 from-20% via-ink/40 via-70% to-transparent" />
                          <span className="absolute inset-x-0 bottom-0 p-5">
                            <span className="block font-display text-[20px] uppercase leading-[1.2] text-white">
                              {n.featured.label}
                            </span>
                            <span className="mt-1.5 block text-[14px] leading-[1.4] text-white/75">
                              {n.featured.desc}
                            </span>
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
                          className="group relative block h-36 overflow-hidden xl:h-40"
                        >
                          <img
                            src={a.img}
                            {...responsive(a.img, '(min-width: 1280px) 16vw, 20vw')}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="absolute inset-0 h-full w-full object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
                          />
                          <span className="pointer-events-none absolute inset-x-0 bottom-0 h-[78%] bg-gradient-to-t from-ink/90 from-20% via-ink/40 via-70% to-transparent" />
                          <span className="absolute inset-x-0 bottom-0 p-4 font-display text-[15px] uppercase leading-[1.2] text-white">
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
                                className="group block py-1.5"
                              >
                                <span className="block text-[16px] uppercase leading-[1.3] text-ink">
                                  <span className="link-sweep">{p.name}</span>
                                </span>
                                <span className="block text-[14px] leading-[1.3] text-muted">
                                  {p.tagline.split(' · ')[0]}
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="lg:col-span-4 lg:border-l lg:border-line lg:pl-8">
                        <p className="eyebrow mb-3.5">Full Catalogue</p>
                        <p className="text-[16px] leading-[1.4] text-muted">
                          Every compound HPLC-verified, independently tested and documented to the lot.
                        </p>
                        <Link
                          to={n.href!}
                          onClick={() => setMenu(null)}
                          className="mt-5 inline-flex h-11 items-center bg-ink px-6 text-[16px] uppercase leading-none text-white transition-colors duration-300 hover:bg-accent"
                        >
                          Shop All
                        </Link>
                        <Link
                          to="/compound-finder"
                          onClick={() => setMenu(null)}
                          className="mt-4 block text-[14px] uppercase text-ink"
                        >
                          <span className="link-sweep-on">Not sure which one? Find your compound</span>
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
            className="fixed inset-0 z-[70] flex flex-col overflow-y-auto overscroll-contain bg-white lg:hidden"
          >
            <nav className="container-x relative flex min-h-full flex-col pb-[max(2rem,env(safe-area-inset-bottom))] pt-28">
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
                          className="group flex w-full items-center justify-between border-b border-line py-3.5 text-left font-display text-[26px] uppercase leading-[1.15] text-ink"
                        >
                          {n.label}
                          {/* A plus that rotates into a cross — the open/closed
                              state has to be visible without colour, since the
                              row is otherwise entirely monochrome. */}
                          <span
                            aria-hidden="true"
                            className={`text-xl leading-none text-ink transition-transform duration-300 ease-[cubic-bezier(0.165,0.84,0.44,1)] ${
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
                                      className="inline-flex h-11 items-center bg-ink px-6 text-[16px] uppercase leading-none text-white"
                                    >
                                      Shop All
                                    </Link>
                                    <Link
                                      to="/compound-finder"
                                      onClick={() => setOpen(false)}
                                      className="block text-[14px] uppercase text-muted"
                                    >
                                      <span className="link-sweep-on">Find your compound</span>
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
                        className="group flex items-center justify-between border-b border-line py-3.5 font-display text-[26px] uppercase leading-[1.15] text-ink"
                      >
                        {n.label}
                        <Chev />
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
                    className="group flex items-center justify-between border-b border-line py-3.5 font-display text-[26px] uppercase leading-[1.15] text-ink"
                  >
                    Track order
                    <Chev />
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
                      className="group flex items-center justify-between border-b border-line py-3.5 font-display text-[26px] uppercase leading-[1.15] text-ink"
                    >
                      My orders
                      <Chev />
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
                    className="group flex items-center justify-between border-b border-line py-3.5 text-left font-display text-[26px] uppercase leading-[1.15] text-ink"
                  >
                    <span>
                      Sign out
                      <span className="ml-3 align-middle text-sm text-muted">
                        · {user?.name?.split(' ')[0] || 'researcher'}
                      </span>
                    </span>
                    <Chev />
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
                        className="group flex items-center justify-between border-b border-line py-3.5 font-display text-[26px] uppercase leading-[1.15] text-ink"
                      >
                        Sign in
                        <Chev />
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
                        className="group flex items-center justify-between border-b border-line py-3.5 font-display text-[26px] uppercase leading-[1.15] text-ink"
                      >
                        Register
                        <Chev />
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
                    className="mt-8 inline-flex h-12 w-full items-center justify-center bg-ink text-[16px] uppercase leading-none text-white transition-colors duration-300 hover:bg-accent"
                  >
                    Shop Jupyter Labs
                  </Link>
                </motion.div>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.5 }}
                  className="mt-6 text-[13px] uppercase text-muted"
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

/**
 * The trailing chevron on a mobile menu row.
 *
 * Always visible rather than revealed on hover: these rows are tapped, not
 * hovered, so a hover-only affordance would never appear on the device the
 * menu actually belongs to.
 */
function Chev() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true" className="shrink-0 text-ink">
      <path d="M4 10h12M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
    </svg>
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
      className="inline-block py-1.5 text-[16px] uppercase leading-none text-ink"
    >
      <span className="link-sweep">{label}</span>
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
              className="block py-2 text-[16px] uppercase leading-[1.2] text-ink"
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
