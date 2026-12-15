import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/sections/Footer'
import { useSeo } from '../lib/useSeo'
import { normalizeOrderNumber, orderService } from '../services/order.service'
import { formatApiMoney, toBool } from '../utils/apiFormat'
import type { ApiError, OrderDetailResponse } from '../types/api'

/** Order lifecycle for the timeline. `cancelled` is handled as a terminal state. */
const TIMELINE = ['pending', 'processing', 'completed'] as const

function statusIndex(status: string): number {
  const s = status.toLowerCase()
  if (s === 'cancelled' || s === 'canceled') return -1
  const i = TIMELINE.indexOf(s as (typeof TIMELINE)[number])
  return i === -1 ? 0 : i
}

const inputCls =
  'w-full rounded-2xl border border-line bg-bg px-4 py-3 text-sm text-ink placeholder:text-muted/60 transition-colors focus:border-ink focus:outline-none'

export default function OrderTracking() {
  const { orderNumber: paramOrder } = useParams<{ orderNumber: string }>()
  const navigate = useNavigate()

  const [input, setInput] = useState(paramOrder ?? '')
  const [data, setData] = useState<OrderDetailResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [searched, setSearched] = useState(false)

  useSeo({ title: 'Track Your Order — Jupyter Labs', path: '/track', noindex: true })

  const lookup = useCallback(async (orderNumber: string) => {
    const code = normalizeOrderNumber(orderNumber)
    if (!code) {
      setError('Please enter your order number.')
      return
    }
    setLoading(true)
    setError(null)
    setData(null)
    setSearched(true)
    try {
      const res = await orderService.getByNumber(code)
      setData(res)
    } catch (err) {
      const e = err as ApiError
      setError(
        e.status === 404
          ? "We couldn't find an order with that number. Please double-check and try again."
          : e.serverMessage || 'Something went wrong looking up your order. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }, [])

  // Auto-lookup when arriving at /track/:orderNumber.
  useEffect(() => {
    window.scrollTo(0, 0)
    if (paramOrder) void lookup(paramOrder)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paramOrder])

  function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (loading) return
    // Normalised here too, so the address bar reads /track/ORD-… rather than
    // /track/%23ORD-… and a shared link works.
    const code = normalizeOrderNumber(input)
    if (code && code !== paramOrder) navigate(`/track/${encodeURIComponent(code)}`)
    else void lookup(code)
  }

  const order = data?.order
  const idx = order ? statusIndex(order.status) : 0
  const cancelled = order ? idx === -1 : false

  return (
    <>
      <Navbar />
      <main id="main-content" className="relative z-10 bg-bg pt-[7.75rem] max-sm:min-h-[100svh] sm:pt-28 lg:pt-32">
        <div className="container-x pb-12 sm:pb-16">
          {/* Header */}
          <div className="border-b border-line pb-5 sm:pb-8">
            <p className="text-[0.71rem] uppercase text-ink">Order Tracking</p>
            <h1 className="mt-1.5 font-display text-[26px] leading-[1.1] text-ink sm:mt-2 sm:text-4xl lg:text-5xl">Track your order</h1>
            <p className="mt-3 max-w-xl text-sm text-muted max-sm:hidden">
              Enter the order number from your confirmation email (e.g. <span className="text-ink">ORD-…</span>) to see its
              current status.
            </p>
          </div>

          {/* Search */}
          <form
            onSubmit={onSubmit}
            className={`mt-6 flex max-w-xl gap-3 sm:mt-8 sm:flex-row ${
              order && !loading
                ? 'max-sm:mt-5 max-sm:flex-row max-sm:gap-2'
                : 'flex-col max-sm:border max-sm:border-line max-sm:bg-section max-sm:p-5'
            }`}
          >
            {/* Phone only: the header sentence is hidden there, so the field
                carries its own label and hint inside the card. */}
            <div className={order && !loading ? 'hidden' : 'sm:hidden'}>
              <label htmlFor="track-order-number" className="text-[13px] uppercase text-ink">
                Order number
              </label>
              <p className="mt-1 text-[13px] text-muted">
                From your confirmation email. It starts with <span className="text-ink">ORD-</span>
              </p>
            </div>
            <input
              id="track-order-number"
              className={inputCls}
              placeholder="Order number"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-label="Order number"
              autoComplete="off"
            />
            <button
              type="submit"
              disabled={loading}
              className={`btn-grad shrink-0 rounded-full bg-ink py-3 text-[16px] uppercase text-bg transition-all hover:bg-accent disabled:opacity-70 ${
                order && !loading ? 'px-5 sm:px-7' : 'px-7'
              }`}
            >
              {loading ? 'Searching…' : order ? (
                <>
                  <span className="sm:hidden">Track</span>
                  <span className="max-sm:hidden">Track order</span>
                </>
              ) : (
                'Track order'
              )}
            </button>
          </form>

          {/* Error / empty states */}
          {error && (
            <p className="mt-6 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
          )}

          {loading && (
            <div className="mt-10 flex items-center gap-3 text-sm text-muted" role="status" aria-live="polite">
              <span className="h-5 w-5 is-round animate-spin border-2 border-line border-t-ink" />
              Looking up your order…
            </div>
          )}

          {/* Result */}
          {order && !loading && (
            <div className="mt-6 grid gap-6 sm:mt-12 sm:gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-14">
              {/* Left: status + items */}
              <div className="flex flex-col gap-6 sm:gap-10">
                {/* Status timeline */}
                <section className="rounded-[var(--radius-xl2)] border border-line bg-section p-5 sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-[0.65rem] uppercase text-muted">Order</p>
                      <p className="mt-1 font-display text-lg text-ink">{order.order_number}</p>
                    </div>
                    <span
                      className={`rounded-full px-3 py-1 text-[0.71rem] uppercase ${
                        cancelled
                          ? 'bg-red-100 text-red-700'
                          : idx >= 2
                            ? 'bg-ink text-bg'
                            : 'bg-bg text-ink'
                      }`}
                    >
                      {order.status}
                    </span>
                  </div>

                  {cancelled ? (
                    <p className="mt-6 text-sm text-muted">This order was cancelled. Contact support if you believe this is an error.</p>
                  ) : (
                    <>
                    {/* Phone: numbered stepper — a dot per stage joined by a
                        rule, done stages ticked, the current one ringed. */}
                    <ol className="mt-5 flex items-start sm:hidden" aria-label="Order progress">
                      {TIMELINE.map((step, i) => (
                        <li key={step} className="relative flex flex-1 flex-col items-center text-center">
                          {i > 0 && (
                            <span
                              aria-hidden="true"
                              className={`absolute right-1/2 top-[11px] h-[2px] w-full ${i <= idx ? 'bg-ink' : 'bg-line'}`}
                            />
                          )}
                          <span
                            className={`is-round relative z-10 grid h-6 w-6 place-items-center text-[11px] ${
                              i < idx
                                ? 'bg-ink text-bg'
                                : i === idx
                                  ? 'bg-ink text-bg ring-4 ring-accent/25'
                                  : 'border border-line bg-bg text-muted'
                            }`}
                          >
                            {i < idx || (i === idx && idx === TIMELINE.length - 1) ? (
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
                                <path d="M5 12l5 5L20 7" />
                              </svg>
                            ) : (
                              i + 1
                            )}
                          </span>
                          <span className={`mt-2 block text-[12px] capitalize ${i <= idx ? 'text-ink' : 'text-muted'}`}>
                            {step}
                            {i === idx && <span className="sr-only"> (current)</span>}
                          </span>
                        </li>
                      ))}
                    </ol>
                    <ol className="mt-6 grid grid-cols-3 gap-3 max-sm:hidden sm:mt-8">
                      {TIMELINE.map((step, i) => (
                        <li key={step}>
                          <div className="h-[3px] w-full overflow-hidden rounded-full bg-line">
                            <div className={`h-full rounded-full bg-ink transition-[width] duration-700 ${i <= idx ? 'w-full' : 'w-0'}`} />
                          </div>
                          <span className={`mt-3 block text-xs capitalize ${i <= idx ? 'text-ink' : 'text-muted'}`}>
                            {step}
                          </span>
                        </li>
                      ))}
                    </ol>
                    </>
                  )}

                  <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-4 border-t border-line pt-5 sm:mt-8 sm:gap-x-6 sm:pt-6">
                    <Field label="Payment status" value={order.payment_status} />
                    <Field label="Payment method" value={order.payment_method} />
                    <Field label="Tracking number" value={order.tracking_number || 'Not yet assigned'} />
                    <Field label="Order date" value={new Date(order.created_at).toLocaleDateString('en-GB')} />
                  </dl>
                </section>

                {/* Purchased products */}
                <section>
                  <h2 className="font-display text-xl text-ink">
                    <span className="max-sm:hidden">Purchased products</span>
                    <span className="sm:hidden">Items</span>
                  </h2>
                  <ul className="mt-3 flex flex-col divide-y sm:mt-5 divide-line rounded-[var(--radius-xl2)] border border-line">
                    {data!.items.map((it) => (
                      <li key={it.id} className="flex items-center justify-between gap-4 p-4 sm:p-5">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="grid h-8 min-w-8 shrink-0 place-items-center bg-section px-1.5 text-[13px] text-ink sm:hidden" aria-hidden="true">
                            {it.quantity}×
                          </span>
                          <div className="min-w-0">
                          <p className="font-display text-sm text-ink">{it.name}</p>
                          <p className="mt-0.5 text-xs text-muted">
                            <span className="max-sm:hidden">{it.sku ? `${it.sku} · ` : ''}Qty {it.quantity} · </span>
                            {formatApiMoney(it.unit_price, order.currency)} each
                          </p>
                          </div>
                        </div>
                        <p className="text-sm text-ink">{formatApiMoney(it.line_total, order.currency)}</p>
                      </li>
                    ))}
                    {data!.items.length === 0 && <li className="p-5 text-sm text-muted">No line items recorded for this order.</li>}
                  </ul>
                </section>
              </div>

              {/* Right: summary + customer + address */}
              <aside className="flex h-fit flex-col gap-4 sm:gap-6 lg:sticky lg:top-28">
                <section className="rounded-[var(--radius-xl2)] border border-line bg-section p-5 sm:p-7">
                  <h2 className="font-display text-xl text-ink">Summary</h2>
                  <dl className="mt-4 space-y-3 text-sm sm:mt-6">
                    <Row label="Subtotal" value={formatApiMoney(order.subtotal, order.currency)} />
                    {order.discount_amount && !moneyIsZero(order.discount_amount) && (
                      <Row label={`Discount${order.promo_code ? ` (${order.promo_code})` : ''}`} value={`−${formatApiMoney(order.discount_amount, order.currency)}`} accent />
                    )}
                    <div className="my-3 h-px bg-line" />
                    <Row label="Total" value={formatApiMoney(order.total, order.currency)} strong />
                  </dl>
                  {order.promo_valid != null && (
                    <p className="mt-4 text-[0.71rem] uppercase text-muted">
                      Promo {toBool(order.promo_valid) ? 'applied' : 'not applied'}
                    </p>
                  )}
                </section>

                <section className="rounded-[var(--radius-xl2)] border border-line bg-bg p-5 max-sm:hidden sm:p-7">
                  <h2 className="font-display text-sm uppercase text-ink">Customer</h2>
                  <div className="mt-4 space-y-1 text-sm text-muted">
                    <p className="text-ink">{order.customer_name}</p>
                    <p>{order.customer_email}</p>
                    {order.customer_phone && <p>{order.customer_phone}</p>}
                  </div>
                </section>

                <section className="rounded-[var(--radius-xl2)] border border-line bg-bg p-5 max-sm:hidden sm:p-7">
                  <h2 className="font-display text-sm uppercase text-ink">Address</h2>
                  <address className="mt-4 space-y-1 text-sm not-italic text-muted">
                    {order.shipping_address && <p>{order.shipping_address}</p>}
                    <p>{[order.shipping_city, order.shipping_zip].filter(Boolean).join(', ')}</p>
                    {order.shipping_country && <p>{order.shipping_country}</p>}
                  </address>
                </section>

                {/* Phone: customer and address in one card. */}
                <section className="border border-line bg-bg p-5 sm:hidden">
                  <h2 className="font-display text-sm uppercase text-ink">Delivery details</h2>
                  <div className="mt-3 space-y-0.5 text-sm text-muted">
                    <p className="text-ink">{order.customer_name}</p>
                    <p className="break-all">{order.customer_email}</p>
                    {order.customer_phone && <p>{order.customer_phone}</p>}
                  </div>
                  <address className="mt-3 space-y-0.5 border-t border-line pt-3 text-sm not-italic text-muted">
                    {order.shipping_address && <p>{order.shipping_address}</p>}
                    <p>{[order.shipping_city, order.shipping_zip].filter(Boolean).join(', ')}</p>
                    {order.shipping_country && <p>{order.shipping_country}</p>}
                  </address>
                </section>

                <p className="text-center text-[13px] text-muted sm:hidden">
                  Question about this order?{' '}
                  <Link to="/contact" className="text-ink underline underline-offset-2">
                    Contact support
                  </Link>
                </p>
              </aside>
            </div>
          )}

          {/* Phone only, before any search: the two places to go instead,
              so the screen is not a lone field above the footer. */}
          {!searched && !loading && (
            <ul className="mt-4 divide-y divide-line border border-line sm:hidden">
              {[
                { to: '/orders', t: 'My orders', d: 'Signed in? Every order in one place.' },
                { to: '/contact', t: 'Contact support', d: 'Lost your order number? We can find it.' },
              ].map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="flex items-center justify-between gap-4 p-4">
                    <span>
                      <span className="block text-[15px] uppercase text-ink">{l.t}</span>
                      <span className="mt-0.5 block text-[13px] text-muted">{l.d}</span>
                    </span>
                    <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true" className="shrink-0 text-ink">
                      <path d="M4 10h12M11 5l5 5-5 5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="square" />
                    </svg>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {/* Not-found state after a search with no result and no error handled above */}
          {searched && !loading && !order && !error && (
            <p className="mt-10 text-sm text-muted">No order found. Please check the number and try again.</p>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}

function moneyIsZero(v: string | null): boolean {
  return v == null || parseFloat(v) === 0
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[0.65rem] uppercase text-muted">{label}</dt>
      <dd className="mt-1 text-sm capitalize text-ink">{value}</dd>
    </div>
  )
}

function Row({ label, value, strong, accent }: { label: string; value: string; strong?: boolean; accent?: boolean }) {
  return (
    <div className={`flex justify-between ${strong ? 'font-display text-lg' : ''}`}>
      <dt className="text-muted">{label}</dt>
      <dd className={accent ? 'text-ink' : 'text-ink'}>{value}</dd>
    </div>
  )
}
