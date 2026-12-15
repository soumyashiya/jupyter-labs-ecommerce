import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import SocialLinks from '../ui/SocialLinks'
import { SOCIALS_CONFIGURED } from '../../lib/social'
import { newsletterService } from '../../services/newsletter.service'
import { useAuth } from '../../lib/AuthContext'
import type { ApiError } from '../../types/api'
import { scrollToHash } from '../SmoothScroll'

type FooterLink = { label: string; to: string; hash?: boolean }

const COLS: { h: string; links: FooterLink[] }[] = [
  {
    h: 'Catalogue',
    links: [
      { label: 'BPC-157 & TB-500', to: '/products/bpc-157-tb-500' },
      { label: 'Retatrutide 20mg', to: '/products/retatrutide-20mg' },
      { label: 'Retatrutide 40mg', to: '/products/retatrutide-40mg' },
      { label: 'Tirzepatide 40mg', to: '/products/tirzepatide-40mg' },
      { label: 'Glow 70mg (GHK-Cu)', to: '/products/glow-70mg' },
      { label: 'NAD+ 1,000mg', to: '/products/nad-plus-1000mg' },
      { label: 'Find your compound', to: '/compound-finder' },
    ],
  },
  {
    h: 'Company',
    links: [
      { label: 'About Us', to: '/about' },
      { label: 'Wholesale', to: '/wholesale' },
      { label: 'Why Us', to: '#why', hash: true },
      { label: 'Testimonials', to: '#testimonials', hash: true },
      // Was '#contact', which only scrolled to this footer. It now points at the
      // real /contact page and its form.
      { label: 'Contact', to: '/contact' },
      { label: 'Shop All', to: '/products' },
    ],
  },
  {
    h: 'Account',
    links: [
      { label: 'Cart', to: '/cart' },
      { label: 'Track Order', to: '/track' },
      { label: 'Sign In', to: '/signin' },
      { label: 'Create Account', to: '/register' },
    ],
  },
  {
    h: 'Legal',
    links: [
      { label: 'Privacy Policy', to: '/privacy-policy' },
      { label: 'Terms & Conditions', to: '/terms-of-service' },
    ],
  },
]

/**
 * The footer.
 *
 * The second of only two places on the site that carry the full pink → purple
 * gradient, and the larger of the two — it is what the page lands on, so it is
 * deliberately the loudest block on it. Everything inside inverts to white:
 * rules become white at 20%, inputs are a hairline box with a transparent
 * fill, and the only solid shape is the newsletter's submit cell.
 *
 * The link columns are columns on desktop and accordions below `lg`, which is
 * the one responsive behaviour this footer genuinely needs — four stacked
 * lists of six links each would otherwise make the footer taller than the
 * viewport on a phone.
 */
