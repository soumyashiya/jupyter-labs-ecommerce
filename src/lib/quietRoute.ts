/**
 * Opts a page out of the welcome modal when its path is not knowable up front.
 *
 * WelcomeModal already stays quiet on a fixed list of mid-task paths — cart,
 * checkout, sign-in, password reset (see QUIET_ROUTES). The 404 page belongs on
 * that list by the same reasoning and cannot be on it: it answers every
 * unmatched URL, so there is no path to list. Someone who followed a broken
 * password-reset link is as mid-task as it gets, and a reseller notice landing
 * on top of the error — over the build stamp that explains it, no less — is the
 * ambush the modal's own comments are written to avoid.
 *
 * A module-level flag rather than a context: WelcomeModal renders above
 * <Routes> as a sibling of the page, so a provider would have to be added in
 * main.tsx wrapping both, purely to carry one boolean that changes at most once
 * per page load.
 */

let quiet = false

/** True while a page that must not be interrupted is mounted. */
export function isQuietRoute() {
  return quiet
}

/**
 * Marks the current page as uninterruptible. Shaped as an effect callback —
 * `useEffect(markQuietRoute, [])` — so the flag clears when the page unmounts.
 */
export function markQuietRoute() {
  quiet = true
  return () => {
    quiet = false
  }
}
