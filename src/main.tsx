import { StrictMode, Suspense, lazy, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import WelcomeModal from './components/WelcomeModal.tsx'
import ImageReveal from './components/ImageReveal.tsx'
import { CartProvider } from './lib/CartContext.tsx'
import { AuthProvider } from './lib/AuthContext.tsx'
// Not lazy, unlike every route below: this is the fallback, and a fallback that
// has to fetch a chunk is useless in the case it most needs to cover — an
// index.html whose asset hashes are no longer on the origin. See NotFound.tsx.
import NotFound from './pages/NotFound.tsx'

// Code-split secondary routes so the landing page ships the smallest possible
// initial bundle. The homepage (App) stays eager to protect its LCP.
const Shop = lazy(() => import('./pages/Shop.tsx'))
const ProductDetail = lazy(() => import('./pages/ProductDetail.tsx'))
const Cart = lazy(() => import('./pages/Cart.tsx'))
const Checkout = lazy(() => import('./pages/Checkout.tsx'))
const OrderTracking = lazy(() => import('./pages/OrderTracking.tsx'))
const PaymentCapture = lazy(() => import('./pages/PaymentCapture.tsx'))
const MyOrders = lazy(() => import('./pages/MyOrders.tsx'))
const SignIn = lazy(() => import('./pages/SignIn.tsx'))
const Register = lazy(() => import('./pages/Register.tsx'))
const ForgotPassword = lazy(() => import('./pages/ForgotPassword.tsx'))
const ResetPassword = lazy(() => import('./pages/ResetPassword.tsx'))
const Contact = lazy(() => import('./pages/Contact.tsx'))
const AboutUs = lazy(() => import('./pages/AboutUs.tsx'))
const Research = lazy(() => import('./pages/Research.tsx'))
const CompoundFinder = lazy(() => import('./pages/CompoundFinder.tsx'))
const Wholesale = lazy(() => import('./pages/Wholesale.tsx'))
const PressRelease = lazy(() => import('./pages/PressRelease.tsx'))
const RefundPolicy = lazy(() => import('./pages/RefundPolicy.tsx'))
const ShippingPolicy = lazy(() => import('./pages/ShippingPolicy.tsx'))
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy.tsx'))
const TermsOfService = lazy(() => import('./pages/TermsOfService.tsx'))

/**
 * Reset scroll position on route change.
 *
 * BrowserRouter does not do this, so following a footer/CTA link from halfway
 * down one page dropped the visitor halfway down the next one. Hash navigations
 * (/#about) are skipped — Navbar's own effect scrolls those to their section.
 */
function ScrollToTop() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    if (hash) return
    const lenis = (window as unknown as { __lenis?: { scrollTo: (t: number, o?: object) => void } }).__lenis
    if (lenis) lenis.scrollTo(0, { immediate: true })
    else window.scrollTo(0, 0)
  }, [pathname, hash])
  return null
}

function RouteFallback() {
  return (
    <div
      className="grid min-h-screen max-lg:min-h-svh place-items-center bg-bg"
      role="status"
      aria-live="polite"
      aria-label="Loading"
    >
      {/* `is-round` opts this out of the global zero-radius reset. A spinner is
          the one shape on the site that has to stay a circle — squared off, a
          rotating bordered box reads as a glitch rather than as loading. */}
      <span className="is-round h-8 w-8 animate-spin border-2 border-line border-t-ink" />
    </div>
  )
}

/**
 * After a deploy, a phone still holding the previous page asks for script files
 * that are gone, and every section in them renders as nothing. Reload once to
 * pick up the current build; the timestamp stops it looping when offline.
 */
window.addEventListener('vite:preloadError', (e) => {
  try {
    if (Date.now() - Number(sessionStorage.getItem('jl:reloaded') ?? 0) < 60_000) return
    sessionStorage.setItem('jl:reloaded', String(Date.now()))
  } catch {
    return
  }
  e.preventDefault()
  window.location.reload()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <ScrollToTop />
          <ImageReveal />
          <a
            href="#main-content"
            className="sr-only z-[100] rounded-full bg-ink px-5 py-3 text-[16px] uppercase text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
          >
            Skip to content
          </a>
          {/* Outside <Routes> so it is armed by the first page the visitor
              lands on, whichever that is, and is not remounted by navigation. */}
          <WelcomeModal />
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<App />} />
              <Route path="/products" element={<Shop />} />
              {/* The catalogue used to live at /shop. It is in the published
                  sitemap and may have external links, so the old path stays as a
                  permanent client-side redirect rather than becoming a 404. */}
              <Route path="/shop" element={<Navigate to="/products" replace />} />
              <Route path="/products/:slug" element={<ProductDetail />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/track" element={<OrderTracking />} />
              <Route path="/track/:orderNumber" element={<OrderTracking />} />
              <Route path="/orders" element={<MyOrders />} />
              <Route path="/payment-capture/:token" element={<PaymentCapture />} />
              <Route path="/signin" element={<SignIn />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              {/* Path fixed by the backend: the reset email links to
                  https://<storefront>/reset-password?token=… */}
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/about" element={<AboutUs />} />
              <Route path="/about-us" element={<Navigate to="/about" replace />} />
              {/* Research areas were a homepage band at /#research until they
                  got their own page. */}
              <Route path="/research" element={<Research />} />
              {/* Guided catalogue finder — three questions about the research,
                  then real matches from PRODUCTS. See lib/compoundFinder.ts. */}
              <Route path="/compound-finder" element={<CompoundFinder />} />
              <Route path="/wholesale" element={<Wholesale />} />
              <Route path="/press-release" element={<PressRelease />} />
              <Route path="/refund-policy" element={<RefundPolicy />} />
              <Route path="/shipping-policy" element={<ShippingPolicy />} />
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/terms-of-service" element={<TermsOfService />} />
              {/* Catch-all. Must stay last — React Router v6 ranks static
                  segments above a wildcard regardless of order, but keeping it
                  here makes that obvious to the next person editing the list.
                  Without it an unmatched path renders null, which is a white
                  screen indistinguishable from a crashed bundle. */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
