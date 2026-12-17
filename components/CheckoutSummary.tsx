"use client";

import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { removeFromCart, type CartLine } from "./cart";
import { DishThumb, ThumbArch } from "./DishThumb";
import { label } from "./form-styles";
import { currency } from "./menu-data";
import { itemLabel, orderPath } from "./order-data";
import QuantityStepper from "./QuantityStepper";
import RoyalFrame from "./RoyalFrame";

type CheckoutSummaryProps = {
  lines: CartLine[];
  subtotal: number;
  deliveryFee: number;
  /** taken off by an offer, and its name */
  discount?: number;
  offerName?: string;
  total: number;
  /** phones and tablets: folded away behind an "Order summary" bar, closed to begin with */
  collapsible?: boolean;
  /** while the order is being placed: nothing can be changed */
  disabled?: boolean;
  /** under the totals (the Place order button, on desktop) */
  children?: ReactNode;
};

// a full 40px to tap, though it takes no more room than its line of text
const link =
  "-my-2 inline-flex h-10 items-center text-14 text-sand underline decoration-gold/50 underline-offset-4 outline-gold transition-colors duration-150 ease-brand hover:text-white hover:decoration-gold focus-visible:outline-2 focus-visible:outline-offset-2";

// The order at checkout: every line with its photo and quantity, so the cart can be changed right here,
// then the totals. A boxed panel beside the form on desktop; a bar that opens on phones and tablets.
export default function CheckoutSummary({
  lines,
  subtotal,
  deliveryFee,
  discount = 0,
  offerName = "",
  total,
  collapsible = false,
  disabled = false,
  children,
}: CheckoutSummaryProps) {
  const id = useId();
  const clipId = `${id}-arch`;
  const [open, setOpen] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  // the heading (desktop) or the bar's button (phones): where focus goes when a removed line takes it away
  const anchor = useRef<HTMLElement>(null);
  // the lines as last shown, or null until the summary is (again) on screen
  const previous = useRef<CartLine[] | null>(null);
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);

  // A line that leaves the summary (removed, or stepped down to nothing) takes the focused button with
  // it: say what went, and bring focus back to the summary rather than losing it to the page.
  useEffect(() => {
    const before = previous.current;
    previous.current = lines;
    const gone = before?.filter((line) => !lines.some((next) => next.item.key === line.item.key)) ?? [];
    if (!gone.length || !lines.length) return;
    setAnnouncement(`${itemLabel(gone[0].item)} removed from your order.`);
    if (!document.activeElement || document.activeElement === document.body) anchor.current?.focus();
  }, [lines]);

  // The page stays mounted, hidden, while other pages are open (Cache Components keeps it for the back
  // button), and the effect above runs again when it's shown. A dish removed meanwhile went elsewhere,
  // so it isn't news here: stop following the lines while hidden, and start again from what's shown.
  useLayoutEffect(
    () => () => {
      previous.current = null;
    },
    [],
  );

  const body = (
    <fieldset disabled={disabled} className="min-w-0">
      <ul aria-label="Items in your order">
        {lines.map(({ item, quantity, total: lineTotal }) => {
          const name = itemLabel(item);
          return (
            <li key={item.key} className="flex gap-4 border-t border-gold/15 py-4 first:border-t-0 first:pt-2">
              {/* placeholder photo (see order-data) */}
              <DishThumb src={item.image} clip={clipId} className="m-1 w-14 lg:w-16" />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-16 text-pretty text-white">{name}</p>
                    <p className="mt-0.5 text-14 text-sand tabular-nums">{currency.format(item.price)} each</p>
                  </div>
                  <p className="shrink-0 text-16 font-medium tracking-wide text-white tabular-nums">
                    {currency.format(lineTotal)}
                  </p>
                </div>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <QuantityStepper itemKey={item.key} quantity={quantity} label={name} />
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.key)}
                    aria-label={`Remove ${name} from your order`}
                    className="-mr-2 flex h-10 cursor-pointer items-center px-2 text-11 font-medium tracking-widest text-sand uppercase outline-gold transition-colors duration-150 ease-brand hover:text-gold focus-visible:outline-2 disabled:cursor-not-allowed disabled:text-white/25"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <dl className="border-t border-gold/25 pt-4 text-14">
        <div className="flex items-baseline justify-between gap-6 py-1">
          <dt className="text-sand">Subtotal</dt>
          <dd className="text-white tabular-nums">{currency.format(subtotal)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-6 py-1">
          <dt className="text-sand">Delivery</dt>
          <dd className="text-white tabular-nums">{currency.format(deliveryFee)}</dd>
        </div>
        {discount > 0 && (
          <div className="flex items-baseline justify-between gap-6 py-1">
            <dt className="text-gold">{offerName || "Offer"}</dt>
            <dd className="text-gold tabular-nums">−{currency.format(discount)}</dd>
          </div>
        )}
        <div className="mt-3 flex items-baseline justify-between gap-6 border-t border-gold/25 pt-4">
          <dt className={label}>Total</dt>
          <dd className="text-20 font-medium tracking-wide text-white tabular-nums">{currency.format(total)}</dd>
        </div>
      </dl>
    </fieldset>
  );

  // kept outside the folding panel, so the thumbnails find it whichever way the summary is shown; an id
  // of its own (the cart drawer and the receipt have theirs), as both summaries are on the page at once
  const clip = <ThumbArch id={clipId} />;

  const live = (
    <p aria-live="polite" className="sr-only">
      {announcement}
    </p>
  );

  if (collapsible) {
    return (
      <section className="relative -mx-4 border-y border-gold/25 bg-forest-night/40 sm:-mx-10">
        {/* a disclosure: the bar is the heading, and opens the summary under it */}
        <h2 className="font-sans text-14 font-normal tracking-normal">
          <button
            ref={(el) => {
              anchor.current = el;
            }}
            type="button"
            aria-expanded={open}
            aria-controls={`${id}-panel`}
            onClick={() => setOpen((o) => !o)}
            className="flex min-h-14 w-full cursor-pointer items-center justify-between gap-4 px-4 text-left outline-gold focus-visible:outline-2 focus-visible:-outline-offset-2 sm:px-10"
          >
            <span className="flex min-w-0 items-center gap-3 text-14 text-white">
              <span aria-hidden className="size-1.5 shrink-0 rotate-45 bg-gold" />
              <span>
                Order summary <span className="text-sand">· {count === 1 ? "1 item" : `${count} items`}</span>
              </span>
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
                className={`size-4 shrink-0 text-gold transition-transform duration-150 ease-brand motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
              >
                <path d="m4 6 4 4 4-4" />
              </svg>
            </span>
            <span className="shrink-0 text-16 font-medium tracking-wide text-white tabular-nums">
              <span className="sr-only">Total </span>
              {currency.format(total)}
            </span>
          </button>
        </h2>
        <div id={`${id}-panel`} hidden={!open} className="px-4 pb-6 sm:px-10">
          {body}
          <p className="mt-5">
            <Link href={orderPath} className={link}>
              Add more dishes
            </Link>
          </p>
        </div>
        {clip}
        {live}
      </section>
    );
  }

  return (
    <section aria-labelledby={`${id}-title`} className="relative border border-gold/40 bg-forest-night/40 p-6 lg:p-7">
      <RoyalFrame />
      <div className="relative flex items-baseline justify-between gap-4 pb-2">
        <h2
          id={`${id}-title`}
          ref={(el) => {
            anchor.current = el;
          }}
          tabIndex={-1}
          className="text-22 tracking-wide text-white outline-none"
        >
          Your order
        </h2>
        <Link href={orderPath} className={link}>
          Add more dishes
        </Link>
      </div>
      <div className="relative">
        {body}
        {children}
      </div>
      {clip}
      {live}
    </section>
  );
}
