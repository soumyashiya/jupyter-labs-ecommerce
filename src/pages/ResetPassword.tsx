import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import AuthLayout, { authInputCls, Field, PasswordField } from '../components/AuthLayout'
import { authService } from '../services/auth.service'
import { useSeo } from '../lib/useSeo'
import type { ApiError } from '../types/api'

/**
 * Second half of the password-reset flow.
 *
 * /forgot-password mails the link; this page reads the token out of it and sets
 * the new password. The token is the only credential
 * `POST /api/auth/reset-password` accepts — there is no session involved — so
 * nothing here depends on the visitor being signed in.
 *
 * The backend builds the emailed link as
 * `https://<storefront domain>/reset-password?token=…`, so this path is fixed
 * by the service and cannot be renamed without the mail breaking. See
 * user-order-api-new.md §POST /api/auth/reset-password.
 *
 * Reachable two ways: from the emailed link, which carries `?token=`, and bare
 * from the "Check your inbox" screen on /forgot-password, which lands on the
 * paste-the-link form instead.
 *
 * Noindexed, like the rest of the auth routes: the URL means nothing without a
 * token, and the token lasts an hour.
 */

/** The service rejects anything shorter with a 400. */
const MIN_LENGTH = 6

/** Long enough to read "Password updated" before the page moves. */
const REDIRECT_MS = 2600

/* Same block buttons as the sent-link screen on /forgot-password. The `*Link`
   variants add the centring a <button> gets for free but an <a> does not. */
const btnBase = 'h-12 w-full px-7 text-[16px] uppercase transition-colors duration-300'
const primaryBtn = `${btnBase} bg-ink text-white hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60`
const primaryLink = `${btnBase} grid place-items-center bg-ink text-white hover:bg-accent`
const secondaryLink = `${btnBase} grid place-items-center border border-line-strong text-ink hover:border-ink hover:bg-ink hover:text-white`

/**
 * `code` is the manual way in, reached from the "Check your inbox" screen: no
 * token in the URL, so ask for the emailed link and put its token there.
 * Corporate mail filters rewrite links, and plenty of people read mail on a
 * different device from the one they browse on — both leave someone holding a
 * working link they cannot click.
 *
 * `dead` is the opposite case: there *was* a token and the service rejected it.
 * Tokens last an hour and work once, so no retry on this page can succeed —
 * showing a form the visitor can only fail at again would be the crueller
 * option.
 */
type Phase = 'code' | 'form' | 'dead' | 'done'

/**
 * Pull the token out of whatever got pasted: the whole link, the query string
 * on its own, or the bare token. Returns '' for anything else, which the
 * caller reports rather than sending to the service to be rejected.
 */
function extractToken(raw: string): string {
  const value = raw.trim()
  if (!value) return ''

  const inUrl = /[?&]token=([^&\s]+)/.exec(value) || /^token=([^&\s]+)/.exec(value)
  if (inUrl) {
    try {
      return decodeURIComponent(inUrl[1])
    } catch {
      // A stray % in the pasted text — the raw match is still the better guess.
      return inUrl[1]
    }
  }

  // No `token=` anywhere. A bare token is one opaque word; anything carrying a
  // slash or a space is a mangled link, and guessing at it would send the
  // visitor to the expired screen for the wrong reason.
  return /[\s/]/.test(value) ? '' : value
}

function SignInFooter() {
  return (
    <p className="mt-2 text-center text-[15px] text-muted">
      Remembered it?{' '}
      <Link to="/signin" className="text-ink underline underline-offset-4 hover:text-accent">
        Back to sign in
      </Link>
    </p>
  )
}

