import type { Metadata } from "next";
import BookingConfirmation from "@/components/BookingConfirmation";
import PageCover from "@/components/PageCover";

export const metadata: Metadata = {
  title: "Request Received",
  // shown to one guest just after they book, so kept out of search results
  robots: { index: false },
};

export default function ReservationConfirmed() {
  return (
    <main>
      <PageCover>
        <BookingConfirmation />
      </PageCover>
    </main>
  );
}
