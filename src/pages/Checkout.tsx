import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import Footer from '../components/sections/Footer'
import { PRODUCTS } from '../lib/content'
import { useCart, formatPrice } from '../lib/CartContext'
import { useAuth } from '../lib/AuthContext'
import { orderService } from '../services/order.service'
import { STOREFRONT } from '../services/http'
import { promoService } from '../services/promo.service'
import type { ApiError } from '../types/api'
import { useSeo } from '../lib/useSeo'

type Form = {
  firstName: string
  lastName: string
  email: string
  phone: string
  address1: string
  address2: string
  city: string
  postcode: string
  country: string
}

const COUNTRIES = ['United Kingdom', 'Ireland', 'France', 'Germany', 'Netherlands', 'Spain', 'Other (EU)']

export default function Checkout() {
  const navigate = useNavigate()
  const { items, subtotal, clear } = useCart()
  const { user } = useAuth()

  useSeo({ title: 'Checkout — Jupyter Labs', path: '/checkout', noindex: true })

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    if (items.length === 0) {
      const t = setTimeout(() => navigate('/cart'), 200)
      return () => clearTimeout(t)
    }
  }, [items.length, navigate])

  const [form, setForm] = useState<Form>({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address1: '',
    address2: '',
    city: '',
    postcode: '',
    country: 'United Kingdom',
  })

  // Pre-fill from the signed-in account so a manual-payment order's
  // customer_email matches the account email — otherwise it can never show
  // up under My Orders, which looks orders up by email. Only fills fields
  // still blank, so it never overwrites something the customer already typed.
  useEffect(() => {
    if (!user) return
    setForm((f) => ({
      ...f,
      firstName: f.firstName || user.name?.split(' ')[0] || '',
      lastName: f.lastName || user.name?.split(' ').slice(1).join(' ') || '',
      email: f.email || user.email || '',
      phone: f.phone || user.phone || '',
    }))
  }, [user])

  const [promoInput, setPromoInput] = useState('')
  const [promo, setPromo] = useState<{ code: string; percent: number } | null>(null)
  const [promoBusy, setPromoBusy] = useState(false)
  const [promoMsg, setPromoMsg] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null)

  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const [summaryOpen, setSummaryOpen] = useState(false)
  const [showPopup, setShowPopup] = useState(false)
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderNumber: string
    total: number
    email: string
    /**
     * Mirrors `email_debug.orderConfirmation` from POST /api/user-orders — the
     * backend sends the mail as part of creating the order, so this is already
     * final by the time the popup opens (there is no in-flight state to show).
     * 'unknown' means the response carried no email_debug at all.
     */
    emailStatus: 'sent' | 'failed' | 'unknown'
    emailError: string | null
  } | null>(null)

  const lineItems = items
    .map((i) => {
      const p = PRODUCTS.find((p) => p.id === i.id)
      return p ? { ...i, product: p } : null
    })
    .filter(Boolean) as { id: string; qty: number; product: (typeof PRODUCTS)[number] }[]

  const shipping = 0
  const discount = promo ? Math.round((subtotal * promo.percent) / 100 * 100) / 100 : 0
  const total = Math.max(0, subtotal + shipping - discount)

  function set<K extends keyof Form>(k: K, v: Form[K]) {
    setForm((f) => ({ ...f, [k]: v }))
  }

  async function applyPromo() {
    const code = promoInput.trim()
    if (!code) {
      setPromoMsg({ tone: 'err', text: 'Enter a code.' })
      return
    }
    setPromoBusy(true)
    setPromoMsg(null)
    try {
      const res = await promoService.validate(code)
      setPromo({ code: code.toUpperCase(), percent: res.percent })
      setPromoMsg({ tone: 'ok', text: `${res.percent}% off applied.` })
    } catch (e) {
      const status = (e as ApiError).status
      setPromo(null)
      setPromoMsg({
        tone: 'err',
        text: status === 404 ? 'Invalid code.' : (e as Error).message || 'Could not validate code.',
      })
    } finally {
      setPromoBusy(false)
    }
  }

  function clearPromo() {
    setPromo(null)
    setPromoInput('')
    setPromoMsg(null)
  }

  async function placeOrder(e: React.FormEvent) {
    e.preventDefault()
    setSubmitError(null)
    setSubmitting(true)
    const normalizedEmail = form.email.trim().toLowerCase()
    try {
      const res = await orderService.create({
        email: normalizedEmail,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        customerName: `${form.firstName.trim()} ${form.lastName.trim()}`.trim(),
        phone: form.phone.trim(),
        address: [form.address1.trim(), form.address2.trim()].filter(Boolean).join(', '),
        city: form.city.trim(),
        postcode: form.postcode.trim(),
        country: form.country,
        promoCode: promo?.code,
        promoDiscount: promo?.percent,
        subtotal,
        discountAmount: discount,
        total,
        // Explicit so the backend's email prints these rather than deriving
        // them (see CreateOrderRequest). `shipping` is 0 today but is read from
        // the same value the totals above use, so it stays right if that changes.
        shipping,
        tax: 0,
        items: lineItems.map(({ product, qty }) => ({
          productId: product.id,
          name: product.name,
          sku: product.slug,
          quantity: qty,
          unitPrice: product.price,
        })),
        paymentMethod: 'manual',
        /*
         * Names the storefront so the backend brands its email as Jupyter Labs.
         * It normally reads the brand off the browser's Origin header, but an
         * Origin not in its `domains` table — a Vercel preview, localhost, a
         * host not yet registered — is attributed to the default store and the
         * customer gets an Alluvi-branded email, or none. Harmless where Origin
         * already works. See user-order-api-new.md §For storefront developers.
         */
        storeDomain: STOREFRONT,
      })
      // POST /api/user-orders sends the branded confirmation itself — it picks the
      // brand off the X-Storefront header (see services/http.ts), so there is no
      // second send to trigger or wait for. email_debug.orderConfirmation is that
      // attempt's own outcome, which makes it the thing the customer is told.
      if (res.email_debug) {
        console.debug('[checkout] backend email_debug:', res.email_debug)
      }
      const conf = res.email_debug?.orderConfirmation

      // 'unknown' is deliberate: a response without email_debug tells us nothing
      // about the mail, and claiming either outcome would be a guess. `attempted:
      // false` IS reportable though — the backend deciding not to send still means
      // nothing arrives.
      setConfirmedOrder({
        orderNumber: res.orderNumber,
        total,
        email: normalizedEmail,
        emailStatus: conf ? (conf.ok ? 'sent' : 'failed') : 'unknown',
        emailError: conf?.error ?? null,
      })
      setShowPopup(true)
    } catch (err) {
      const e = err as Error & { status?: number }
      console.error('Order submission failed:', e.status, e.message)
      const friendly =
        e.status && e.status >= 500
          ? "We couldn't process your order right now — your card was not charged. Please try again in a moment, or contact support@jupyterlabs.net if it persists."
          : e.message || 'Could not place your order. Please check your details and try again.'
      setSubmitError(friendly)
    } finally {
      setSubmitting(false)
    }
  }

  function closeAndGoHome() {
    setShowPopup(false)
    clear()
    navigate('/')
  }

  const inputCls =
    'w-full rounded-2xl border border-line bg-bg px-4 py-3 text-[16px] text-ink sm:text-sm placeholder:text-muted/60 transition-colors focus:border-ink focus:outline-none'

  return (
    <>
      <Navbar />
      <main id="main-content" className="relative z-10 bg-bg pt-[7.75rem] sm:pt-28 lg:pt-32">
        <div className="container-x pb-12 sm:pb-16">
          <div className="border-b border-line pb-5 sm:pb-8">
            <p className="text-[0.71rem] uppercase text-ink">Checkout</p>
            <h1 className="mt-1.5 font-display text-[26px] leading-[1.1] text-ink sm:mt-2 sm:text-4xl lg:text-5xl">Complete your order</h1>
            <Link to="/cart" className="mt-3 inline-block text-sm text-ink hover:text-accent">
              ← Back to cart
            </Link>
          </div>

          {/* Phone only: a collapsible order summary above the form, so the
              total is visible from the first screen without scrolling past
              every field. */}
          <div className="mt-5 border border-line bg-section sm:hidden">
            <button
              type="button"
              onClick={() => setSummaryOpen((o) => !o)}
              aria-expanded={summaryOpen}
              aria-controls="checkout-mobile-summary"
              className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
            >
              <span className="flex-1 text-sm text-ink">
                {summaryOpen ? 'Hide' : 'Show'} order summary
                <span className="text-muted"> · {lineItems.reduce((n, l) => n + l.qty, 0)} items</span>
              </span>
              <svg
                width="12"
                height="8"
                viewBox="0 0 12 8"
                fill="none"
                aria-hidden="true"
                className={`shrink-0 text-ink transition-transform duration-300 ${summaryOpen ? 'rotate-180' : ''}`}
              >
                <path d="M0.9 1.2L6 6.3L11.1 1.2" stroke="currentColor" strokeWidth="1.4" />
              </svg>
              <span className="font-display text-lg text-ink">{formatPrice(total)}</span>
            </button>
            {summaryOpen && (
              <ul id="checkout-mobile-summary" className="flex flex-col gap-4 border-t border-line px-4 py-4">
                {lineItems.map(({ product, qty }) => (
                  <li key={product.id} className="flex items-center gap-3">
                    <div className="relative h-14 w-14 shrink-0">
                      <div className="h-full w-full overflow-hidden border border-line bg-bg">
                        <img src={product.image} alt="" className="h-full w-full object-contain p-1" />
                      </div>
                      <span className="absolute -right-2 -top-2 grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-ink px-1 text-[0.71rem] text-bg ring-2 ring-section">
                        {qty}
                      </span>
                    </div>
                    <p className="min-w-0 flex-1 truncate font-display text-sm text-ink">{product.name}</p>
                    <p className="text-sm text-ink">{formatPrice(product.price * qty, product.currency)}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <form onSubmit={placeOrder} className="mt-5 grid gap-7 sm:mt-10 sm:gap-10 lg:grid-cols-[1.4fr_1fr] lg:gap-14">
            {/* Form column */}
            <div className="flex flex-col gap-7 sm:gap-10">
              <section>
                <h2 className="font-display text-xl text-ink">Contact</h2>
                <div className="mt-3 grid grid-cols-2 gap-3 sm:mt-5 sm:gap-4">
                  <input className={inputCls} required maxLength={50} autoComplete="given-name" placeholder="First name" value={form.firstName} onChange={(e) => set('firstName', e.target.value)} />
                  <input className={inputCls} required maxLength={50} autoComplete="family-name" placeholder="Last name" value={form.lastName} onChange={(e) => set('lastName', e.target.value)} />
                  <input className={`${inputCls} max-sm:col-span-2`} required maxLength={50} type="email" autoComplete="email" inputMode="email" placeholder="Email address" value={form.email} onChange={(e) => set('email', e.target.value)} />
                  <input className={`${inputCls} max-sm:col-span-2`} required maxLength={50} type="tel" autoComplete="tel" inputMode="tel" placeholder="Mobile number" value={form.phone} onChange={(e) => set('phone', e.target.value)} />
                </div>
              </section>

              <section>
                <h2 className="font-display text-xl text-ink">Address</h2>
                <div className="mt-3 grid gap-3 sm:mt-5 sm:gap-4">
                  <input className={inputCls} required maxLength={50} autoComplete="address-line1" placeholder="Address line 1" value={form.address1} onChange={(e) => set('address1', e.target.value)} />
                  <input className={inputCls} maxLength={50} autoComplete="address-line2" placeholder="Address line 2 (optional)" value={form.address2} onChange={(e) => set('address2', e.target.value)} />
                  <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    <input className={inputCls} required maxLength={50} autoComplete="address-level2" placeholder="City" value={form.city} onChange={(e) => set('city', e.target.value)} />
                    <input className={inputCls} required maxLength={50} autoComplete="postal-code" placeholder="Postcode" value={form.postcode} onChange={(e) => set('postcode', e.target.value)} />
                  </div>
                  <select
                    className={inputCls}
                    autoComplete="country-name"
                    value={form.country}
                    onChange={(e) => set('country', e.target.value)}
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </section>

              <div className="rounded-2xl border border-line bg-section px-4 py-3 text-xs leading-relaxed text-muted max-sm:hidden">
                <p>
                  By proceeding with this purchase, you acknowledge that these products are intended solely for laboratory
                  research purposes and are not intended for human or veterinary use.
                </p>
                <p className="mt-2">These products are not intended to diagnose, treat, cure, or prevent any disease.</p>
              </div>
            </div>

            {/* Summary column */}
            <aside className="h-fit rounded-[var(--radius-xl2)] border border-line bg-section p-5 sm:p-7 lg:sticky lg:top-28">
              {/* Phone: the items are already listed in the collapsible summary
                  at the top of the page, so this card is just code, totals and
                  the Place Order button. */}
              <h2 className="font-display text-xl text-ink max-sm:hidden">Order summary</h2>
              <h2 className="font-display text-xl text-ink sm:hidden">Payment</h2>

              <ul className="mt-4 flex flex-col gap-4 border-b border-line pb-5 max-sm:hidden sm:mt-6 sm:pb-6">
                {lineItems.map(({ product, qty }) => (
                  <li key={product.id} className="flex items-center gap-4">
                    <div className="relative h-16 w-16 shrink-0">
                      <div className="h-full w-full overflow-hidden rounded-xl border border-line bg-bg">
                        <img src={product.image} alt={product.name} className="h-full w-full object-contain p-1.5" />
                      </div>
                      <span className="absolute -right-2 -top-2 z-10 grid h-5 min-w-[1.25rem] place-items-center rounded-full bg-ink px-1 text-[0.71rem] text-bg ring-2 ring-bg uppercase">
                        {qty}
                      </span>
                    </div>
                    <div className="flex-1">
                      <p className="font-display text-sm text-ink">{product.name}</p>
                      <p className="text-xs text-muted">{product.category}</p>
                    </div>
                    <p className="text-sm text-ink">{formatPrice(product.price * qty, product.currency)}</p>
                  </li>
                ))}
              </ul>

              <div className="mt-5 max-sm:mt-4">
                {promo ? (
                  <div className="flex items-center justify-between rounded-2xl border border-ink/30 bg-bg px-4 py-3 text-sm">
                    <span className="text-ink">
                      <span className="font-medium">{promo.code}</span>{' '}
                      <span className="text-muted">· {promo.percent}% off</span>
                    </span>
                    <button type="button" onClick={clearPromo} className="text-xs uppercase text-muted hover:text-ink">
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="flex items-stretch gap-2">
                    <input
                      className={inputCls}
                      placeholder="Discount code"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyPromo() } }}
                    />
                    <button
                      type="button"
                      onClick={applyPromo}
                      disabled={promoBusy}
                      className="rounded-2xl border border-line bg-bg px-5 text-sm text-ink transition-colors hover:border-ink/40 disabled:opacity-60"
                    >
                      {promoBusy ? '…' : 'Apply'}
                    </button>
                  </div>
                )}
                {promoMsg && (
                  <p className={`mt-2 text-xs ${promoMsg.tone === 'ok' ? 'text-ink' : 'text-red-600'}`}>
                    {promoMsg.text}
                  </p>
                )}
              </div>

              <dl className="mt-5 space-y-3 text-sm sm:mt-6">
                <div className="flex justify-between">
                  <dt className="text-muted">Subtotal</dt>
                  <dd className="text-ink">{formatPrice(subtotal)}</dd>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between">
                    <dt className="text-muted">Discount</dt>
                    <dd className="text-ink">−{formatPrice(discount)}</dd>
                  </div>
                )}
                <div className="my-4 h-px bg-line" />
                <div className="flex justify-between font-display text-lg">
                  <dt className="text-ink">Total</dt>
                  <dd className="text-ink">{formatPrice(total)}</dd>
                </div>
              </dl>

              {submitError && (
                <p className="mt-4 rounded-2xl border border-red-300 bg-red-50 px-4 py-2 text-xs text-red-700">
                  {submitError}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-grad mt-5 h-[52px] w-full rounded-full bg-ink text-[15px] font-medium uppercase text-bg transition-all hover:bg-accent disabled:opacity-70 sm:mt-7 sm:h-auto sm:py-3.5 sm:text-sm sm:normal-case"
              >
                {submitting ? 'Placing order…' : 'Place Order'}
              </button>
              <p className="mt-3 text-center text-[0.76rem] leading-relaxed text-muted">
                By placing this order you confirm these products are for laboratory research use only — not for human or
                veterinary use.
              </p>
              <Link to="/cart" className="mt-4 block text-center text-sm text-ink hover:text-accent max-sm:hidden">
                Back to cart
              </Link>
            </aside>
          </form>
        </div>
      </main>
      <Footer />

      {/* Order confirmation popup */}
      <AnimatePresence>
        {showPopup && confirmedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/40 p-4"
            onClick={closeAndGoHome}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-h-[90svh] w-full max-w-md overflow-y-auto rounded-[var(--radius-xl2)] bg-bg p-6 text-center sm:max-h-none sm:overflow-hidden sm:p-8"
            >
              <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-ink text-bg">
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12l5 5L20 7" />
                </svg>
              </div>
              <h3 className="mt-6 font-display text-2xl text-ink">Order placed</h3>
              <p className="mt-2 text-sm text-muted">
                Thanks {form.firstName || 'researcher'} — we've received your order.{' '}
                {confirmedOrder.emailStatus === 'unknown' && (
                  <>
                    Your order was saved successfully, so no need to place it again. Your
                    confirmation should arrive at{' '}
                    <span className="text-ink">{confirmedOrder.email}</span> shortly.
                  </>
                )}
                {confirmedOrder.emailStatus === 'sent' && (
                  <>
                    A confirmation email is on its way to{' '}
                    <span className="text-ink">{confirmedOrder.email}</span>. If it doesn't arrive within a few
                    minutes, please check your spam folder.
                  </>
                )}
                {confirmedOrder.emailStatus === 'failed' && (
                  <>Your order was saved successfully, so no need to place it again.</>
                )}
              </p>

              {confirmedOrder.emailStatus === 'failed' && (
                <div
                  role="alert"
                  className="mt-5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-left text-xs text-amber-800"
                >
                  <p className="font-medium uppercase">Confirmation email pending</p>
                  <p className="mt-2 text-[0.82rem] leading-relaxed">
                    We couldn't send the confirmation to{' '}
                    <span className="font-medium">{confirmedOrder.email}</span> right now. Please save
                    your order number below and contact{' '}
                    <a href="mailto:support@jupyterlabs.net" className="underline">
                      support@jupyterlabs.net
                    </a>{' '}
                    if you don't receive it within an hour. You can also track this order at{' '}
                    <Link to={`/track/${confirmedOrder.orderNumber}`} className="underline">
                      /track/{confirmedOrder.orderNumber}
                    </Link>
                    .
                  </p>
                </div>
              )}

              <div className="mt-6 rounded-2xl border border-line bg-section p-4 text-left">
                <div className="flex items-center justify-between text-xs uppercase text-muted">
                  <span>Order #</span>
                  <span className="text-ink">{confirmedOrder.orderNumber}</span>
                </div>
                <div className="mt-3 flex items-center justify-between font-display text-base">
                  <span className="text-ink">Total paid</span>
                  <span className="text-ink">{formatPrice(confirmedOrder.total)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={closeAndGoHome}
                className="btn-grad mt-7 w-full rounded-full bg-ink py-3.5 text-sm font-medium text-bg transition-colors hover:bg-accent"
              >
                Continue shopping
              </button>

              <p className="mt-5 text-[0.71rem] uppercase text-muted">
                For laboratory R&D use only
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
