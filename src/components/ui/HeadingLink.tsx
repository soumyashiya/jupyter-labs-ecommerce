import CtaLink from './CtaLink'

interface Props {
  to: string
  children: string
}

/**
 * A section heading's link action ("Shop All") — the gradient CtaLink with
 * its arrow, the same on phones as on desktop.
 */
export default function HeadingLink({ to, children }: Props) {
  return (
    <CtaLink to={to} arrow>
      {children}
    </CtaLink>
  )
}