export default function ResetPassword() {
  useSeo({ title: 'Set a new password — Jupyter Labs', path: '/reset-password', noindex: true })

  const navigate = useNavigate()
  const [params] = useSearchParams()
  const token = (params.get('token') ?? '').trim()

  const [phase, setPhase] = useState<Phase>(token ? 'form' : 'code')
  const [pasted, setPasted] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  /*
   * A pasted link is put into the URL rather than into state, so the page the
   * visitor ends up on is the same page the emailed link would have opened —
   * reloadable, and with one code path reading the token.
   */
  useEffect(() => {
    if (token) setPhase((p) => (p === 'code' ? 'form' : p))
  }, [token])

  /*
   * Success walks the visitor over to sign-in on its own, but the button under
   * the message is the real control: a redirect on a timer is not something a
   * keyboard or screen-reader user should have to race.
   */
  useEffect(() => {
    if (phase !== 'done') return
    const id = window.setTimeout(() => navigate('/signin', { replace: true }), REDIRECT_MS)
    return () => window.clearTimeout(id)
  }, [phase, navigate])

  function onPaste(e: React.FormEvent) {
    e.preventDefault()
    const found = extractToken(pasted)
    if (!found) {
      setError("That doesn't look like a reset link. Copy the whole link from the email, including the part after the question mark.")
      return
    }
    setError(null)
    /* `replace`, so Back from here returns to the inbox screen rather than to
       an empty copy of this one. */
    navigate(`/reset-password?token=${encodeURIComponent(found)}`, { replace: true })
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (submitting) return
    setError(null)

    /* Checked here as well as server-side so the common two mistakes cost a
       keystroke rather than a round trip. */
    if (password.length < MIN_LENGTH) {
      setError(`Your new password needs at least ${MIN_LENGTH} characters.`)
      return
    }
    if (password !== confirm) {
      setError('The two passwords do not match — retype them to continue.')
      return
    }

    setSubmitting(true)
    try {
      /* Widened from MessageResponse, which types `success` as the literal
         `true`. The service does answer 200 `{ success: true, message }`, but
         that is an assumption about every future response, and the failure it
         hides is the worst one on this page: "Password updated" over a
         password that did not change, followed by a sign-in that cannot work
         and a link already spent. Cheaper to check than to be surprised by. */
      const res: { success?: boolean; message?: string } = await authService.resetPassword(
        token,
        password,
      )
      if (res?.success === false) {
        setError(res.message || 'Could not update your password. Please try again.')
        return
      }
      setPhase('done')
    } catch (err) {
      const { status, serverMessage } = err as ApiError

      /* A 400 calling the token invalid or expired means the link is spent, so
         no retry on this page can ever succeed — swap the form out rather than
         invite a second go. Matched on "invalid|expired" rather than "token" so
         the missing-field 400 stays out of this branch: that one is a client
         bug, and showing an expired-link screen for it would send the visitor
         off for a link they already have. */
      if (status === 400 && /invalid|expired/i.test(serverMessage ?? '')) {
        setPhase('dead')
        return
      }
      if (status === 429) {
        setError('Too many attempts. Please wait a few minutes and try again.')
        return
      }
      /* Any other 400 is the service's own password rule; its wording is more
         specific than ours would be. */
      setError(serverMessage || (err as Error).message || 'Could not update your password. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  if (phase === 'code') {
    return (
      <AuthLayout
        eyebrow="Account recovery"
        title="Paste your reset link"
        subtitle="Open the email from Jupyter Labs, copy the reset link and paste it below. It takes you to the same place selecting it would."
      >
        <form onSubmit={onPaste} className="flex flex-col gap-5" noValidate>
          <Field label="Reset link">
            <textarea
              className={`${authInputCls} h-24 resize-none py-3 leading-[1.4]`}
              required
              autoFocus
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              placeholder="https://jupyterlabs.net/reset-password?token=…"
              value={pasted}
              onChange={(e) => setPasted(e.target.value)}
            />
          </Field>

          {error && (
            <p role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <button type="submit" className={`mt-1 ${primaryBtn}`}>
            Continue
          </button>

          <p className="text-[14px] leading-[1.45] text-muted">
            No email yet, or the link is more than an hour old?{' '}
            <Link to="/forgot-password" className="text-ink underline underline-offset-4 hover:text-accent">
              Send a new one
            </Link>
            .
          </p>

          <SignInFooter />
        </form>
      </AuthLayout>
    )
  }

  if (phase === 'dead') {
    return (
      <AuthLayout
        eyebrow="Account recovery"
        title="This reset link has expired"
        subtitle="Reset links last one hour and can only be used once. Request a fresh one and we'll email it straight over."
      >
        <div className="flex flex-col gap-6">
          <Link to="/forgot-password" className={primaryLink}>
            Send a new link
          </Link>
          <SignInFooter />
        </div>
      </AuthLayout>
    )
  }

  if (phase === 'done') {
    return (
      <AuthLayout
        eyebrow="Account recovery"
        title="Password updated"
        subtitle="Your new password is active. Sign in with it to pick up where you left off."
      >
        <div className="flex flex-col gap-6" role="status" aria-live="polite">
          {/* Same block the sent-link screen uses, so the two halves of the
              flow read as one sequence rather than two designs. */}
          <div className="flex items-start gap-4 border border-line bg-section p-5">
            <span className="grid h-11 w-11 shrink-0 place-items-center bg-ink text-white">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="square" aria-hidden="true">
                <path d="M4 12.5l5 5L20 7" />
              </svg>
            </span>
            <div className="min-w-0">
              <p className="text-[13px] uppercase text-muted">Password changed</p>
              <p className="mt-1 text-[16px] text-ink">Taking you to sign in…</p>
            </div>
          </div>

          <Link to="/signin" className={secondaryLink}>
            Sign in now
          </Link>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      eyebrow="Account recovery"
      title="Set a new password"
      subtitle="Choose a password you haven't used here before. You'll sign in with it straight after."
    >
      <form onSubmit={onSubmit} className="flex flex-col gap-5" noValidate>
        <PasswordField
          label="New password"
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          minLength={MIN_LENGTH}
          placeholder="••••••••"
          disabled={submitting}
        />

        <PasswordField
          label="Confirm new password"
          value={confirm}
          onChange={setConfirm}
          autoComplete="new-password"
          minLength={MIN_LENGTH}
          placeholder="••••••••"
          disabled={submitting}
        />

        {error && (
          <p role="alert" className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <button type="submit" disabled={submitting} className={`mt-1 ${primaryBtn}`}>
          {submitting ? 'Updating…' : 'Update password'}
        </button>

        <p className="text-[14px] leading-[1.45] text-muted">
          At least {MIN_LENGTH} characters. This link works once and expires 1 hour after it was
          sent.
        </p>

        <SignInFooter />
      </form>
    </AuthLayout>
  )
}