export default function Footer() {
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [website, setWebsite] = useState('') // honeypot
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null)
  /** Heading of the expanded mobile accordion, or null. */
  const [openCol, setOpenCol] = useState<string | null>(null)

  async function onSubscribe(e: React.FormEvent) {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setMsg(null)
    try {
      const res = await newsletterService.subscribe(email.trim(), 'footer_signup', website)
      if ('already_subscribed' in res) {
        setMsg({ tone: 'ok', text: "You're already on the list." })
      } else {
        setMsg({ tone: 'ok', text: 'Thanks — research notes incoming.' })
      }
      setEmail('')
    } catch (err) {
      const status = (err as ApiError).status
      setMsg({
        tone: 'err',
        text:
          status === 429
            ? 'Too many submissions. Try again later.'
            : (err as Error).message || 'Failed to subscribe.',
      })
    } finally {
      setBusy(false)
    }
  }

  // The safe-area padding below is on the <footer> rather than on the container
  // inside it, so the gradient itself grows to fill the strip. The viewport meta
  // opts into `viewport-fit=cover`, which runs the page under the iPhone home
  // indicator — without it the last line of small print sat beneath the
  // indicator and the footer's own box stopped short of the screen edge.
  return (
    <footer
      id="contact"
      className="grad-footer relative text-white pb-[env(safe-area-inset-bottom)]"
    >
      <div className="container-x pb-8 pt-10 sm:pb-10 sm:pt-14 lg:pb-12 lg:pt-14">
        {/* No row gap below lg. The link columns are accordions there, and each
            already carries its own bottom rule — a 48px gap between collapsed
            rows leaves the footer looking like four stranded headings. The
            brand block supplies its own trailing margin instead. Above lg the
            columns sit side by side and the gap is horizontal only. */}
        <div className="grid gap-x-10 gap-y-0 lg:grid-cols-[1.15fr_repeat(4,1fr)]">
          {/* Brand + newsletter */}
          <div className="mb-6 sm:mb-10 lg:mb-0">
            {/* Was href="#top", which only exists on the homepage — on /contact,
                /shop, a product page or any policy page it resolved to nothing.
                Pointing it at "/" gives the brand mark the destination users
                expect from a footer logo on every route. */}
            <Link
              to="/"
              className="inline-block font-display text-[33px] font-medium lowercase leading-none text-white lg:text-[41px]"
            >
              jupyter labs
            </Link>

            {/* Social row and scam warning are mutually exclusive: the warning
                is only true while no profile is configured in lib/social.ts, and
                SocialLinks renders nothing until one is. Driving both from
                SOCIALS_CONFIGURED means they can never contradict each other. */}
            {SOCIALS_CONFIGURED ? (
              <SocialLinks className="mt-6" label="Jupyter Labs on social media" />
            ) : (
              <p className="mt-5 max-w-xs text-[14px] leading-[1.5] text-white/70">
                Jupyter Labs does not operate on any social media platforms. Please beware of scam
                accounts claiming to represent us.
              </p>
            )}

            <h3 className="mt-7 sm:mt-10 text-[16px] uppercase leading-none text-white">Newsletter</h3>
            <p className="mt-3 max-w-xs text-[16px] leading-[1.4] text-white/80">
              Research notes, worth opening.
            </p>

            <form onSubmit={onSubscribe} className="mt-5 max-w-sm">
              <div className="flex h-12 border border-white/40 focus-within:border-white">
                <label htmlFor="footer-email" className="sr-only">
                  Your email address
                </label>
                <input
                  id="footer-email"
                  type="email"
                  required
                  placeholder="Your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={busy}
                  className="w-full bg-transparent px-4 text-[16px] text-white outline-none placeholder:text-white/60 disabled:opacity-60"
                />
                {/* Honeypot — must stay empty */}
                <input
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  className="hidden"
                  aria-hidden="true"
                />
                <button
                  type="submit"
                  disabled={busy}
                  aria-label={busy ? 'Subscribing' : 'Subscribe'}
                  className="grid w-12 shrink-0 place-items-center border-l border-white/40 text-white transition-colors duration-300 hover:bg-white hover:text-ink disabled:opacity-60"
                >
                  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path d="M4 10h12M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
                  </svg>
                </button>
              </div>
              {msg && (
                <p
                  role="status"
                  className={`mt-2 text-[14px] ${msg.tone === 'ok' ? 'text-white' : 'text-white underline'}`}
                >
                  {msg.text}
                </p>
              )}
            </form>
          </div>

          {/* Link columns — accordions below lg. */}
          {COLS.map((c) => {
            const expanded = openCol === c.h
            return (
              <div key={c.h} className="border-b border-white/20 lg:border-0">
                <h3 className="lg:mb-5">
                  {/* The button only exists as a control below lg. Above it the
                      list is always open, so the heading must not advertise a
                      collapsed state it cannot be in. */}
                  <button
                    type="button"
                    onClick={() => setOpenCol((v) => (v === c.h ? null : c.h))}
                    aria-expanded={expanded}
                    className="flex w-full items-center justify-between py-4 text-left text-[16px] uppercase leading-none text-white lg:pointer-events-none lg:py-0"
                  >
                    {c.h}
                    <span
                      aria-hidden="true"
                      className={`text-xl leading-none transition-transform duration-300 ease-[cubic-bezier(0.165,0.84,0.44,1)] lg:hidden ${
                        expanded ? 'rotate-45' : ''
                      }`}
                    >
                      +
                    </span>
                  </button>
                </h3>

                <ul
                  className={`overflow-hidden lg:block lg:max-h-none lg:opacity-100 ${
                    expanded ? 'max-h-[32rem] pb-4 opacity-100' : 'max-h-0 opacity-0 lg:pb-0'
                  } space-y-2.5 max-sm:-mt-2 max-sm:space-y-0 transition-[max-height,opacity] duration-300 ease-[cubic-bezier(0.165,0.84,0.44,1)]`}
                >
                  {c.links.map((l) => (
                    <li key={l.label}>
                      {l.hash ? (
                        <a
                          href={`/${l.to}`}
                          onClick={(e) => {
                            if (window.location.pathname === '/') {
                              e.preventDefault()
                              scrollToHash(l.to)
                            }
                          }}
                          className="text-[16px] text-white/80 max-sm:inline-block max-sm:py-2.5"
                        >
                          <span className="link-sweep">{l.label}</span>
                        </a>
                      ) : (
                        <Link to={l.to} className="text-[16px] text-white/80 max-sm:inline-block max-sm:py-2.5">
                          <span className="link-sweep">{l.label}</span>
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            )
          })}
        </div>

        <div className="mt-8 sm:mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/20 pt-6 text-[14px] text-white/75 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Jupyter Labs. All rights reserved.</p>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            {isAuthenticated ? (
              <>
                <span className="text-white">Hi, {user?.name?.split(' ')[0] || 'researcher'}</span>
                <button
                  type="button"
                  onClick={() => {
                    logout()
                    navigate('/signin')
                  }}
                >
                  <span className="link-sweep">Sign out</span>
                </button>
              </>
            ) : (
              <>
                <Link to="/signin" className="max-sm:py-2.5">
                  <span className="link-sweep">Sign in</span>
                </Link>
                <Link to="/register" className="max-sm:py-2.5">
                  <span className="link-sweep">Create account</span>
                </Link>
              </>
            )}
            <Link to="/track" className="max-sm:py-2.5">
              <span className="link-sweep">Track order</span>
            </Link>
          </div>

          <p className="uppercase">For research use only · Not for human consumption</p>
        </div>
      </div>
    </footer>
  )
}
