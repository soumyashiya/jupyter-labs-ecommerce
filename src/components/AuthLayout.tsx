import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'

/**
 * Shared layout for the auth pages (Sign in / Create account).
 *
 * A two-column split: the gradient panel carrying the wordmark, a line of
 * positioning and the trust signals the rest of the site leans on, beside a
 * plain form column. The brand panel is desktop-only; on smaller screens the
 * form takes the full width with a compact logo header.
 *
 * The panel uses the site's one piece of colour rather than a dark photograph
 * behind a stack of blurred washes — it is the same gradient as the
 * announcement bar and the footer, so signing in reads as part of the same
 * site rather than a detour into a different design.
 */

/** Shared field styling: a 48px hairline box with no fill and no focus ring. */
export const authInputCls =
  'h-12 w-full border border-line-strong bg-bg px-4 text-[16px] text-ink placeholder:text-faint transition-colors duration-200 focus:border-ink focus:outline-none disabled:opacity-60'

const TRUST = [
  'HPLC-verified purity on every batch',
  'Batch-specific Certificate of Analysis',
  'Lot-level traceability, end to end',
  'Independent third-party lab testing',
]

/** Same lockup as the site header (Navbar), so the auth pages carry one logo. */
function Wordmark({ tone = 'ink' }: { tone?: 'ink' | 'bg' }) {
  return (
    <span
      className={`inline-flex items-center gap-2.5 leading-none ${
        tone === 'bg' ? 'text-white' : 'text-ink'
      }`}
    >
      <span className="font-display text-[26px] font-semibold uppercase tracking-[-0.02em]">Jupyter</span>
      {/* White on the gradient panel — the accent pink vanishes against it. */}
      <span aria-hidden="true" className={`h-2 w-2 shrink-0 ${tone === 'bg' ? 'bg-white' : 'bg-accent'}`} />
      <span className="text-[12px] font-medium uppercase tracking-[0.32em] opacity-75">Labs</span>
    </span>
  )
}

interface AuthLayoutProps {
  eyebrow: string
  title: string
  subtitle: string
  children: ReactNode
  /** Drop the subtitle below 640px. For subtitles that are welcome copy
      rather than information the form depends on. */
  hideSubtitleOnMobile?: boolean
  /** Below lg, show the trust list at the foot of the sheet. For short forms
      (sign in), where it fills space that would otherwise be empty. */
  mobileTrust?: boolean
}

