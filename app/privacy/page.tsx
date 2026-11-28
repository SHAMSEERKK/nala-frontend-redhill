import type { Metadata } from "next";
import Link from "next/link";
import PolicyPage, { PolicySection } from "@/components/PolicyPage";
import { details } from "@/components/restaurant-details";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How NALA collects, uses and looks after your personal information when you book a table, get in touch or visit this site.",
  alternates: { canonical: "/privacy" },
};

const address = details.address.join(" ");
const tel = `tel:${details.phone.replaceAll(" ", "")}`;

// placeholder draft, not legal advice: confirm the retention periods and name the booking and email
// systems once the booking form is connected, then have it reviewed before launch
export default function Privacy() {
  return (
    <PolicyPage
      href="/privacy"
      title="Privacy Policy"
      updated="29 November 2026"
      intro={
        <p>How we collect, use and look after your personal information when you book a table, get in touch or visit this site.</p>
      }
    >
      <PolicySection id="who-we-are" title="Who we are">
        <p>
          NALA (“we” or “us”) is the restaurant at {address}. We decide how your personal information is used, which makes us
          its controller under UK data protection law.
        </p>
        <p>
          For any question about your information, email <a href={`mailto:${details.email}`}>{details.email}</a>, call{" "}
          <a href={tel}>{details.phone}</a> or write to us at the address above.
        </p>
      </PolicySection>

      <PolicySection id="what-we-collect" title="What we collect">
        <ul>
          <li>
            <strong>When you request a table:</strong> your name and phone number, the date, time and size of your party, and
            anything you add in the notes, such as an occasion or an allergy.
          </li>
          <li>
            <strong>When you call or email us:</strong> your contact details and whatever you choose to tell us.
          </li>
          <li>
            <strong>When you visit this site:</strong> the company that hosts it keeps basic technical records, such as your IP
            address and the pages you request, to keep the site running and secure. We don’t use analytics, advertising or
            social media trackers.
          </li>
        </ul>
      </PolicySection>

      <PolicySection id="how-we-use-it" title="How we use it">
        <ul>
          <li>
            <strong>To look after your booking:</strong> calling you to confirm it, holding your table and telling you if
            anything changes. We need your details to do what you’ve asked us to.
          </li>
          <li>
            <strong>To run the restaurant and this site:</strong> keeping a record of bookings and keeping the site secure.
            These are our legitimate interests, and we make sure they never outweigh yours.
          </li>
          <li>
            <strong>To meet our legal obligations</strong>, where the law requires us to keep or share information.
          </li>
        </ul>
        <p>We don’t use your details for marketing, and we never sell them.</p>
      </PolicySection>

      <PolicySection id="allergies" title="Allergies and health information">
        <p>
          If you tell us about an allergy or another health need, the law treats that as special category information. We use
          it only with your explicit consent, which you give by telling us, and only to prepare your meal safely.
        </p>
        <p>
          You can withdraw your consent at any time by asking us to delete the note, although we may then be unable to adapt
          dishes for you.
        </p>
      </PolicySection>

      <PolicySection id="sharing" title="Who we share it with">
        <p>
          We share your information only with the companies that help us run the restaurant and this site, such as our website
          host and the systems we use for bookings and email. They may use it only to provide their service to us, and must keep
          it secure.
        </p>
        <p>
          Some of these companies may store information outside the UK. When they do, we make sure it has the protection UK law
          requires. We’ll also share information when the law requires it, for example with the police.
        </p>
      </PolicySection>

      <PolicySection id="how-long" title="How long we keep it">
        <ul>
          <li>
            <strong>Booking details:</strong> up to 12 months after your visit, so we can answer any questions about it.
          </li>
          <li>
            <strong>Allergy and dietary notes:</strong> deleted once your visit has passed.
          </li>
          <li>
            <strong>Emails and messages:</strong> as long as we need them to reply to you, and no more than 12 months.
          </li>
        </ul>
      </PolicySection>

      <PolicySection id="your-browser" title="What this site keeps in your browser">
        <p>
          When you request a table, this site keeps a copy of your request in your browser so the confirmation page can show it,
          even if you refresh. It stays on your device and is cleared when you close the tab. Our{" "}
          <Link href="/cookies">Cookie Policy</Link> has the details.
        </p>
      </PolicySection>

      <PolicySection id="your-rights" title="Your rights">
        <p>Under UK data protection law, you can ask us to:</p>
        <ul>
          <li>give you a copy of the information we hold about you</li>
          <li>correct anything that’s wrong</li>
          <li>delete it</li>
          <li>limit how we use it, or stop using it</li>
          <li>send it to you, or to another organisation, in a format that’s easy to reuse</li>
        </ul>
        <p>
          Contact us using the details above and we’ll reply within one month. If you’re unhappy with how we’ve handled your
          information, please tell us first. You can also complain to the Information Commissioner’s Office at{" "}
          <a href="https://ico.org.uk">ico.org.uk</a> or on 0303 123 1113.
        </p>
      </PolicySection>

      <PolicySection id="changes" title="Changes to this policy">
        <p>If anything changes, we’ll update this page and the date at the top.</p>
      </PolicySection>
    </PolicyPage>
  );
}
