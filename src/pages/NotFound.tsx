import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar'
import CtaLink from '../components/ui/CtaLink'
import { useSeo } from '../lib/useSeo'
import { markQuietRoute } from '../lib/quietRoute'

/**
 * The catch-all route.
 *
 * Until this existed, `<Routes>` had no `path="*"` entry, so any unmatched URL
 * rendered `null`: the providers mounted, nothing went in #root, and the
 * visitor got a white screen with no console error and no failed request. A
 * stale deploy was indistinguishable from a crashed bundle — diagnosing one
 * meant pulling the deployed JS and reading its route table by hand. This page
 * is the end of that: an unknown path now says so, out loud, on the page.
 *
 * Three deliberate constraints, all in service of it never being the thing that
 * breaks:
 *
 *  1. No animation primitives. Reveal/SplitReveal start their content hidden
 *     and bring it in via GSAP or framer-motion. On every other page that is
 *     the right trade; here it would mean the one screen whose job is to prove
 *     the app is alive can itself render blank if a motion library misbehaves.
 *     Plain markup, visible on paint.
 *
 *  2. Eagerly imported by main.tsx, not `lazy()`. A lazy fallback cannot help
 *     in the failure it most needs to cover — an index.html pointing at asset
 *     hashes that are no longer on the origin, where the chunk fetch 404s and
 *     we are back to a blank page.
 *
 *  3. Navbar but no Footer. Footer is `lazy()` in App.tsx specifically to keep
 *     it out of the entry chunk, and importing it here would drag it back in
 *     and cost the homepage's LCP. The body carries its own links instead.
 *
 * Note this returns HTTP 200 — nginx's SPA fallback serves index.html for every
 * path and a client-side router cannot change the status after the fact. The
 * `noindex` below is what keeps these out of the index.
 */

/** Routes worth offering someone who has landed nowhere. */
const DESTINATIONS = [
  { to: '/products', label: 'All peptides', hint: 'The full catalogue' },
  { to: '/track', label: 'Track an order', hint: 'Status by order number' },
  { to: '/orders', label: 'My orders', hint: 'Your order history' },
  { to: '/contact', label: 'Contact us', hint: 'Questions and support' },
]

/**
 * Build stamp, injected by vite.config.ts.
 *
 * This is the line that would have answered today's question in one look: if
 * the page you are standing on was built before the route you are asking for,
 * the deploy is stale and nothing about the code is wrong. Rendered as plain
 * UTC text rather than a locale string so that what a visitor reports back is
 * the same string a developer reads.
 */
function buildStamp() {
  const iso = typeof __BUILD_TIME__ === 'string' ? __BUILD_TIME__ : ''
  const at = new Date(iso)
  if (Number.isNaN(at.getTime())) return null
  return `${iso.slice(0, 10)} ${iso.slice(11, 16)} UTC`
}

export default function NotFound() {
  const { pathname } = useLocation()

  // No reseller notice over an error page. See lib/quietRoute.ts.
  useEffect(markQuietRoute, [])

  useSeo({
    title: 'Page not found — Jupyter Labs',
    description: 'That page does not exist. Browse the catalogue or track an order instead.',
    path: pathname,
    noindex: true,
  })

  const built = buildStamp()

  return (
    <>
      <Navbar />

      {/* min-h-screen max-lg:min-h-svh because there is no Footer to close the page off — without
          it the content just stops and the viewport remainder is bare body. */}
      <main id="main-content" className="relative z-10 min-h-screen max-lg:min-h-svh bg-bg pt-28 lg:pt-32">
        <div className="container-x pb-12 sm:pb-20">
          <div className="max-w-3xl">
            <p className="eyebrow">Error 404</p>

            {/* The numeral does the work a hero image would elsewhere — it is
                the one piece of this page that reads before any copy does. */}
            <p aria-hidden="true" className="mt-3 font-display text-[clamp(4.5rem,14vw,9rem)] leading-[0.85] text-ink">
              404
            </p>

            <h1 className="type-section mt-4 font-display sm:mt-6 uppercase text-ink">Page not found</h1>

            <p className="type-sub mt-3 max-w-xl text-pretty text-muted">
              There is nothing at this address. Either the link is wrong, or it points at a page that
              has moved — in both cases the catalogue below is the way back in.
            </p>

            {/* The path, verbatim. A typo is visible here at a glance, and it
                gives anyone reporting the problem something exact to quote.
                Deliberately pathname only: ?token=… and friends are secrets and
                do not belong on screen. */}
            <div className="mt-6 border border-line bg-section p-4 sm:mt-8 sm:p-5">
              <p className="text-[13px] uppercase text-muted">Requested path</p>
              <p className="mt-1 break-all font-display text-[16px] text-ink">{pathname}</p>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8">
              <CtaLink to="/" arrow>
                Back to home
              </CtaLink>
              <CtaLink to="/products" variant="outline" arrow>
                Browse peptides
              </CtaLink>
            </div>
          </div>

          {/* Hairline list, in the same register as the footer's link columns. */}
          <nav aria-label="Suggested pages" className="mt-8 max-w-3xl border-t border-line sm:mt-14">
            {DESTINATIONS.map((d) => (
              <Link
                key={d.to}
                to={d.to}
                /* Hover is carried by the rule and the label, not a background
                   band: the row is flush with the container, and a tinted band
                   with its text hard against the edge reads as a layout bug. */
                className="group flex items-baseline justify-between gap-6 border-b border-line py-3 transition-colors sm:py-4 duration-300 hover:border-ink"
              >
                <span className="text-[16px] uppercase text-ink transition-colors duration-300 group-hover:text-accent">
                  {d.label}
                </span>
                <span className="text-right text-[14px] text-muted max-sm:hidden">{d.hint}</span>
              </Link>
            ))}
          </nav>

          {built && (
            <p className="mt-6 max-w-3xl text-[13px] text-muted sm:mt-10">
              Expecting a page that should exist? This site was built {built}. A route added after
              that is not in this deploy yet.
            </p>
          )}
        </div>
      </main>
    </>
  )
}
