import { http } from './http'
import type {
  CreateOrderRequest,
  CreateOrderResponse,
  OrderDetailResponse,
  OrdersByEmailResponse,
} from '../types/api'

/**
 * Clean an order number as a customer would paste it. Confirmation emails and
 * receipts show it as "#ORD-…", and copying that brings the "#" along — sent
 * as-is it becomes %23 in the path and the backend 404s on a real order. Also
 * drops whitespace (including spaces inside a pasted number) and upper-cases,
 * since the backend's numbers are always upper-case.
 */
export const normalizeOrderNumber = (raw: string) =>
  raw.replace(/\s+/g, '').replace(/^#+/, '').toUpperCase()

/** Order endpoints — see API_DOCUMENTATION-USER-ORDER § Orders. */
export const orderService = {
  /** POST /api/user-orders — primary checkout. `orderId`/`orderNumber` in the response are the same order-number string. */
  create: (body: CreateOrderRequest) =>
    http.post<CreateOrderResponse>('/api/user-orders', body).then((r) => r.data),

  /** GET /api/user-orders/:orderNumber — full order + items + payments. 404 if not found. */
  getByNumber: (orderNumber: string) =>
    http
      .get<OrderDetailResponse>(
        `/api/user-orders/${encodeURIComponent(normalizeOrderNumber(orderNumber))}`,
      )
      .then((r) => r.data),

  /** GET /api/user-orders/by-email?email=… — order history (newest first, max 200). */
  getByEmail: (email: string) =>
    http
      .get<OrdersByEmailResponse>('/api/user-orders/by-email', { params: { email } })
      .then((r) => r.data),
}
