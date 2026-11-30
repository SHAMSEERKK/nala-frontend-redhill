"use client";

import { useCart } from "./cart";
import { useOpenCart } from "./CartDrawer";
import { BagIcon, itemCount } from "./FloatingCart";

// The square count on a cart icon: gold, sharp, hidden while empty and before the browser's cart has
// been read. It's keyed on the count, so each change mounts it afresh and it settles from a little
// larger (a bump; none with reduced motion).
function CountBadge({ count, className = "" }: { count: number; className?: string }) {
  return (
    <span
      key={count}
      aria-hidden
      className={`pointer-events-none absolute flex h-4.5 min-w-4.5 items-center justify-center bg-gold px-1 text-11 leading-none font-medium text-forest-night tabular-nums transition-[scale] duration-300 ease-brand starting:scale-150 motion-reduce:transition-none ${className}`}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

/**
 * The header's way into the cart drawer. `framed` gives it the gold outline it wears beside the
 * Reserve button; without, it's a bare icon like the phone menu button. The caller sets its display
 * (flex, or hidden sm:flex) so it can be shown at some widths only.
 */
export default function CartButton({ framed = false, className = "" }: { framed?: boolean; className?: string }) {
  const { ready, count } = useCart();
  const openCart = useOpenCart();
  const shown = ready && count > 0;

  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-label={shown ? `Open your order, ${itemCount(count)}` : "Open your order"}
      onClick={openCart}
      className={`relative size-11 shrink-0 cursor-pointer items-center justify-center text-white outline-gold transition-colors duration-150 ease-brand hover:text-gold focus-visible:outline-2 ${
        framed
          ? "border border-gold/50 hover:border-gold focus-visible:outline-offset-4"
          : "focus-visible:-outline-offset-2"
      } ${className}`}
    >
      <BagIcon className={framed ? "size-5.5" : "size-6"} />
      {shown && <CountBadge count={count} className={framed ? "-top-2 -right-2" : "top-1 right-0"} />}
    </button>
  );
}
