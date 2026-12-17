"use client";

import { useEffect, useState } from "react";
import { BookingApiError, trackOrder, type ApiOrder, type OrderStatus } from "./rms-api";

// Following an order with its private tracking token: the token opens exactly one order, from
// the restaurant's system, whose status is checked again every 20 seconds until it's finished.

export const trackPath = "/track-order";
/** The tracking link: the token after "#", so it's never sent to a server or kept in its logs. */
export const trackHref = (token: string) => `${trackPath}#${token}`;

const finished = (status: OrderStatus) =>
  status === "completed" || status === "rejected" || status === "cancelled" || status === "payment_abandoned";

export type Tracked =
  | { state: "loading" }
  | { state: "invalid"; message: string }
  | { state: "error"; message: string }
  | { state: "ready"; order: ApiOrder };

/** The order a token opens, kept up to date while it's on its way. */
/** `token` undefined: not read from the link yet (nothing fetched). */
export function useTrackedOrder(token: string | null | undefined): Tracked {
  const [tracked, setTracked] = useState<Tracked>({ state: "loading" });
  const status = tracked.state === "ready" ? tracked.order.status : null;
  const done = status !== null && finished(status);

  useEffect(() => {
    if (token === undefined) return;
    if (!token) {
      setTracked({ state: "invalid", message: "This tracking link is incomplete." });
      return;
    }
    if (done) return;
    const controller = new AbortController();
    const check = () =>
      trackOrder(token, controller.signal)
        .then((order) => setTracked({ state: "ready", order }))
        .catch((error: unknown) => {
          if (error instanceof DOMException && error.name === "AbortError") return;
          if (error instanceof BookingApiError && error.status === 404) {
            setTracked({ state: "invalid", message: error.message });
          } else {
            // keep showing the last known status if a later check fails
            setTracked((current) =>
              current.state === "ready"
                ? current
                : { state: "error", message: error instanceof BookingApiError ? error.message : "Please try again." },
            );
          }
        });
    void check();
    const timer = window.setInterval(() => void check(), 20_000);
    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, [token, done]);

  return tracked;
}

const steps: { status: OrderStatus; label: string }[] = [
  { status: "new", label: "Order placed" },
  { status: "accepted", label: "Accepted" },
  { status: "preparing", label: "Preparing" },
  { status: "ready", label: "Ready" },
  { status: "out_for_delivery", label: "Out for delivery" },
  { status: "completed", label: "Delivered" },
];

/** The order's progress as the restaurant updates it; a cancelled or rejected order says why. */
export function OrderStatusSteps({
  status,
  reason = "",
  paidOnline = false,
}: {
  status: OrderStatus;
  reason?: string;
  paidOnline?: boolean;
}) {
  if (status === "payment_abandoned") {
    return (
      <p role="status" className="text-left text-16 text-pretty">
        This order wasn&rsquo;t paid for, so it hasn&rsquo;t been placed. Nothing has been charged.
      </p>
    );
  }
  if (status === "awaiting_payment") {
    return (
      <p role="status" className="text-left text-16 text-pretty">
        Confirming your payment&hellip; this usually takes a few seconds.
      </p>
    );
  }
  if (status === "rejected" || status === "cancelled") {
    return (
      <p role="status" className="border-l-2 border-red-300 pl-4 text-left text-16 text-pretty text-white">
        Sorry, the restaurant {status === "rejected" ? "couldn’t accept" : "has cancelled"} this order
        {reason ? `: ${reason}` : "."} {paidOnline ? "Your card payment is refunded in full." : "Nothing has been charged."} Please call us if you have any
        questions.
      </p>
    );
  }
  const current = steps.findIndex((step) => step.status === status);
  return (
    <section aria-label="Order progress" className="text-left">
      <p role="status" className="sr-only">
        Order status: {steps[current]?.label}
      </p>
      <ol className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {steps.map((step, i) => (
          <li key={step.status} aria-current={i === current ? "step" : undefined} className="text-center">
            <span
              aria-hidden
              className={`mx-auto block h-1 ${i <= current ? "bg-gold" : "bg-white/15"} ${i === current && status !== "completed" ? "motion-safe:animate-pulse" : ""}`}
            />
            <span className={`mt-2 block text-12 ${i <= current ? "text-white" : "text-sand/60"}`}>{step.label}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
