import type { ReactNode } from 'react'

interface Props {
  children: ReactNode
  active?: boolean
  onClick?: () => void
  className?: string
  /** Rendered as a tab in a tablist — sets the ARIA wiring for the parent group. */
  tab?: boolean
  /** id of the panel this tab controls, when `tab` is set. */
  controls?: string
  id?: string
}

/**
 * The square filter chip.
 *
 * Used for FAQ categories, product variants and any other small horizontal set
 * of mutually exclusive choices. A hairline box at rest; the active one is
 * marked with a 2px accent border rather than a fill, which is how the
 * reference keeps a row of chips quiet while still making the selection
 * unmistakable.
 *
 * The border thickness changes between states, so the box is inset by 1px when
 * inactive to stop the chip — and the whole row with it — shifting by a pixel
 * as the selection moves.
 */
export default function Chip({
  children,
  active = false,
  onClick,
  className = '',
  tab = false,
  controls,
  id,
}: Props) {
  return (
    <button
      type="button"
      id={id}
      onClick={onClick}
      role={tab ? 'tab' : undefined}
      aria-selected={tab ? active : undefined}
      aria-controls={tab ? controls : undefined}
      aria-pressed={!tab && onClick ? active : undefined}
      className={[
        'inline-flex h-[38px] max-sm:h-11 shrink-0 items-center justify-center whitespace-nowrap px-5',
        'text-[16px] leading-none',
        'transition-colors duration-200 ease-[cubic-bezier(0.165,0.84,0.44,1)]',
        active
          ? 'border-2 border-accent text-ink'
          : 'border border-line-strong text-muted hover:border-ink hover:text-ink m-px',
        className,
      ].join(' ')}
    >
      {children}
    </button>
  )
}
