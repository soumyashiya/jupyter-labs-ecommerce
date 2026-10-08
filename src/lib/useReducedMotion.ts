import { useEffect, useState } from 'react'

/**
 * Tracks the user's reduced-motion preference reactively.
 *
 * Seeded from matchMedia on the first render rather than defaulting to false.
 * Defaulting to false meant one render always claimed "motion is fine", which
 * was long enough for a component to apply a GSAP hidden state (opacity 0, a
 * clip-path wipe, a `from` tween) before the preference arrived. useGSAP does
 * not revert on a dependency change, so those styles stranded and the element
 * stayed invisible for exactly the users who asked for less motion.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(mq.matches)
    onChange()
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return reduced
}
