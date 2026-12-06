// Events from the restaurant's system (the RMS public API): what's on, one event with what is
// left to book, and booking tickets or a table. Places left, prices and arrival times are all
// decided by the server, so the site can never sell a place that isn't there.
//
// Browser only, like the table booking: every call runs from an effect or an event.

import { branchId, request } from "./rms-api";

export type EventTable = { id: string; name: string; seats: number; price: string | null; left: number };
export type EventSlot = { time: string; left: number };
export type EventMenuItem = { name: string; note: string; price: string | null };

export type NalaEvent = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  image_url: string | null;
  /** the restaurant's local time, with its offset: 2026-12-20T21:00:00+00:00 */
  starts_at: string;
  ends_at: string;
  pricing: "free" | "paid";
  from_price: string | null;
  sold_out: boolean;
  currency: string;
};

export type NalaEventDetail = NalaEvent & {
  description: string;
  good_to_know: string[];
  tickets: { price: string | null; left: number; max_per_booking: number } | null;
  tables: EventTable[];
  /** null: everyone arrives at the start */
  slots: EventSlot[] | null;
  menu: EventMenuItem[];
};

export type EventBookingRequest = {
  kind: "tickets" | "table";
  table_type?: string;
  quantity: number;
  slot_time?: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  special_requests: string;
};

export type EventBookingConfirmation = {
  reference: string;
  event: { title: string; starts_at: string };
  kind: "tickets" | "table";
  table: string | null;
  quantity: number;
  guest_count: number;
  slot_time: string | null;
  total: string | null;
  customer_name: string;
};

const base = `/branches/${encodeURIComponent(branchId)}/events`;

export const fetchEvents = (signal?: AbortSignal) => request<NalaEvent[]>(`${base}/`, { signal });

export const fetchEvent = (slug: string, signal?: AbortSignal) =>
  request<NalaEventDetail>(`${base}/${encodeURIComponent(slug)}/`, { signal });

export const bookEvent = (slug: string, body: EventBookingRequest, idempotencyKey: string) =>
  request<EventBookingConfirmation>(`${base}/${encodeURIComponent(slug)}/bookings/`, {
    method: "POST",
    body: JSON.stringify(body),
    headers: { "Idempotency-Key": idempotencyKey },
  });

// --- formatting (the API's times are already the restaurant's local time) ---------------

function parts(iso: string) {
  const [date = "", time = ""] = iso.split("T");
  const [y = 2000, m = 1, d = 1] = date.split("-").map(Number);
  const [hh = 0, mm = 0] = time.split(":").map(Number);
  return { day: new Date(Date.UTC(y, m - 1, d)), hh, mm };
}

const utc = { timeZone: "UTC" } as const;

export function eventDateParts(event: NalaEvent) {
  const { day } = parts(event.starts_at);
  const fmt = (opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { ...opts, ...utc }).format(day);
  return { weekday: fmt({ weekday: "short" }), day: fmt({ day: "numeric" }), month: fmt({ month: "short" }) };
}

export function eventLongDate(event: NalaEvent) {
  return new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", ...utc }).format(
    parts(event.starts_at).day,
  );
}

function clock(iso: string) {
  const { hh, mm } = parts(iso);
  const h12 = hh % 12 || 12;
  return `${h12}${mm ? `:${String(mm).padStart(2, "0")}` : ""} ${hh < 12 ? "am" : "pm"}`;
}

export function eventTimes(event: NalaEvent) {
  return `${clock(event.starts_at)} – ${clock(event.ends_at)}`;
}

export const money = (amount: string | number) => {
  const value = Number(amount);
  return `£${Number.isInteger(value) ? value : value.toFixed(2)}`;
};

/** The tag on the card: Free, From £10, or Sold out. */
export function priceTag(event: NalaEvent) {
  if (event.sold_out) return "Sold out";
  if (event.pricing === "free") return "Free";
  return event.from_price ? `From ${money(event.from_price)}` : "";
}

/** The description's paragraphs (staff leave a blank line between them). */
export function paragraphs(text: string) {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
}
