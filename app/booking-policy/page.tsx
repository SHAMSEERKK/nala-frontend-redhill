import type { Metadata } from "next";
import Link from "next/link";
import PolicyPage, { PolicySection } from "@/components/PolicyPage";
import { details } from "@/components/restaurant-details";

export const metadata: Metadata = {
  title: "Booking Policy",
  description: "How bookings work at NALA, from reserving a table to changing it and telling us about allergies.",
  alternates: { canonical: "/booking-policy" },
};

const tel = `tel:${details.phone.replaceAll(" ", "")}`;

// placeholder: the 15-minute hold and 24 hours' notice are proposals for NALA to confirm. Where this
// overlaps the FAQ (components/Faq.tsx) it says the same thing, so keep the two in step
export default function BookingPolicy() {
  return (
    <PolicyPage
      href="/booking-policy"
      title="Booking Policy"
      updated="29 November 2026"
      intro={<p>How bookings work at NALA, from reserving a table to telling us about allergies.</p>}
    >
      <PolicySection id="making-a-booking" title="Making a booking">
        <p>
          Choose a date, the number of guests, a time and how long you’d like to stay, then leave your name, number and email.
          We only offer times when a suitable table is free for your whole visit, and we choose the table for your party.
          Your booking is made straight away and shown with its reference. If we ever need to check a request first, we’ll say
          so and confirm it shortly. You can also book by calling us on <a href={tel}>{details.phone}</a>.
        </p>
        <p>Booking is free: we don’t ask for card details or a deposit online.</p>
        <p>Our opening hours: {details.hours}</p>
      </PolicySection>

      <PolicySection id="groups" title="Groups of seven or more">
        <p>For seven or more guests, please call us so we can plan the evening and seat you together.</p>
      </PolicySection>

      <PolicySection id="on-the-day" title="On the day">
        <p>
          We’ll hold your table for 15 minutes after your booking time. If you’re running late, call us and we’ll do our best to
          keep it for you.
        </p>
      </PolicySection>

      <PolicySection id="changes" title="Changing or cancelling">
        <p>
          Call us on <a href={tel}>{details.phone}</a> and we’ll move or cancel your booking. Please let us know as early as you
          can, ideally at least 24 hours before, so we can offer the table to another guest.
        </p>
      </PolicySection>

      <PolicySection id="allergies" title="Allergies and dietary needs">
        <p>
          Tell us about any allergies or dietary needs when you book, using the notes, and again when you arrive. Our team will
          talk you through the dishes that suit you and can tell you which allergens each dish contains.
        </p>
        <p>
          Our dishes are prepared in a kitchen that handles common allergens, so we can’t guarantee that any dish is completely
          free from traces.
        </p>
        <p>
          We keep allergy notes only for your visit. Our <Link href="/privacy">Privacy Policy</Link> explains how we look after
          them.
        </p>
      </PolicySection>

      <PolicySection id="occasions" title="Special occasions">
        <p>
          Mention the occasion when you book, or email <a href={`mailto:${details.email}`}>{details.email}</a> for larger
          celebrations and we’ll plan the details with you.
        </p>
      </PolicySection>

      <PolicySection id="dress-code" title="Dress code">
        <p>There’s no formal dress code. Come as you are and make an evening of it.</p>
      </PolicySection>
    </PolicyPage>
  );
}
