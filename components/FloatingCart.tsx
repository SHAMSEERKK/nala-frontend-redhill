"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { useCart } from "./cart";
import { Arrow } from "./Confirmation";
import { currency } from "./menu-data";
import { checkoutPath, orderConfirmedPath } from "./order-data";

/** "1 item", "3 items" */
export const itemCount = (count: number) => `${count} item${count === 1 ? "" : "s"}`;

// A carrier bag in line work, drawn sharp like the rest of the site: tapered body, angled handle.
export function BagIcon({ className = "size-5" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden
      className={className}
    >
      <path d="M4.5 8.5h15l-1.25 12.5H5.75Z" />
      <path d="M8.75 11V5.5L10.25 4h3.5l1.5 1.5V11" />
    </svg>
  );
}

// pages that are the order's next steps, where a way to the checkout would only get in the way
const hiddenOn = [checkoutPath, orderConfirmedPath];
const isHidden = (pathname: string) => hiddenOn.some((path) => pathname === path || pathname.startsWith(`${path}/`));

// The phone bar's height (its top border, padding and 48px row), held open at the end of the page so
// the bar never covers the footer's last line; on larger screens, the panel's height and its gap
// from the bottom edge.
const spacer =
  "h-[calc(4.25rem+1px+env(safe-area-inset-bottom))] bg-forest-night sm:h-[calc(5.25rem+2px)] lg:h-[calc(5.75rem+2px)]";

function Bar({ pathname, onOpen }: { pathname: string; onOpen: () => void }) {
  const { ready, count, subtotal } = useCart();
  if (!ready || !count || isHidden(pathname)) return null;
  const summary = `${itemCount(count)} · ${currency.format(subtotal)}`;

  return (
    <>
      <div aria-hidden className={spacer} />
      <div
        role="region"
        aria-label="Your order"
        // Slides up into place when it first appears (once something is in the cart, or on leaving
        // the checkout). Below the header (z-50), so an open phone menu covers it; the dialogs sit
        // in the top layer, above everything.
        className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-gold/40 bg-forest-night px-4 pt-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] shadow-[0_-0.5rem_1.5rem_rgb(0_0_0/0.35)] transition-[translate,opacity] duration-500 ease-brand starting:translate-y-full starting:opacity-0 motion-reduce:transition-none sm:inset-x-auto sm:right-10 sm:bottom-6 sm:gap-2 sm:border sm:p-2 sm:pl-3 sm:shadow-[0_0.75rem_2rem_rgb(0_0_0/0.45)] sm:starting:translate-y-4 lg:right-20 lg:bottom-8"
      >
        <button
          type="button"
          aria-haspopup="dialog"
          aria-label={`View order, ${summary}`}
          onClick={onOpen}
          className="group flex h-12 min-w-0 flex-1 cursor-pointer items-center gap-3 text-left outline-gold focus-visible:outline-2 focus-visible:outline-offset-2 sm:h-11 sm:flex-none sm:pr-3"
        >
          <span className="flex size-10 shrink-0 items-center justify-center border border-gold/40 text-gold transition-colors duration-150 ease-brand group-hover:border-gold sm:size-9">
            <BagIcon className="size-5" />
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="text-11 leading-[1.4] font-medium tracking-widest text-gold uppercase">View order</span>
            <span className="truncate text-16 leading-[1.4] text-white tabular-nums transition-colors duration-150 ease-brand group-hover:text-gold sm:text-14">
              {/* settles from a little larger each time the count changes (none with reduced motion) */}
              <span
                key={count}
                className="inline-block transition-[scale] duration-300 ease-brand starting:scale-125 motion-reduce:transition-none"
              >
                {itemCount(count)}
              </span>{" "}
              · {currency.format(subtotal)}
            </span>
          </span>
        </button>
        <Link
          href={checkoutPath}
          className="group flex h-12 shrink-0 items-center gap-2.5 bg-gold px-5 text-12 font-medium tracking-widest whitespace-nowrap text-forest-night uppercase outline-gold transition-colors duration-150 ease-brand hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-4 sm:h-11 sm:gap-3 sm:px-6"
        >
          Checkout
          <Arrow />
        </Link>
      </div>
    </>
  );
}

// usePathname can suspend under cacheComponents (see Nav), so it's read inside a Suspense boundary;
// nothing shows until then, as nothing shows before the cart is read either.
function RouteBar({ onOpen }: { onOpen: () => void }) {
  const pathname = usePathname();
  return <Bar pathname={pathname} onOpen={onOpen} />;
}

/**
 * The floating way to the checkout, shown while the cart has something in it, on every page but the
 * checkout and the order confirmation. Phones: a bar across the bottom of the screen, within thumb
 * reach. Larger screens: a panel in the bottom-right corner. Both open the cart drawer (`onOpen`) or
 * go straight to the checkout. Rendered by CartDrawer, at the end of the page.
 */
export default function FloatingCart({ onOpen }: { onOpen: () => void }) {
  return (
    <Suspense fallback={null}>
      <RouteBar onOpen={onOpen} />
    </Suspense>
  );
}
