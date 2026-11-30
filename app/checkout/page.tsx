import type { Metadata } from "next";
import Link from "next/link";
import CheckoutForm from "@/components/CheckoutForm";

export const metadata: Metadata = {
  title: "Checkout",
  // one guest's order in progress, so kept out of search results
  robots: { index: false },
};

// A short heading, then the form, with the order beside them on desktop (CheckoutForm places its parts in
// this grid; a long order's extra height goes under the form, not between it and the heading). The form
// runs under the header as it scrolls, so the header fills in with the page colour then, as on the text
// pages (data-text-page). No overflow clipping here: it would stop the order summary sticking.
export default function Checkout() {
  return (
    <main data-text-page>
      <section className="relative -mt-header">
        {/* the lotus lattice behind the heading, fading out downward as on the other inner pages */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-[calc(var(--spacing-header)+22rem)] mask-[linear-gradient(to_bottom,black_35%,transparent)]"
        >
          <div className="absolute inset-0 bg-gold/10 pattern-lotus [--pattern-size:3.5rem] sm:[--pattern-size:4rem] lg:[--pattern-size:4.5rem]" />
        </div>

        <div className="relative container-fill pt-[calc(var(--spacing-header)+1.5rem)] pb-section sm:pt-[calc(var(--spacing-header)+2rem)] lg:grid lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:items-start lg:gap-x-10">
          <div className="pb-8 sm:pb-12 lg:col-span-7 lg:pb-10">
            {/* orderPath, written out: order-data brings in the order handoff, which is client-only */}
            <Link
              href="/order"
              className="group -my-2 inline-flex h-10 items-center gap-2 text-11 font-medium tracking-widest text-sand/70 uppercase outline-gold transition-colors duration-150 ease-brand hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
                className="size-4 transition-transform duration-150 ease-brand group-hover:-translate-x-0.5"
              >
                <path d="M13 8H3M7 4 3 8l4 4" />
              </svg>
              Back to ordering
            </Link>
            <p data-reveal="rise" className="mt-6 text-11 font-medium tracking-widest text-gold uppercase">
              Checkout
            </p>
            <h1
              data-reveal="lines"
              className="mt-3 text-28 leading-[1.25] tracking-[-0.02em] text-balance text-white sm:text-40"
            >
              Your details
            </h1>
            <p data-reveal="rise" className="mt-4 flex items-center gap-3 text-16 text-pretty text-sand">
              <span aria-hidden className="size-1.5 shrink-0 rotate-45 bg-gold" />
              Checking out as a guest — no account needed.
            </p>
          </div>

          <CheckoutForm />
        </div>
      </section>
    </main>
  );
}
