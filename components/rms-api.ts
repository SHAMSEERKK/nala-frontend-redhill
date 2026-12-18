// The restaurant's booking system (the RMS public API): branches, live availability, the tables
// free for a time, and holding then confirming a table. Availability, opening hours, durations,
// table capacity and double-booking are all decided by the server; this module only carries the
// requests, so the site can never offer a table the restaurant can't seat.
//
// Browser only: every call runs from an event or effect, never while prerendering.

const baseUrl = (process.env.NEXT_PUBLIC_RMS_API_URL ?? "http://localhost:8000/api/v1/public").replace(/\/$/, "");

/**
 * The branch this website serves. Single-branch for now: "default", which the restaurant's
 * system resolves to its website branch (WEBSITE_BRANCH_CODE in the backend, currently
 * Redhill), so the site needs no branch id. Every request below uses this one key; to make
 * the site serve a specific branch again (per-branch subdomains), set NEXT_PUBLIC_RMS_BRANCH_ID
 * to that branch's id.
 */
export const branchId = process.env.NEXT_PUBLIC_RMS_BRANCH_ID || "default";

export type Branch = {
  id: string;
  slug: string;
  name: string;
  address_line1: string;
  address_line2: string;
  city: string;
  region: string;
  postal_code: string;
  phone: string;
  email: string;
  timezone: string;
  online_booking_enabled: boolean;
  min_guests: number;
  max_online_guests: number;
  max_advance_days: number;
  cancellation_policy: string;
};

export type Slot = {
  /** ISO instant with offset; what a hold is made for */
  start_at: string;
  end_at: string;
  /** "19:00-20:00", already in the restaurant's time zone */
  label: string;
  duration_minutes: number;
  available: boolean;
  reason_text: string;
  /** seats on tables still free for the whole stay (tables themselves are never shown) */
  seats_available: number;
};

export type Alternatives = {
  other_dates: { date: string; slots: Slot[] }[];
};

export type Availability = {
  date: string;
  closed: boolean;
  closed_reason: string;
  group_booking_required: boolean;
  timezone: string;
  duration_minutes: number;
  default_duration_minutes: number;
  allowed_durations: number[];
  flexible_duration_enabled: boolean;
  slots: Slot[];
  alternatives?: Alternatives;
};

export type Hold = { hold_id: string; hold_token: string; expires_at: string };

export type ConfirmedBooking = {
  reference: string;
  status: "confirmed" | "pending_approval";
  guest_count: number;
  start_at: string;
  end_at: string;
  customer_name: string;
  branch: { name: string; phone: string; timezone: string };
};

/** A refusal from the booking system, with its stable code (e.g. "table_unavailable"). */
export class BookingApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly code: string,
    readonly data: Record<string, unknown> = {},
  ) {
    super(message);
  }
}

const unreachable = "We couldn’t reach our booking system. Please try again, or call us to book.";

export async function request<T>(path: string, init: RequestInit & { signal?: AbortSignal } = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...init,
      headers: { Accept: "application/json", "Content-Type": "application/json", ...init.headers },
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new BookingApiError(unreachable, 0, "network_error");
  }
  if (response.status === 204) return undefined as T;
  const body = (await response.json().catch(() => ({}))) as Record<string, unknown>;
  if (!response.ok) {
    const firstFieldError = Object.values(body).flat().find((value) => typeof value === "string");
    const message =
      typeof body.detail === "string"
        ? body.detail
        : response.status === 429
          ? "Too many attempts. Please wait a minute and try again."
          : typeof firstFieldError === "string"
            ? firstFieldError
            : response.status >= 500
              ? unreachable
              : "Please check your booking details and try again.";
    throw new BookingApiError(message, response.status, String(body.code ?? "error"), body);
  }
  return body as T;
}

const query = (params: Record<string, string | number | undefined>) =>
  new URLSearchParams(
    Object.entries(params).flatMap(([key, value]) => (value === undefined ? [] : [[key, String(value)]])),
  ).toString();

/** This website's branch: its name, phone, time zone and online booking limits. */
export const fetchBranch = (id: string, signal?: AbortSignal) =>
  request<Branch>(`/branches/${encodeURIComponent(id)}/`, { signal });

export const fetchAvailability = (
  branch: string,
  params: { date: string; guests: number; duration_minutes?: number },
  signal?: AbortSignal,
) => request<Availability>(`/branches/${branch}/availability/?${query(params)}`, { signal });

export const createHold = (
  branch: string,
  body: {
    start_at: string;
    guest_count: number;
    duration_minutes?: number;
  },
  idempotencyKey: string,
) =>
  request<Hold>(`/branches/${branch}/holds/`, {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Idempotency-Key": idempotencyKey },
  });

