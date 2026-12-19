import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ANNOUNCEMENTS } from '../lib/content'
import { useReducedMotion } from '../lib/useReducedMotion'

/** How long each message holds before the bar advances. */
const DWELL = 5000

/**
 * The gradient announcement bar.
 *
 * A 36px strip above the header carrying one rotating line of small caps on
 * the pink → purple gradient, with a chevron on each side to step through
 * manually. It is the first colour on the page and the only thing above the
 * logo, which is exactly the weight the reference design gives it.
 *
 * Messages cross-fade in place rather than sliding, and the strip reserves a
 * fixed height, so the header below it never moves as the text changes length.
 *
 * Rotation pauses on hover and on focus-within, so a visitor reading a long
 * message — or tabbing to its link — does not have it swapped out from under
 * them. It stops entirely under `prefers-reduced-motion`, leaving the first
 * message and both chevrons, which keeps every message reachable without any
 * automatic movement.
 */
export default function AnnouncementBar() {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const reduced = useReducedMotion()

  const go = useCallback((dir: 1 | -1) => {
    setI((v) => (v + dir + ANNOUNCEMENTS.length) % ANNOUNCEMENTS.length)
  }, [])

  useEffect(() => {
    if (paused || reduced || ANNOUNCEMENTS.length < 2) return
    const id = setInterval(() => go(1), DWELL)
    return () => clearInterval(id)
  }, [paused, reduced, go])

  const current = ANNOUNCEMENTS[i]
  const isHash = current.href.startsWith('#')

  const label = (
    <span className="link-sweep-on text-[13px] uppercase leading-none">
      {current.text}
    </span>
  )

  return (
    <div
      className="grad-bar relative z-[90] h-9 text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative flex h-full items-center justify-center px-10">
        <Chevron dir={-1} onClick={() => go(-1)} />

        {/* aria-live so a screen reader is told when the message changes, but
            politely — this is ambient marketing copy, not an alert. */}
        <p aria-live="polite" className="truncate text-center">
          {isHash ? (
            <a href={`/${current.href}`}>{label}</a>
          ) : (
            <Link to={current.href}>{label}</Link>
          )}
        </p>

        <Chevron dir={1} onClick={() => go(1)} />
      </div>
    </div>
  )
}

function Chevron({ dir, onClick }: { dir: 1 | -1; onClick: () => void }) {
  if (ANNOUNCEMENTS.length < 2) return null
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir === 1 ? 'Next announcement' : 'Previous announcement'}
      className={`absolute inset-y-0 grid w-10 max-sm:w-11 place-items-center text-white/80 transition-colors hover:text-white ${
        dir === 1 ? 'right-0' : 'left-0'
      }`}
    >
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
        <path
          d={dir === 1 ? 'M4 2l4 4-4 4' : 'M8 2L4 6l4 4'}
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="square"
        />
      </svg>
    </button>
  )
}
