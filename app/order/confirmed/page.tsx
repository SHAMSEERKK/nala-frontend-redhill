import type { Metadata } from "next";
import OrderConfirmation from "@/components/OrderConfirmation";
import PageCover from "@/components/PageCover";

export const metadata: Metadata = {
  title: "Order Received",
  // shown to one guest just after they order, so kept out of search results
  robots: { index: false },
};

export default function OrderConfirmed() {
  return (
    <main>
      <PageCover>
        <OrderConfirmation />
      </PageCover>
    </main>
  );
}
