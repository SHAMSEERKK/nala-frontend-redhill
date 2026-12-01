"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Chilli } from "./MenuDish";
import { currency } from "./menu-data";
import { itemLabel, type OrderDishData, type OrderItem } from "./order-data";
import { archPath } from "./pattern-paths";
import QuantityStepper from "./QuantityStepper";

export type { OrderDishData };

const dietLabel = { veg: "Veg", vegan: "Vegan" };
const spiceLabel = { 1: "Spiced", 2: "Hot" };

const archId = "order-dish-arch";

/** The palace arch every dish photo is cut to, defined once for the page rather than once a card. */
export function DishArch() {
  return (
    <svg aria-hidden className="absolute size-0">
      <clipPath id={archId} clipPathUnits="objectBoundingBox">
        <path d={archPath} transform={`scale(${1 / 300} ${1 / 400})`} />
      </clipPath>
    </svg>
  );
}

// the Add button takes exactly the stepper's place (two 40px buttons, the count and a border), so
// nothing shifts when one turns into the other
const addButton =
  "flex h-[calc(2.5rem+2px)] w-[calc(7rem+2px)] cursor-pointer items-center justify-center gap-2 bg-gold text-12 font-medium tracking-widest text-forest-night uppercase outline-gold transition-colors duration-150 ease-brand hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2";

// Add, or − quantity + once it's in the cart. Keyboard focus follows the swap: from Add to the
// stepper's +, and back to Add when its last one is taken away.
function ItemAction({
  item,
  quantity,
  onAdd,
}: {
  item: OrderItem;
  quantity: number;
  onAdd: (item: OrderItem) => void;
}) {
  const label = itemLabel(item);
  const wrap = useRef<HTMLDivElement>(null);
  const refocus = useRef<"stepper" | "add" | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (refocus.current === "stepper" && quantity > 0) {
      el?.querySelector<HTMLButtonElement>('[aria-label^="Add one"]')?.focus();
      refocus.current = null;
    } else if (refocus.current === "add" && quantity === 0) {
      el?.querySelector<HTMLButtonElement>("button")?.focus();
      refocus.current = null;
    }
  }, [quantity]);

  // the stepper's − on the last one takes the item out of the cart
  const onClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (quantity === 1 && (event.target as Element).closest('[aria-label^="Remove"]')) refocus.current = "add";
  };

  if (!item.available) {
    // switched off for the day in the admin portal: shown, but not orderable
    return (
      <span className="flex h-[calc(2.5rem+2px)] w-[calc(7rem+2px)] shrink-0 items-center justify-center border border-white/15 text-11 font-medium tracking-widest text-white/50 uppercase">
        Unavailable
      </span>
    );
  }

  return (
    <div ref={wrap} onClickCapture={onClickCapture} className="shrink-0">
      {quantity > 0 ? (
        <QuantityStepper
          itemKey={item.key}
          quantity={quantity}
          label={label}
          className="bg-forest-night transition-[opacity,scale] duration-300 ease-brand starting:opacity-0 motion-safe:starting:scale-90"
        />
      ) : (
        <button
          type="button"
          aria-label={`Add ${label} to your order`}
          onClick={() => {
            refocus.current = "stepper";
            onAdd(item);
          }}
          className={addButton}
        >
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="square" aria-hidden className="size-3">
            <path d="M3 8h10M8 3v10" />
          </svg>
          Add
        </button>
      )}
    </div>
  );
}

const price = "text-18 font-medium tracking-wide text-white tabular-nums";

