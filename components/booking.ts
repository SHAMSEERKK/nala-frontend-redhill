import { createHandoff } from "./handoff";

// A booking request, handed from the booking form to its confirmation page.

export type Booking = {
  name: string;
  phone: string;
  guests: string;
  /** local calendar day, yyyy-mm-dd */
  date: string;
  time: string;
  notes: string;
};

export const confirmationPath = "/reservation/confirmed";
export const bookingHandoff = createHandoff<Booking>("nala:booking");

export const guestsLabel = (g: string) => (g === "7+" ? "7 or more guests" : g === "1" ? "1 guest" : `${g} guests`);

const pad = (n: number) => String(n).padStart(2, "0");
export const toDay = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromDay = (day: string) => {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d);
};
