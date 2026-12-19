import { useReducedMotion } from '../../lib/useReducedMotion'
import { CREDENTIALS } from '../../lib/content'

/**
 * The credential band — an 86px gradient strip forming the foot of the hero
 * (56px below lg), so it sits on the first screen as in the reference.
 *
 * This occupies the slot the reference design gives to a scrolling "AS SEEN IN"
 * row of press logos. The layout is reproduced exactly; the contents are not,
 * because Jupyter Labs has no press mentions and inventing mastheads would be
 * fabricating endorsements. What runs here instead are the site's own verified
 * claims, which is the same job — a thin line of reassurance between the hero
 * and the first real section.
 *
 * The track is duplicated and translated by exactly -50%, so the second copy
 * lands precisely where the first began and the loop has no seam. It is marked
 * `aria-hidden` and the list is also rendered once, statically, for assistive
 * technology — a screen reader should hear each claim once, not forever.
 */
export default function CredentialBand() {
  const reduced = useReducedMotion()

  const item = (text: string, key: string) => (
    <li
      key={key}
      className="flex shrink-0 items-center gap-10 px-5 font-display text-[16px] font-medium uppercase leading-none max-sm:gap-6 max-sm:px-3 max-sm:text-[12.5px] max-sm:font-normal max-sm:tracking-[0.08em] max-sm:text-white/85 lg:gap-14 lg:px-7 lg:text-[24px]"
    >
      {text}
      <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 bg-white/60 max-sm:h-3.5 max-sm:w-px max-sm:bg-white/30" />
    </li>
  )

  return (
    <section aria-label="Quality credentials" className="grad-bar relative flex overflow-hidden text-white max-sm:border-t max-sm:border-white/10 max-sm:bg-[linear-gradient(90deg,#3d1030_0%,#1f1636_50%,#2c1858_100%)]">
      {/* Static copy for assistive tech and for reduced-motion visitors. */}
      <ul className="sr-only">
        {CREDENTIALS.map((c) => (
          <li key={c}>{c}</li>
        ))}
      </ul>

      {/* The small label that leads the strip, in the slot the reference gives
          "AS SEEN IN". The track beside it clips itself, so it never runs
          under the label. */}
      <p
        aria-hidden="true"
        className="hidden shrink-0 items-center pl-10 pr-4 text-[14px] font-medium uppercase leading-none md:flex"
      >
        Quality assured
      </p>

      {reduced ? (
        <ul className="flex flex-1 flex-wrap items-center justify-center gap-x-2 gap-y-1 py-4">
          {CREDENTIALS.map((c) => item(c, c))}
        </ul>
      ) : (
        <div aria-hidden="true" className="group flex h-14 max-sm:h-11 min-w-0 flex-1 items-center overflow-hidden lg:h-[86px]">
          <ul
            className="animate-marquee flex shrink-0 items-center"
            style={{ animationDuration: '38s' }}
          >
            {/* Two full passes: the keyframe travels -50%, so the list has to be
                exactly twice the visible content for the wrap to be seamless. */}
            {CREDENTIALS.map((c) => item(c, `a-${c}`))}
            {CREDENTIALS.map((c) => item(c, `b-${c}`))}
          </ul>
        </div>
      )}
    </section>
  )
}
