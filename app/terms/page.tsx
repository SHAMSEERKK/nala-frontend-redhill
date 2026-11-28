import type { Metadata } from "next";
import Link from "next/link";
import PolicyPage, { PolicySection } from "@/components/PolicyPage";
import { details } from "@/components/restaurant-details";

export const metadata: Metadata = {
  title: "Terms of Use",
  description: "The terms for using the NALA website. Booking a table is covered by our Booking Policy.",
  alternates: { canonical: "/terms" },
};

const address = details.address.join(" ");

// placeholder draft, not legal advice: have it reviewed before launch
export default function Terms() {
  return (
    <PolicyPage
      href="/terms"
      title="Terms of Use"
      updated="29 November 2026"
      intro={
        <p>
          The terms for using this website. Booking a table is covered by our <Link href="/booking-policy">Booking Policy</Link>.
        </p>
      }
    >
      <PolicySection id="about" title="About these terms">
        <p>
          This website is run by NALA, the restaurant at {address}. By using it, you agree to these terms. If you don’t agree,
          please don’t use the site.
        </p>
      </PolicySection>

      <PolicySection id="using-the-site" title="Using this site">
        <p>
          You’re welcome to use this site to find out about the restaurant and to request a table. Please don’t misuse it, for
          example by trying to break into it, disrupt it or copy its content in bulk.
        </p>
      </PolicySection>

      <PolicySection id="bookings" title="Bookings">
        <p>
          A booking request made on this site isn’t confirmed until we call you to confirm it. Bookings are covered by our{" "}
          <Link href="/booking-policy">Booking Policy</Link>.
        </p>
      </PolicySection>

      <PolicySection id="menus" title="Menus, prices and allergens">
        <p>
          Our menus change with the seasons, so the dishes and prices on this site are a guide and may differ on the day. Always
          ask our team about allergens before you order, rather than relying on this site.
        </p>
      </PolicySection>

      <PolicySection id="our-content" title="Our content">
        <p>
          The text, photographs, logo and horseman emblem on this site belong to us or to the people who license them to us.
          Please don’t copy or reuse them without our permission.
        </p>
      </PolicySection>

      <PolicySection id="other-sites" title="Links to other sites">
        <p>We link to other sites, such as Google Maps, for your convenience. We’re not responsible for their content.</p>
      </PolicySection>

      <PolicySection id="liability" title="Our liability">
        <p>
          We work to keep this site accurate and available, but we can’t promise it will always be either. We’re not liable for
          any loss that comes from using it, except where the law doesn’t allow us to limit our liability.
        </p>
        <p>
          Nothing in these terms limits our liability for death or personal injury caused by our negligence, for fraud, or for
          anything else the law doesn’t allow us to exclude. Your rights as a consumer aren’t affected.
        </p>
      </PolicySection>

      <PolicySection id="law" title="The law that applies">
        <p>
          These terms are governed by the law of England and Wales. If you live elsewhere in the UK, you can also bring a claim
          in the courts where you live.
        </p>
      </PolicySection>

      <PolicySection id="changes" title="Changes to these terms">
        <p>
          We may update these terms from time to time; the date at the top shows the latest version. Questions? Email{" "}
          <a href={`mailto:${details.email}`}>{details.email}</a>.
        </p>
      </PolicySection>
    </PolicyPage>
  );
}
