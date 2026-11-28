import type { Metadata } from "next";
import PolicyPage, { PolicyDetails, PolicySection } from "@/components/PolicyPage";

export const metadata: Metadata = {
  title: "Cookie Policy",
  description: "What the NALA website stores in your browser, and why you won’t see a cookie banner here.",
  alternates: { canonical: "/cookies" },
};

// what the site actually stores: the booking hand-off in components/booking.ts. Update this page,
// and add a consent step, before adding analytics or any other non-essential cookies
const bookingStorage = [
  { label: "Name", value: "nala:booking" },
  { label: "Type", value: "Session storage" },
  { label: "Purpose", value: "Keeps your latest booking request so the confirmation page can show it, even after a refresh" },
  { label: "Kept", value: "Until you close the tab" },
];

export default function Cookies() {
  return (
    <PolicyPage
      href="/cookies"
      title="Cookie Policy"
      updated="29 November 2026"
      intro={<p>What this site stores in your browser, and why you won’t see a cookie banner here.</p>}
    >
      <PolicySection id="what-cookies-are" title="What cookies are">
        <p>
          Cookies are small files a website saves in your browser. Sites can also keep information in your browser’s storage.
          The same rules apply to both, so this page covers them together.
        </p>
      </PolicySection>

      <PolicySection id="what-we-use" title="What this site uses">
        <p>
          This site doesn’t set any cookies, and it doesn’t use analytics, advertising or social media trackers. Its fonts and
          images come from our own site, not from other companies.
        </p>
        <p>It keeps one item in your browser’s session storage, and only after you request a table:</p>
        <PolicyDetails rows={bookingStorage} />
      </PolicySection>

      <PolicySection id="no-banner" title="Why there’s no cookie banner">
        <p>
          UK law (the Privacy and Electronic Communications Regulations) doesn’t require consent for storage that’s strictly
          necessary to give you something you’ve asked for, such as showing your booking request back to you. As that’s all
          this site stores, there’s nothing to ask permission for.
        </p>
      </PolicySection>

      <PolicySection id="other-sites" title="Other sites">
        <p>If you follow a link to another site, such as Google Maps for directions, that site’s own cookie policy applies.</p>
      </PolicySection>

      <PolicySection id="managing" title="Managing cookies">
        <p>
          You can block or clear cookies and site data in your browser’s settings. If you block storage, you can still book a
          table; the confirmation just won’t reappear if you refresh the page.
        </p>
      </PolicySection>

      <PolicySection id="changes" title="If this changes">
        <p>
          If we ever add cookies that aren’t strictly necessary, such as analytics, we’ll update this page and ask for your
          permission before setting them.
        </p>
      </PolicySection>
    </PolicyPage>
  );
}
