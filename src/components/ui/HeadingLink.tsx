import { Link } from 'react-router-dom'
import CtaLink from './CtaLink'

interface Props {
  to: string
  children: string
}

/**
 * A section heading's link action ("Shop All").
 *
 * From sm up it is the full split CtaLink beside the title, as before. On
 * phones it takes the shape of the filter chips the process section uses under
 * its heading — 38px, hairline box, 16px text — so every section heading on a
 * phone ends in the same compact row instead of a full-size black button.
 */
export default function HeadingLink({ to, children }: Props) {
  return (
    <>
      <CtaLink to={to} arrow className="max-sm:hidden">
        {children}
      </CtaLink>
      <Link
        to={to}
        className="inline-flex h-11 items-center gap-2 border border-line-strong px-5 text-[16px] leading-none text-ink transition-colors duration-200 hover:border-ink sm:hidden"
      >
        {children}
        <span aria-hidden="true">→</span>
      </Link>
    </>
  )
}