export default function AuthLayout({
  eyebrow,
  title,
  subtitle,
  children,
  hideSubtitleOnMobile = false,
  mobileTrust = false,
}: AuthLayoutProps) {
  // Gentle entrance for the form column — CSS-only, no animation library pulled
  // onto these lazily-loaded routes.
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true))
    return () => cancelAnimationFrame(id)
  }, [])

  return (
    <main id="main-content" className="relative z-10 flex min-h-[100svh] flex-col bg-bg lg:grid lg:min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* ───── Brand panel (desktop) ───── */}
      <aside className="grad-band relative hidden overflow-hidden text-white lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
        <div className="relative z-10">
          <Link to="/" aria-label="Jupyter Labs — back to home">
            <Wordmark tone="bg" />
          </Link>
        </div>

        <div className="relative z-10 max-w-md">
          <h2 className="font-display text-[33px] leading-[1.1] xl:text-[39px]">
            Research-grade peptides, documented to the milligram.
          </h2>
          <ul className="mt-9 space-y-3">
            {TRUST.map((t) => (
              <li key={t} className="flex items-center gap-3 text-[16px] text-white/85">
                <span className="grid h-5 w-5 shrink-0 place-items-center border border-white/40">
                  <svg width="11" height="11" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <path d="M2 7.5L5.5 11L12 3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
                  </svg>
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-[13px] uppercase text-white/70">
          For laboratory R&amp;D use only · Not for human or veterinary use
        </p>
      </aside>

      {/* ───── Brand band (below lg) ─────
          The desktop panel condensed to a strip: the same gradient, the logo,
          a way back to the shop and the one-line promise. Without it the
          phone view was a bare form under a black wordmark — nothing said
          which site this was beyond the logo. */}
      <div className="grad-band relative px-5 pb-12 pt-5 text-white sm:px-8 sm:pb-14 sm:pt-8 lg:hidden">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" aria-label="Jupyter Labs — back to home">
            <Wordmark tone="bg" />
          </Link>
          <Link
            to="/products"
            className="text-[13px] uppercase text-white/85 underline-offset-4 hover:underline"
          >
            Shop
          </Link>
        </div>
        <p className="mt-6 max-w-xs font-display text-[20px] leading-[1.2] sm:max-w-sm sm:text-[24px]">
          Research-grade peptides, documented to the milligram.
        </p>
      </div>

      {/* ───── Form panel ─────
          Below lg it is a sheet pulled up over the band's bottom edge. */}
      <div className="relative -mt-6 flex flex-1 flex-col bg-bg px-5 pb-6 pt-6 sm:mx-8 sm:-mt-8 sm:px-8 sm:py-10 lg:mx-0 lg:mt-0 lg:min-h-0 lg:justify-center lg:px-14 xl:px-20">
        <div
          className={`mx-auto flex w-full max-w-md flex-1 flex-col transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] lg:block lg:flex-none ${
            shown ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
          }`}
        >
          <AuthTabs />

          <p className="eyebrow max-lg:hidden">{eyebrow}</p>
          <h1 className="type-section mt-2 font-display text-ink sm:mt-3">{title}</h1>
          <p
            className={`mt-2 text-[15px] leading-[1.4] text-muted sm:mt-3 sm:text-[16px] ${
              hideSubtitleOnMobile ? 'max-sm:hidden' : ''
            }`}
          >
            {subtitle}
          </p>

          <div className="mt-6 sm:mt-8">{children}</div>

          {/* Pinned to the bottom of the sheet on short forms, so sign-in does
              not end in a block of empty white. */}
          <div className="mt-auto pt-8 lg:hidden">
            {mobileTrust && (
              <ul className="mb-5 grid grid-cols-2 gap-2">
                {TRUST.map((t) => (
                  <li key={t} className="flex items-start gap-2 border border-line p-3 text-[13px] leading-[1.3] text-muted">
                    <svg width="12" height="12" viewBox="0 0 14 14" fill="none" aria-hidden="true" className="mt-0.5 shrink-0 text-accent">
                      <path d="M2 7.5L5.5 11L12 3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
                    </svg>
                    {t}
                  </li>
                ))}
              </ul>
            )}
            <p className="border-t border-line pt-5 text-center text-[12px] uppercase text-muted sm:pt-6 sm:text-[13px]">
              For laboratory R&amp;D use only · Not for human use
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}

/** Labelled field wrapper matching the auth form rhythm. */
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5 sm:gap-2">
      <span className="text-[13px] uppercase text-muted sm:text-[14px]">{label}</span>
      {children}
    </label>
  )
}

interface PasswordFieldProps {
  label: string
  value: string
  onChange: (v: string) => void
  autoComplete: string
  placeholder?: string
  minLength?: number
  disabled?: boolean
  required?: boolean
}

/** Password input with an accessible show/hide toggle. */
export function PasswordField({
  label,
  value,
  onChange,
  autoComplete,
  placeholder,
  minLength,
  disabled,
  required = true,
}: PasswordFieldProps) {
  const [show, setShow] = useState(false)
  return (
    <Field label={label}>
      <div className="relative">
        <input
          className={`${authInputCls} pr-12`}
          type={show ? 'text' : 'password'}
          required={required}
          minLength={minLength}
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 max-sm:right-0.5 max-sm:h-11 max-sm:w-11 place-items-center text-muted transition-colors hover:text-ink focus-visible:text-ink"
          aria-label={show ? 'Hide password' : 'Show password'}
          aria-pressed={show}
          tabIndex={-1}
        >
          {show ? (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
              <path d="M1 1l22 22" />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" />
              <circle cx="12" cy="12" r="3" />
            </svg>
          )}
        </button>
      </div>
    </Field>
  )
}

const AUTH_TABS = [
  { to: '/signin', label: 'Sign in' },
  { to: '/register', label: 'Create account' },
] as const

/**
 * Sign in / Create account switch, below lg only. On a phone the two pages are
 * the same screen with a different form, and a segmented switch at the top
 * says so — the "New to Jupyter Labs?" link at the bottom of each form is
 * below the keyboard once a field has focus. Not shown on the password-reset
 * pages, which are neither.
 */
function AuthTabs() {
  const { pathname } = useLocation()
  if (!AUTH_TABS.some((t) => t.to === pathname)) return null

  return (
    <nav aria-label="Account" className="mb-6 grid grid-cols-2 border border-line-strong p-1 lg:hidden">
      {AUTH_TABS.map((t) => {
        const active = t.to === pathname
        return (
          <Link
            key={t.to}
            to={t.to}
            replace
            aria-current={active ? 'page' : undefined}
            className={`grid h-10 max-sm:h-11 place-items-center text-[14px] uppercase transition-colors duration-200 ${
              active ? 'bg-ink text-bg' : 'text-muted hover:text-ink'
            }`}
          >
            {t.label}
          </Link>
        )
      })}
    </nav>
  )
}
