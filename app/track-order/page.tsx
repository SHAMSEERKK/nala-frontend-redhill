import type { Metadata } from "next";
import PageCover from "@/components/PageCover";
import TrackOrder from "@/components/TrackOrder";

export const metadata: Metadata = {
  title: "Track Your Order",
  // one guest's private order: kept out of search results, and no referrer is sent onwards
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

// Opened from the "Track Your Order" button in the confirmation email: /track-order#<token>.
export default function TrackOrderPage() {
  return (
    <main>
      <PageCover>
        <TrackOrder />
      </PageCover>
    </main>
  );
}
