import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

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

function Wordmark({ tone = 'ink' }: { tone?: 'ink' | 'bg' }) {
  return (
    <span
      className={`font-display text-[26px] font-medium lowercase leading-none ${
        tone === 'bg' ? 'text-white' : 'text-ink'
      }`}
    >
      jupyter labs
    </span>
  )
}

interface AuthLayoutProps {
  eyebrow: string
  title: string
  subtitle: string
  children: ReactNode
}

export default function AuthLayout({ eyebrow, title, subtitle, children }: AuthLayoutProps) {
  // Gentle entrance for the form column — CSS-only, no animation library pulled
  // onto these lazily-loaded routes.
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true))
    return () => cancelAnimationFrame(id)
  }, [])

  return (
    <main id="main-content" className="relative z-10 min-h-screen bg-bg lg:grid lg:grid-cols-[1.05fr_1fr]">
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

      {/* ───── Form panel ───── */}
      <div className="flex min-h-screen flex-col px-5 py-10 sm:px-8 lg:min-h-0 lg:justify-center lg:px-14 xl:px-20">
        <Link to="/" className="mb-10 inline-flex lg:hidden" data-cursor aria-label="Jupyter Labs — back to home">
          <Wordmark />
        </Link>

        <div
          className={`mx-auto w-full max-w-md transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            shown ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0'
          }`}
        >
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="type-section mt-3 font-display text-ink">{title}</h1>
          <p className="mt-3 text-[16px] leading-[1.4] text-muted">{subtitle}</p>

          <div className="mt-8">{children}</div>

          <p className="mt-8 border-t border-line pt-6 text-center text-[13px] uppercase text-muted lg:hidden">
            For laboratory R&amp;D use only · Not for human use
          </p>
        </div>
      </div>
    </main>
  )
}

/** Labelled field wrapper matching the auth form rhythm. */
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[14px] uppercase text-muted">{label}</span>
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
          className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center text-muted transition-colors hover:text-ink focus-visible:text-ink"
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
