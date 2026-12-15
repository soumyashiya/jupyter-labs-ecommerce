import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/sections/Footer'
import { useAuth } from '../lib/AuthContext'
import { useSeo } from '../lib/useSeo'
import { orderService } from '../services/order.service'
import { formatApiMoney } from '../utils/apiFormat'
import type { ApiError, Order } from '../types/api'

export default function MyOrders() {
  const { user, isAuthenticated, status } = useAuth()

  useSeo({ title: 'My Orders — Jupyter Labs', path: '/orders', noindex: true })

  const [orders, setOrders] = useState<Order[] | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadOrders = useCallback(async (email: string) => {
    setLoading(true)
    try {
      const res = await orderService.getByEmail(email)
      setOrders(res.orders)
    } catch (err) {
      const e = err as ApiError
      setError(e.serverMessage || 'Failed to load your orders.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    if (user?.email) void loadOrders(user.email)
  }, [user?.email, loadOrders])

  return (
    <>
      <Navbar />
      <main id="main-content" className="relative z-10 bg-bg pt-[7.75rem] sm:pt-28 lg:pt-32">
        <div className="container-x pb-12 sm:pb-16">
          <div className="border-b border-line pb-5 sm:pb-8">
            <p className="text-[0.71rem] uppercase text-ink">Account</p>
            <h1 className="mt-1.5 font-display text-[26px] leading-[1.1] text-ink sm:mt-2 sm:text-4xl lg:text-5xl">My orders</h1>
            <p className="mt-3 max-w-xl text-sm text-muted max-sm:hidden">Every order placed with this account, newest first.</p>
            {orders && orders.length > 0 && (
              <p className="mt-2 text-sm text-muted sm:hidden">
                {orders.length} {orders.length === 1 ? 'order' : 'orders'} · newest first
              </p>
            )}
          </div>

          {status === 'loading' && (
            <div className="mt-10 flex items-center gap-3 text-sm text-muted" role="status" aria-live="polite">
              <span className="h-5 w-5 is-round animate-spin border-2 border-line border-t-ink" />
              Loading…
            </div>
          )}

          {status !== 'loading' && !isAuthenticated && (
            <div className="mt-6 max-w-md rounded-[var(--radius-xl2)] border border-line bg-section p-5 sm:mt-10 sm:p-7">
              <p className="text-sm text-muted">Sign in to see your order history.</p>
              <Link
                to="/signin"
                className="btn-grad mt-5 inline-block rounded-full bg-ink px-7 py-3 text-[16px] uppercase text-bg transition-all hover:bg-accent"
              >
                Sign in
              </Link>
            </div>
          )}

          {isAuthenticated && loading && (
            <div className="mt-10 flex items-center gap-3 text-sm text-muted" role="status" aria-live="polite">
              <span className="h-5 w-5 is-round animate-spin border-2 border-line border-t-ink" />
              Loading your orders…
            </div>
          )}

          {error && (
            <p className="mt-6 rounded-2xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
          )}

          {isAuthenticated && !loading && !error && orders && orders.length === 0 && (
            <div className="mt-6 max-w-md rounded-[var(--radius-xl2)] border border-line bg-section p-5 sm:mt-10 sm:p-7">
              <p className="text-sm text-muted">
                No orders found for {user?.email}. If you checked out with a different email, track it directly with
                the order number from your confirmation email instead.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to="/products"
                  className="btn-grad inline-block rounded-full bg-ink px-7 py-3 text-[16px] uppercase text-bg transition-all hover:bg-accent"
                >
                  Browse products
                </Link>
                <Link
                  to="/track"
                  className="inline-block rounded-full border border-line px-7 py-3 text-[16px] uppercase text-ink transition-colors hover:border-ink/40"
                >
                  Track an order
                </Link>
              </div>
            </div>
          )}

          {isAuthenticated && !loading && orders && orders.length > 0 && (
            <ul className="mt-6 flex flex-col gap-3 sm:mt-10 sm:gap-4">
              {orders.map((order) => (
                <li key={order.id}>
                  <Link
                    to={`/track/${order.order_number}`}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-xl2)] border border-line bg-bg p-4 transition-colors hover:border-ink/40 max-sm:hidden sm:p-6"
                  >
                    <div className="min-w-0">
                      <p className="font-display text-sm text-ink">{order.order_number}</p>
                      <p className="mt-1 text-xs text-muted">
                        {new Date(order.created_at).toLocaleDateString('en-GB')} · {order.payment_status}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="rounded-full bg-section px-3 py-1 text-[0.71rem] uppercase text-ink">
                        {order.status}
                      </span>
                      <span className="text-sm font-medium text-ink">{formatApiMoney(order.total, order.currency)}</span>
                    </div>
                  </Link>

                  {/* Phone: a stacked card — number and status, date and
                      payment, what was in it, then total and a clear
                      "Track" affordance on a ruled footer row. */}
                  <Link
                    to={`/track/${order.order_number}`}
                    className="block border border-line bg-bg active:bg-section sm:hidden"
                  >
                    <div className="px-4 pb-3 pt-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="min-w-0 truncate font-display text-[16px] text-ink">{order.order_number}</p>
                        <span className="inline-flex shrink-0 items-center gap-1.5 bg-section px-2.5 py-1 text-[0.68rem] uppercase text-ink">
                          <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${statusDot(order.status)}`} />
                          {order.status}
                        </span>
                      </div>
                      <p className="mt-1 text-[13px] text-muted">
                        {formatOrderDate(order.created_at)} · {paymentLabel(order.payment_status)}
                      </p>
                      {order.items_text && (
                        <p className="mt-2 line-clamp-2 text-[13px] leading-snug text-ink/80">{order.items_text}</p>
                      )}
                    </div>
                    <div className="flex items-center justify-between border-t border-line px-4 py-3">
                      <span className="font-display text-[17px] text-ink">{formatApiMoney(order.total, order.currency)}</span>
                      <span className="inline-flex items-center gap-1.5 text-[13px] uppercase text-ink">
                        Track order
                        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                          <path d="M3 8h10M9 4l4 4-4 4" />
                        </svg>
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {isAuthenticated && !loading && orders && orders.length > 0 && (
            <p className="mt-6 text-center text-[13px] text-muted sm:hidden">
              Ordered with a different email?{' '}
              <Link to="/track" className="text-ink underline underline-offset-2">
                Track by order number
              </Link>
            </p>
          )}
        </div>
      </main>
      <Footer />
    </>
  )
}

/** Phone card helpers. */
function statusDot(status: string): string {
  const s = status.toLowerCase()
  if (s.includes('deliver') || s.includes('complete')) return 'bg-emerald-500'
  if (s.includes('ship') || s.includes('transit') || s.includes('dispatch')) return 'bg-sky-500'
  if (s.includes('cancel') || s.includes('fail') || s.includes('refund')) return 'bg-red-500'
  return 'bg-amber-500'
}

function paymentLabel(status: string): string {
  const s = status.toLowerCase()
  if (s === 'paid' || s === 'completed') return 'Paid'
  if (s === 'pending') return 'Payment pending'
  return status.charAt(0).toUpperCase() + status.slice(1)
}

function formatOrderDate(iso: string): string {
  const d = new Date(iso)
  return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
}
