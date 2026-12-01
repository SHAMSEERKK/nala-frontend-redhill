"use client";

import Link from "next/link";
import BookingButton from "./BookingButton";
import { bookingHandoff, dateIn, guestsLabel, timeIn } from "./booking";
import Confirmation, { Arrow, CallUs, ConfirmationPending, goldButton, outlineButton } from "./Confirmation";
import { useHandoff } from "./handoff";

// The booking confirmation page's content: the booking the restaurant's system just made, as the
// form handed it over. Times are shown in the restaurant's time zone.
export default function BookingConfirmation() {
  const booking = useHandoff(bookingHandoff);

  if (booking === undefined) return <ConfirmationPending />;

  // nothing handed over, or a request kept from before bookings went live (no reference)
  if (!booking || typeof booking.reference !== "string" || typeof booking.start !== "string") {
    return (
      <Confirmation
        eyebrow="Reservations"
        title="No booking to show"
        intro={
          <>
            Your booking details appear here just after you reserve a table. To book, use the button below or call
            us on <CallUs />.
          </>
        }
        actions={
          <>
            <BookingButton className={goldButton}>
              Reserve a Table
              <Arrow />
            </BookingButton>
            <Link href="/menu" className={outlineButton}>
              View the Menu
            </Link>
          </>
        }
      />
    );
  }

  const tz = booking.timezone;
  const confirmed = booking.status === "confirmed";
  const rows: [string, string][] = [
    ["Reference", booking.reference],
    ["Restaurant", booking.restaurant],
    ["Date", dateIn(booking.start, tz)],
    ["Time", `${timeIn(booking.start, tz)} – ${timeIn(booking.end, tz)}`],
    ["Guests", guestsLabel(booking.guests)],
  ];
  rows.push(["Name", booking.name], ["Phone", booking.phone_number], ["Email", booking.email]);
  if (booking.notes) rows.push(["Occasion or allergies", booking.notes]);

  return (
    <Confirmation
      eyebrow={confirmed ? "Table booked" : "Request received"}
      title={`Thank you, ${booking.name.split(" ")[0]}.`}
      intro={
        confirmed ? (
          <>
            Your table is booked. Please quote <span className="whitespace-nowrap text-white">{booking.reference}</span>{" "}
            if you need to change anything.
          </>
        ) : (
          <>
            We&rsquo;re holding your table while we check your request, and we&rsquo;ll be in touch shortly to confirm
            it. Your reference is <span className="whitespace-nowrap text-white">{booking.reference}</span>.
          </>
        )
      }
      rows={rows}
      actions={
        <>
          <Link href="/menu" className={goldButton}>
            View the Menu
            <Arrow />
          </Link>
          <Link href="/" className={outlineButton}>
            Back to Home
          </Link>
        </>
      }
    >
      <p data-reveal="rise" className="mt-6 text-14 text-pretty text-sand">
        Running late, or need to change or cancel? Call us on <CallUs /> and let us know, so we can keep your
        table or offer it to another guest.
      </p>
    </Confirmation>
  );
}
