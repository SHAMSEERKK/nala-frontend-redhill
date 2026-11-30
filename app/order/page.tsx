import type { Metadata } from "next";
import { CallUs } from "@/components/Confirmation";
import OrderMenu from "@/components/OrderMenu";
import RoyalFrame from "@/components/RoyalFrame";

export const metadata: Metadata = {
  title: "Order Online",
  description:
    "Order from NALA for delivery: Kerala curries, biryanis, dosas and tandoori, cooked to order and brought to your door. No account needed.",
  alternates: { canonical: "/order" },
};

// The dishes run under the header as the page scrolls, so the header fills in with the page colour then,
// as on the text pages (data-text-page). Its animations play briskly: it's a page to use, not linger on;
// and they wait until the order menu has rendered (data-reveal-wait, see OrderMenu).
export default function OrderPage() {
  return (
    <main data-text-page data-reveal-pace="brisk" data-reveal-wait>
      <OrderMenu>
        <aside className="relative border border-gold/40 px-6 py-8 text-center sm:px-12 sm:py-10">
          <RoyalFrame />
          <p data-reveal="rise" className="text-11 font-medium tracking-widest text-gold uppercase">
            Allergens
          </p>
          <p data-reveal="lines" className="mx-auto mt-3 max-w-xl text-16 leading-[1.5] text-pretty text-sand">
            If you have an allergy, please call us on <CallUs /> before you order. We take every care, but some dishes
            may contain traces of allergens or nuts, and alcohol may be present in certain dishes.
          </p>
          <p data-reveal="rise" className="mt-3 text-14 text-white">
            All prices include VAT.
          </p>
        </aside>
      </OrderMenu>
    </main>
  );
}
