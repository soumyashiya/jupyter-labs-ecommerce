import { useId } from 'react'

interface Props {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  /** Inline validation message, rendered under the field and announced. */
  error: string | null
  busy: boolean
}

/**
 * The batch lookup field. Presentational — it owns no verification state; the
 * section passes the value down and gets a submit back, so the service call
 * lives in exactly one place.
 *
 * It is a real <form>, so Enter submits with no key handling of its own, and
 * `noValidate` keeps the browser's own bubble out of the way of the inline
 * message (which is the one screen readers are pointed at via aria-describedby).
 */
export default function BatchVerificationForm({ value, onChange, onSubmit, error, busy }: Props) {
  const uid = useId()
  const fieldId = `${uid}-batch`
  const errorId = `${uid}-batch-error`

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit()
      }}
    >
      <label htmlFor={fieldId} className="block text-[14px] font-medium uppercase tracking-[0.04em] text-[#2e1260]">
        Batch or lot number
      </label>

      {/* Stacks again between lg and xl. In that band the section's two-column
          grid has already taken half the width, and a side-by-side button
          squeezed the field to ~140px — too narrow to read a batch number back.
          Side-by-side returns at xl, where there is room for both. */}
      <div className="relative mt-3">
        <div className="relative">
          <input
            id={fieldId}
            name="batch"
            type="text"
            inputMode="text"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            value={value}
            disabled={busy}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            placeholder="Enter batch number"
            className={`h-14 w-full !rounded-full border bg-[#f6f2ff] pl-5 pr-[7.75rem] sm:pr-[8.75rem] text-[16px] text-ink transition-colors placeholder:text-faint focus:border-[#8246d9] focus:bg-white disabled:opacity-60 ${
              error ? 'border-red-600' : 'border-[#e2d6fa]'
            }`}
          />
        </div>

        <button
          type="submit"
          disabled={busy}
          className="btn-grad group absolute inset-y-1.5 right-1.5 inline-flex shrink-0 items-center justify-center gap-2 bg-ink px-4 text-[14px] sm:px-6 sm:text-[15px] uppercase leading-none text-white transition-colors duration-300 ease-[cubic-bezier(0.165,0.84,0.44,1)] hover:bg-accent disabled:cursor-not-allowed disabled:opacity-70"
        >
          {busy ? (
            <>
              {/* Three-dot cadence rather than a spinner — it reads as a
                  sequence of checks running, which is what is happening. */}
              <span aria-hidden="true" className="flex items-center gap-1">
                {[0, 1, 2].map((d) => (
                  <span
                    key={d}
                    className="h-1.5 w-1.5 bg-white/80 motion-safe:animate-pulse"
                    style={{ animationDelay: `${d * 180}ms`, animationDuration: '1.1s' }}
                  />
                ))}
              </span>
              Verifying
            </>
          ) : (
            <>
              Verify
              <svg
                width="15"
                height="15"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className="transition-transform duration-300 ease-[cubic-bezier(0.165,0.84,0.44,1)] group-hover:translate-x-1"
              >
                <path d="M1 8h14M9 2l6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" />
              </svg>
            </>
          )}
        </button>
      </div>

      {/* role="alert" so a validation message is announced the moment it
          appears, without the visitor having to move focus to find it. */}
      {error && (
        <p id={errorId} role="alert" className="mt-3 text-sm text-red-600">
          {error}
        </p>
      )}
    </form>
  )
}
