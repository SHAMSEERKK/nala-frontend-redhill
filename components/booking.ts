import { createHandoff } from "./handoff";

// A booking made in the restaurant's booking system, handed from the booking form to its
// confirmation page (the server's answer, so the page shows what was really booked).

export type Booking = {
  /** the restaurant's reference, e.g. R-7K3QX */
  reference: string;
  /** confirmed at once, or a request staff approve (when the restaurant confirms by hand) */
  status: "confirmed" | "pending_approval";
  restaurant: string;
  /** the restaurant's phone, if it has one */
  phone: string;
  /** IANA time zone the times are shown in (the restaurant's, never the browser's) */
  timezone: string;
  /** ISO instants */
  start: string;
  end: string;
  guests: number;
  name: string;
  phone_number: string;
  email: string;
  notes: string;
};

export const confirmationPath = "/reservation/confirmed";
export const bookingHandoff = createHandoff<Booking>("nala:booking");

export const guestsLabel = (g: number) => (g === 1 ? "1 guest" : `${g} guests`);

const pad = (n: number) => String(n).padStart(2, "0");
/** local calendar day, yyyy-mm-dd */
export const toDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

/** "1 h", "1 h 30", "45 min" */
export const durationLabel = (minutes: number) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m}` : `${h} h`;
};

/** "19:00" in the restaurant's time zone */
export const timeIn = (iso: string, timeZone: string) =>
  new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone }).format(
    new Date(iso),
  );

/** "Thursday 3 December 2026" in the restaurant's time zone */
export const dateIn = (iso: string, timeZone: string) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone }).format(
    new Date(iso),
  );

