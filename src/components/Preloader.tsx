import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'

const EASE = [0.16, 1, 0.3, 1] as const

/** Total sweep of the counter, and the curtain lift that follows it. */
const COUNT_MS = 600
const EXIT_S = 0.4

const SEEN_KEY = 'jl:intro-seen'

/**
 * Cinematic entrance: counter sweep + curtain reveal, then unmounts.
 *
 * The intro gates LCP — nothing behind an opaque overlay can paint — so it is
 * kept deliberately short, and skipped entirely for repeat visits within the
 * session and for users who prefer reduced motion.
 *
 * The counter is driven straight to the DOM through refs rather than through
 * React state: at 60fps a state-backed counter would re-render this tree on
 * every frame of the page's most contended moment.
 */
export default function Preloader({ onDone }: { onDone: () => void }) {
  // Decided synchronously, before first paint, so a skipped intro never flashes.
  const [skip] = useState(
    () =>
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      sessionStorage.getItem(SEEN_KEY) === '1',
  )
  const [open, setOpen] = useState(!skip)

  const pctRef = useRef<HTMLSpanElement>(null)
  const barRef = useRef<HTMLDivElement>(null)

  // Held in a ref so the rAF sweep below never re-runs just because the parent
  // handed down a new callback identity. Synced in an effect rather than during
  // render — writing to a ref while rendering is not safe under concurrent React.
  const doneRef = useRef(onDone)
  useEffect(() => {
    doneRef.current = onDone
  }, [onDone])

  useEffect(() => {
    if (skip) {
      doneRef.current()
      return
    }
    sessionStorage.setItem(SEEN_KEY, '1')

    const start = performance.now()
    let raf = 0
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / COUNT_MS)
      const eased = Math.round((1 - Math.pow(1 - p, 3)) * 100)
      if (pctRef.current) pctRef.current.textContent = `${eased}%`
      if (barRef.current) barRef.current.style.width = `${eased}%`
      if (p < 1) raf = requestAnimationFrame(tick)
      else setOpen(false)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [skip])

  return (
    <AnimatePresence onExitComplete={() => doneRef.current()}>
      {open && (
        <motion.div
          className="grad-band fixed inset-0 z-[100] flex flex-col items-center justify-center text-white"
          exit={{ y: '-100%' }}
          transition={{ duration: EXIT_S, ease: EASE }}
          role="status"
          aria-live="polite"
          aria-label="Loading Jupyter Labs"
        >
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="overflow-hidden"
          >
            <span className="font-display text-[11vw] font-medium lowercase leading-none sm:text-[4.91rem]">
              jupyter labs
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.12, duration: 0.3 }}
            className="mt-6 flex w-[min(78vw,420px)] items-center justify-between text-[13px] uppercase text-white/70"
          >
            <span>HPLC-verified research peptides</span>
            <span ref={pctRef} className="tabular-nums">
              0%
            </span>
          </motion.div>

          <div className="mt-3 h-px w-[min(78vw,420px)] overflow-hidden bg-white/25">
            <div ref={barRef} className="h-full w-0 bg-white" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
