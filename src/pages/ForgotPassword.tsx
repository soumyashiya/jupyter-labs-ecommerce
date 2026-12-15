import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout, { authInputCls, Field } from '../components/AuthLayout'
import { authService } from '../services/auth.service'
import { useSeo } from '../lib/useSeo'
import type { ApiError } from '../types/api'

/** Seconds before "Resend link" unlocks again — stops double-sends and 429s. */
const RESEND_COOLDOWN = 30

const primaryBtn =
  'btn-grad h-12 w-full rounded-full px-7 text-[16px] uppercase text-white transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-60'
const secondaryBtn =
  'h-12 w-full !rounded-full border border-line-strong px-7 text-[16px] uppercase text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-white disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-line-strong disabled:hover:bg-transparent disabled:hover:text-ink'

function errorMessage(err: unknown) {
  const { status, serverMessage } = err as ApiError
  if (status === 400) return 'Please enter a valid email address.'
  if (status === 429) return 'Too many attempts. Please wait a few minutes and try again.'
  return serverMessage || (err as Error).message || 'Could not send the reset link. Please try again.'
}

export default function ForgotPassword() {
  useSeo({ title: 'Forgot password — Jupyter Labs', path: '/forgot-password', noindex: true })

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [cooldown, setCooldown] = useState(0)
  const [resent, setResent] = useState(false)

  // Tick the resend cooldown down once a second.
  useEffect(() => {
    if (cooldown <= 0) return
    const id = window.setTimeout(() => setCooldown((c) => c - 1), 1000)
    return () => window.clearTimeout(id)
  }, [cooldown])

  async function send(address: string) {
    setError(null)
    setSubmitting(true)
    try {
      await authService.forgotPassword(address)
      setSentTo(address)
      setCooldown(RESEND_COOLDOWN)
      return true
    } catch (err) {
      setError(errorMessage(err))
      return false
    } finally {
      setSubmitting(false)
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (submitting) return
    setResent(false)
    await send(email.trim().toLowerCase())
  }

  async function onResend() {
    if (!sentTo || submitting || cooldown > 0) return
    setResent(false)
    if (await send(sentTo)) setResent(true)
  }

  function useDifferentEmail() {
    setSentTo(null)
    setError(null)
    setResent(false)
    setCooldown(0)
  }

  if (sentTo) {
    return (
      <AuthLayout
        mobileTrust
        eyebrow="Account recovery"
        title="Check your inbox"
        subtitle="If an account exists for this email, a password reset link is on its way."
      >
        <div className="flex flex-col gap-6" role="status" aria-live="polite">
          {/* Where it went — the one fact the visitor needs to confirm. */}
          <div className="flex items-start gap-4 border border-line bg-section p-5">
            <span className="grid h-11 w-11 shrink-0 place-items-center bg-ink text-white">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" aria-hidden="true">
                <rect x="3" y="5" width="18" height="14" />
                <path d="M3 6l9 7 9-7" />
              </svg>
            </span>
            <div className="min-w-0">
              <p className="text-[13px] uppercase text-muted">Reset link sent to</p>
              <p className="mt-1 break-all text-[16px] text-ink">{sentTo}</p>
            </div>
          </div>

          {/* What happens next, in order. */}
          <ol className="flex flex-col gap-3 text-[15px] leading-[1.45] text-muted">
            {[
              'Open the email from Jupyter Labs and select the reset link.',
              'Choose a new password. The link works once and expires in 1 hour.',
              'Nothing there after a few minutes? Check your spam or promotions folder.',
            ].map((step, i) => (
              <li key={step} className="flex gap-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center border border-line-strong text-[12px] text-ink">
                  {i + 1}
                </span>
                <span className="pt-0.5">{step}</span>
              </li>
            ))}
          </ol>

          {error && (
            <p role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}
          {resent && !error && (
            <p className="text-sm text-ink">A new link has been sent. Use the most recent email.</p>
          )}

          <div className="flex flex-col gap-3">
            <button type="button" onClick={onResend} disabled={submitting || cooldown > 0} className={primaryBtn}>
              {submitting ? 'Sending…' : cooldown > 0 ? `Resend link (${cooldown})` : 'Resend link'}
            </button>
            <button type="button" onClick={useDifferentEmail} disabled={submitting} className={secondaryBtn}>
              Use a different email
            </button>
          </div>

          {/* The way through for anyone holding a link they cannot click:
              corporate mail filters rewrite links, and plenty of people read
              mail on a different device from the one they browse on. The reset
              page takes a pasted link in place of a clicked one. */}
          <p className="text-center text-[15px] text-muted">
            Link won't open?{' '}
            <Link to="/reset-password" className="text-ink underline underline-offset-4 hover:text-accent">
              Paste it here instead
            </Link>
          </p>

          <p className="text-center text-[15px] text-muted">
            Remembered it?{' '}
            <Link to="/signin" className="text-ink underline underline-offset-4 hover:text-accent">
              Back to sign in
            </Link>
          </p>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      mobileTrust
      eyebrow="Account recovery"
      title="Forgot password"
      subtitle="Enter the email tied to your account and we'll send you a link to set a new password."
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate={false}>
        <Field label="Email">
          <input
            className={authInputCls}
            type="email"
            required
            autoComplete="email"
            autoFocus
            placeholder="you@lab.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={submitting}
          />
        </Field>

        {error && (
          <p role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <button type="submit" disabled={submitting} className={`mt-1 ${primaryBtn}`}>
          {submitting ? 'Sending link…' : 'Send reset link'}
        </button>

        <p className="text-[14px] leading-[1.45] text-muted">
          The link expires in 1 hour and can be used once.
        </p>

        <p className="mt-2 text-center text-[15px] text-muted">
          Remembered it?{' '}
          <Link to="/signin" className="text-ink underline underline-offset-4 hover:text-accent">
            Back to sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  )
}
