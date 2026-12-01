"use client";

import { setQuantity } from "./cart";
import { useOrderMenu } from "./order-data";

const button =
  "flex size-10 cursor-pointer items-center justify-center text-white outline-gold transition-colors duration-150 ease-brand hover:bg-gold hover:text-forest-night focus-visible:outline-2 focus-visible:-outline-offset-2 disabled:cursor-not-allowed disabled:text-white/25 disabled:hover:bg-transparent";

/**
 * − quantity + for one cart item, sharp and gold like the rest of the site. Taking the last one
 * away removes it from the cart. `label` names the item for screen readers ("Chicken Biryani").
 */
export default function QuantityStepper({
  itemKey,
  quantity,
  label,
  className = "",
}: {
  itemKey: string;
  quantity: number;
  label: string;
  className?: string;
}) {
  const menu = useOrderMenu();
  const maxQuantity = menu.status === "ready" ? menu.settings.maxQuantity : 20;
  return (
    <div role="group" aria-label={`${label} quantity`} className={`flex items-center border border-gold/50 ${className}`}>
      <button
        type="button"
        aria-label={quantity > 1 ? `Remove one ${label}` : `Remove ${label} from your order`}
        onClick={() => setQuantity(itemKey, quantity - 1)}
        className={button}
      >
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="square" aria-hidden className="size-3.5">
          <path d="M3 8h10" />
        </svg>
      </button>
      {/* a plain span, not <output>: that is a live region by default, and the cart status already speaks */}
      <span className="min-w-8 text-center text-14 font-medium text-white tabular-nums">{quantity}</span>
      <button
        type="button"
        aria-label={`Add one ${label}`}
        disabled={quantity >= maxQuantity}
        onClick={() => setQuantity(itemKey, quantity + 1)}
        className={button}
      >
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="square" aria-hidden className="size-3.5">
          <path d="M3 8h10M8 3v10" />
        </svg>
      </button>
    </div>
  );
}
