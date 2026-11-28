import { currency, type Dish } from "./menu-data";

const dietLabel = { veg: "Veg", vegan: "Vegan" };
const spiceLabel = { 1: "Spiced", 2: "Hot" };

const priceText = "shrink-0 text-16 font-medium tracking-wide text-white tabular-nums sm:text-18";

// A chilli, as the printed menu marks spiced dishes.
export function Chilli({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden className={className}>
      {/* pod, cap and stem */}
      <path
        d="M10.2 4.6c3.4.6 4 4.6 1 7.8-2.2 2.3-5.8 3.2-9 2.6 2.6-1.4 4.2-3.4 5-5.6.7-2 1-4.2 3-4.8Z"
        fill="currentColor"
      />
      <path d="M8.4 5.6c.6-1.4 3.2-1.8 4.2-.4-1.2-.1-2.8.1-4.2.4Z" fill="currentColor" />
      <path d="M10.8 4.3c.1-1.4 1-2.5 2.4-3" fill="none" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" />
    </svg>
  );
}

// Joins a name to its price as on a printed menu. The dots hang off a zero-width anchor after
// the last word and are clipped where the price begins (the name needs overflow-x-clip), so a
// name that wraps on a phone still leads straight to its price.
function Leader() {
  return (
    <span aria-hidden className="relative inline-block">
      <span className="absolute bottom-0 left-3 w-screen border-b border-dotted border-gold/50" />
    </span>
  );
}

// One dish: name, Veg / Vegan mark and chillies, a dotted leader to the price, then the
// description. A dish with choices (chicken or mutton) lists a price for each under its name.
export default function MenuDish({ dish, level = 3 }: { dish: Dish; level?: 3 | 4 }) {
  const Heading = level === 3 ? "h3" : "h4";
  const { price } = dish;

  return (
    <li className="border-t border-border py-5 sm:py-6">
      <div className="flex items-baseline-last gap-4">
        <Heading className="min-w-0 flex-1 overflow-x-clip text-20 text-white sm:text-22">
          {dish.name}
          {(dish.diet || dish.spice) && (
            <span className="ml-2.5 inline-flex items-center gap-2 font-sans text-11 font-medium tracking-widest text-gold uppercase">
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
          {typeof price === "number" && <Leader />}
        </Heading>
        {typeof price === "number" && <p className={priceText}>{currency.format(price)}</p>}
      </div>
      {typeof price !== "number" && (
        <ul className="mt-2">
          {price.map((option) => (
            <li key={option.choice} className="flex items-baseline-last gap-4 py-0.5">
              <span className="min-w-0 flex-1 overflow-x-clip text-16 text-sand">
                {option.choice}
                <Leader />
              </span>
              <span className={priceText}>{currency.format(option.price)}</span>
            </li>
          ))}
        </ul>
      )}
      {dish.description && (
        <p className="mt-2 max-w-lg text-16 leading-[1.5] text-pretty text-sand">{dish.description}</p>
      )}
    </li>
  );
}
