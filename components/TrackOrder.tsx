"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Confirmation, { Arrow, CallUs, ConfirmationPending, goldButton, outlineButton } from "./Confirmation";
import { itemCount } from "./FloatingCart";
import { orderPath } from "./order-data";
import { OrderStatusSteps, useTrackedOrder } from "./order-tracking";
import RoyalFrame from "./RoyalFrame";

const money = (amount: string, currency: string) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency }).format(Number(amount));

/** The token from the tracking link (after "#"); undefined until the browser has read it. */
function useLinkToken(): string | null | undefined {
  const [token, setToken] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    const read = () => setToken(decodeURIComponent(window.location.hash.slice(1)) || null);
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  return token;
}

// The order tracking page's content: the one order the link's private token opens, with its
// live status. No login: the link itself is the guest's key, and it opens nothing else.
export default function TrackOrder() {
  const token = useLinkToken();
  const tracked = useTrackedOrder(token);

  if (token === undefined || tracked.state === "loading") return <ConfirmationPending />;

  if (tracked.state !== "ready") {
    return (
      <Confirmation
        eyebrow="Track your order"
        title={tracked.state === "invalid" ? "This link isn’t valid" : "We can’t show your order just now"}
        intro={
          tracked.state === "invalid" ? (
            <>
              The tracking link may have expired, or been replaced by a newer one. Use the link in your latest
              confirmation email, or call us on <CallUs />.
            </>
          ) : (
            <>
              {tracked.message} You can also call us on <CallUs />.
            </>
          )
        }
        actions={
          <>
            <Link href={orderPath} className={goldButton}>
              Order Online
              <Arrow />
            </Link>
            <Link href="/" className={outlineButton}>
              Back to Home
            </Link>
          </>
        }
      />
    );
  }

  const { order } = tracked;
  const placed = new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: order.branch.timezone,
  }).format(new Date(order.created_at));
  const count = order.items.reduce((sum, line) => sum + line.quantity, 0);
  const rows: [string, string][] = [
    ["Order number", order.reference],
    ["Placed", placed],
    ["Deliver to", order.delivery_address],
    ["Name", order.customer_name],
    ["Phone", order.customer_phone],
    ["Email", order.customer_email],
  ];

  return (
    <Confirmation
      eyebrow={`${order.branch.name} · Track your order`}
      title={order.status_label}
      intro={
        <>
          Order <span className="whitespace-nowrap text-white">{order.reference}</span>. This page updates by itself
          as the restaurant moves your order along.
        </>
      }
      rows={rows}
      actions={
        <>
          <Link href={orderPath} className={goldButton}>
            Order Again
            <Arrow />
          </Link>
          <Link href="/" className={outlineButton}>
            Back to Home
          </Link>
        </>
      }
    >
      <div className="mt-8">
        <OrderStatusSteps
          status={order.status}
          reason={order.cancellation_reason}
          paidOnline={order.payment_method === "card_online"}
        />
      </div>

      <section aria-labelledby="tracked-items" className="relative mt-8 border border-gold/40 px-5 py-6 text-left sm:px-7">
        <RoyalFrame />
        <div className="flex items-center justify-between gap-6">
          <h2
            id="tracked-items"
            className="flex items-center gap-3 font-sans text-11 font-medium tracking-widest text-gold uppercase"
          >
            <span aria-hidden className="size-1.5 rotate-45 bg-gold" />
            Your order
          </h2>
          <p className="text-12 text-sand/70 tabular-nums">{itemCount(count)}</p>
        </div>
        <ul className="mt-4 border-t border-gold/20">
          {order.items.map((line, i) => (
            <li key={i} className="flex items-baseline gap-4 border-b border-gold/10 py-3">
              <p className="min-w-0 flex-1 text-16 leading-[1.4] text-pretty text-white">
                <span className="text-gold tabular-nums">{line.quantity} &times;</span> {line.name}
                {line.variant_name && ` (${line.variant_name})`}
              </p>
              <p className="shrink-0 text-16 text-white tabular-nums">{money(line.line_total, order.currency)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-4 text-14 text-sand">
          <div className="flex justify-between gap-4">
            <dt>Subtotal</dt>
            <dd className="tabular-nums">{money(order.subtotal, order.currency)}</dd>
          </div>
          <div className="mt-2 flex justify-between gap-4">
            <dt>Delivery</dt>
            <dd className="tabular-nums">{money(order.delivery_fee, order.currency)}</dd>
          </div>
          <div className="mt-4 flex items-baseline justify-between gap-4 border-t-3 border-double border-gold/50 pt-3">
            <dt className="text-11 font-medium tracking-widest text-gold uppercase">Total</dt>
            <dd className="font-heading text-24 text-white tabular-nums">{money(order.total, order.currency)}</dd>
          </div>
        </dl>
        <p className="mt-4 border-t border-gold/10 pt-4 text-14 text-pretty text-sand">
          {order.payment_status === "paid" ? "Paid, thank you." : "Pay by cash when your order arrives."}
        </p>
      </section>

      <p className="mt-6 text-14 text-pretty text-sand">
        Questions about your order? Call us on <CallUs />. Keep this link private: anyone with it can see this order.
      </p>
    </Confirmation>
  );
}