export const confirmHold = (
  holdId: string,
  body: {
    hold_token: string;
    customer_name: string;
    customer_phone: string;
    customer_email: string;
    special_requests?: string;
  },
) => request<ConfirmedBooking>(`/holds/${holdId}/confirm/`, { method: "POST", body: JSON.stringify(body) });

/** Gives a held table back (best effort: an unconfirmed hold also expires by itself). */
export const releaseHold = (holdId: string, holdToken: string) =>
  request<void>(`/holds/${holdId}/release/`, { method: "POST", body: JSON.stringify({ hold_token: holdToken }) }).catch(
    () => undefined,
  );

/** Codes that mean "someone else just took it": refresh the choices and let the guest pick again. */
export const takenCodes = new Set(["table_unavailable", "slot_taken", "no_availability", "duplicate_request"]);

// --- online ordering ---------------------------------------------------------------------------

export type MenuVariant = { id: string; name: string; price: string };

export type MenuProduct = {
  id: string;
  name: string;
  description: string;
  price: string;
  /** absolute URL of the product photo, or null */
  image_url: string | null;
  diet: "" | "veg" | "vegan";
  spice: 0 | 1 | 2;
  is_available: boolean;
  variants: MenuVariant[];
};

/** card_online: pay now by card on Stripe's page; pay_on_delivery: cash at the door */
export type PaymentOption = "card_online" | "pay_on_delivery";

/** a whole-order deal; the server applies the best one when the order is placed */
export type MenuOffer = {
  name: string;
  kind: "percent_off" | "amount_off" | "free_delivery";
  value: string;
  min_subtotal: string;
};

export type Menu = {
  currency: string;
  accepting_orders: boolean;
  /** why ordering is closed, e.g. "… We take orders again tomorrow at 12:00." (blank when open) */
  closed_message?: string;
  /** deliveries only within this many miles of the restaurant; null or missing: no limit */
  delivery_radius_miles?: string | null;
  delivery_fee: string;
  minimum_order: string;
  max_quantity_per_item: number;
  payment_note: string;
  /** how guests may pay; missing on older servers: pay on delivery only */
  payment_options?: PaymentOption[];
  /** missing on older servers: no offers */
  offers?: MenuOffer[];
  categories: { id: string; name: string; description: string; items: MenuProduct[] }[];
};

export type OrderStatus =
  | "new"
  | "accepted"
  | "preparing"
  | "ready"
  | "out_for_delivery"
  | "completed"
  | "rejected"
  | "cancelled"
  // paying online: waiting for the card payment, or the guest left without paying
  | "awaiting_payment"
  | "payment_abandoned";

export type ApiOrder = {
  reference: string;
  status: OrderStatus;
  status_label: string;
  created_at: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_address: string;
  customer_notes: string;
  items: { name: string; variant_name: string; quantity: number; unit_price: string; line_total: string }[];
  subtotal: string;
  delivery_fee: string;
  /** taken off by an offer (missing on older servers) */
  discount?: string;
  offer_name?: string;
  total: string;
  currency: string;
  payment_method: string;
  payment_status: string;
  cancellation_reason: string;
  branch: { name: string; phone: string; timezone: string };
  /** placed order only: the order's private tracking token (also in the confirmation email) */
  tracking_token?: string | null;
  /** paying online: Stripe's payment page to send the guest to (the order is placed once paid) */
  payment_url?: string | null;
};

/** This website's branch menu: categories, products, options, delivery fee and minimum. */
export const fetchMenu = (branch: string, signal?: AbortSignal) =>
  request<Menu>(`/branches/${encodeURIComponent(branch)}/menu/`, { signal });

/** Whether the branch delivers to a postcode ("unknown": no limit set, or it can't be checked now). */
export type DeliveryCheck = { status: "delivers" | "refused" | "unknown"; message: string };

export const checkDelivery = (branch: string, postcode: string, signal?: AbortSignal) =>
  request<DeliveryCheck>(`/branches/${encodeURIComponent(branch)}/delivery-check/`, {
    method: "POST",
    body: JSON.stringify({ postcode }),
    signal,
  });

/** Places a delivery order. Prices are worked out by the server from the menu. */
export const placeOrder = (
  branch: string,
  body: {
    items: { item_id: string; variant_id?: string; quantity: number }[];
    customer_name: string;
    customer_email: string;
    customer_phone: string;
    delivery_address: string;
    customer_notes?: string;
    payment_method?: PaymentOption;
  },
  idempotencyKey: string,
) =>
  request<ApiOrder>(`/branches/${encodeURIComponent(branch)}/orders/`, {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Idempotency-Key": idempotencyKey },
  });

/**
 * The order a private tracking token opens, with its live status. The token travels in the request
 * body (never a URL a server would log); invalid, expired or revoked tokens get a 404.
 */
export const trackOrder = (token: string, signal?: AbortSignal) =>
  request<ApiOrder>("/track/", { method: "POST", body: JSON.stringify({ token }), signal });