// One dish on the order page, as a card: its photo in a palace arch traced in gold (beside the words
// on phones and tablets, above them on desktop), the name with its Veg / Vegan mark and chillies, the
// description, then the price and Add. A dish with choices (chicken or mutton) has a row, price and
// Add for each. Needs <DishArch /> once on the page. `eager` loads the photo straight away, for the
// first cards. Until the browser's cart has been read (`quantityOf` gives 0) every row shows Add,
// which still works.
export default function OrderDish({
  dish,
  quantityOf,
  onAdd,
  eager = false,
  refined = false,
}: {
  dish: OrderDishData;
  quantityOf: (key: string) => number;
  onAdd: (item: OrderItem) => void;
  eager?: boolean;
  /** the guest has searched or filtered: a card shown from now on just fades up (see RevealController) */
  refined?: boolean;
}) {
  const inCart = dish.items.some((item) => quantityOf(item.key) > 0);
  // fixed when the card mounts, so cards already on the page keep their full reveal
  const [quick] = useState(refined);

  return (
    <li
      data-reveal="card"
      data-reveal-quick={quick ? "" : undefined}
      data-in-cart={inCart ? "" : undefined}
      className="group/dish relative flex flex-col border border-gold/20 bg-forest-night/40 p-4 transition-colors duration-150 ease-brand hover:border-gold/50 data-in-cart:border-gold/60 lg:p-5"
    >
      {/* a gold diamond on the corner marks a dish that's in the cart */}
      {inCart && (
        <span
          aria-hidden
          className="absolute -top-1 -right-1 size-2 rotate-45 bg-gold transition-[opacity,scale] duration-300 ease-brand starting:opacity-0 motion-safe:starting:scale-0"
        />
      )}

      <div className="flex gap-5 sm:gap-4 lg:flex-col lg:gap-6">
        {/* the words come first for screen readers; the photo shows first */}
        <div className="min-w-0 flex-1">
          <h3 className="text-18 leading-snug text-white lg:text-20">
            {dish.name}
            {/* after a space rather than a margin, so marks that wrap start flush with the name */}
            {(dish.diet || dish.spice) && " "}
            {(dish.diet || dish.spice) && (
              <span className="ml-1 inline-flex items-center gap-2 align-[0.1em] font-sans text-11 font-medium tracking-widest text-gold uppercase">
                {dish.diet && <span>{dietLabel[dish.diet]}</span>}
                {dish.spice && (
                  <span role="img" aria-label={spiceLabel[dish.spice]} className="inline-flex">
                    {Array.from({ length: dish.spice }, (_, i) => (
                      <Chilli key={i} className="size-3.5" />
                    ))}
                  </span>
                )}
              </span>
            )}
          </h3>
          {dish.description && (
            <p className="mt-2 line-clamp-3 text-14 leading-[1.55] text-pretty text-sand">{dish.description}</p>
          )}
        </div>

        {/* inset by the outline's offset, so the gold line stays inside the card */}
        <div className="relative order-first m-1.5 w-28 shrink-0 self-start sm:w-24 lg:m-2 lg:w-auto lg:self-stretch">
          <svg
            viewBox="0 0 300 400"
            preserveAspectRatio="none"
            aria-hidden
            data-card-outline
            className="absolute -top-1.5 -left-1.5 h-[calc(100%+0.75rem)] w-[calc(100%+0.75rem)] overflow-visible text-gold/60 transition-colors duration-150 ease-brand group-hover/dish:text-gold lg:-top-2 lg:-left-2 lg:h-[calc(100%+1rem)] lg:w-[calc(100%+1rem)]"
          >
            <path d={archPath} fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke" />
          </svg>
          {/* overflow-hidden as well as the clip, so a zoomed photo can't widen the page */}
          <div data-card-photo className="relative aspect-4/5 overflow-hidden bg-surface [clip-path:url(#order-dish-arch)]">
            <div className="absolute inset-0 transition-[scale] duration-700 ease-brand motion-safe:group-hover/dish:scale-105">
              {/* placeholder photo (see order-data); named for the dish, as it stands in for its picture */}
              <Image
                src={dish.image}
                alt={dish.name}
                fill
                // photos uploaded in the admin portal come from the restaurant's server as they are
                unoptimized={dish.image.startsWith("http")}
                loading={eager ? "eager" : "lazy"}
                sizes="(min-width: 1280px) 18vw, (min-width: 1024px) 25vw, (min-width: 640px) 13vw, 29vw"
                className="object-cover motion-safe:animate-settle"
              />
            </div>
          </div>
        </div>
      </div>

      {/* price and Add sit along the bottom, so cards in a row line up */}
      <ul className="mt-auto pt-3 lg:pt-5">
        {dish.items.map((item) => (
          <li
            key={item.key}
            className="flex items-center justify-between gap-3 first:border-t first:border-gold/15 first:pt-3 not-first:mt-3 lg:first:pt-4"
          >
            <p className="flex min-w-0 items-baseline gap-2.5">
              {/* one width for every choice, so the prices under each other line up */}
              {item.choice && <span className="min-w-18 truncate text-16 text-sand">{item.choice}</span>}
              <span className={price}>{currency.format(item.price)}</span>
            </p>
            <ItemAction item={item} quantity={quantityOf(item.key)} onAdd={onAdd} />
          </li>
        ))}
      </ul>
    </li>
  );
}
