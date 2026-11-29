"use client";

import Link from "next/link";
import BookingButton from "./BookingButton";
import { bookingHandoff, fromDay, guestsLabel } from "./booking";
import Confirmation, { Arrow, CallUs, ConfirmationPending, goldButton, outlineButton } from "./Confirmation";
import { useHandoff } from "./handoff";

const dateFormat = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

// The booking confirmation page's content: the request the booking form just handed over.
export default function BookingConfirmation() {
  const booking = useHandoff(bookingHandoff);

  if (booking === undefined) return <ConfirmationPending />;

  if (!booking) {
    return (
      <Confirmation
        eyebrow="Reservations"
        title="No request to show"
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

  const rows: [string, string][] = [
    ["Date", dateFormat.format(fromDay(booking.date))],
    ["Time", booking.time],
    ["Guests", guestsLabel(booking.guests)],
    ["Name", booking.name],
    ["Phone", booking.phone],
  ];
  if (booking.notes) rows.push(["Occasion or allergies", booking.notes]);

  return (
    <Confirmation
      eyebrow="Request received"
      title={`Thank you, ${booking.name.split(" ")[0]}.`}
      intro="We have your request, and we’ll call you to confirm your table."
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
        Need to change anything? Call us on <CallUs />.
      </p>
    </Confirmation>
  );
}
