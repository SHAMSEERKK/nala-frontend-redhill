import Image from "next/image";
import Link from "next/link";

type Dish = { name: string; origin: string; description: string; image: string };

// four starters from NALA's Redhill menu (names and descriptions as on the menu), photographed in the restaurant
const dishes: Dish[] = [
  {
    name: "Jhinga Til-Tala",
    origin: "Sesame-crusted prawns",
    description: "Jumbo king prawns marinated in a zingy ginger-garlic batter and crusted in toasted sesame seeds.",
    image: "/images/nala-crispy-prawns-with-dips.jpg",
  },
  {
    name: "NALA’s 65",
    origin: "Gunpowder spiced",
    description: "Crispy chicken breast with gunpowder spice and a tomato-garlic chutney.",
    image: "/images/nala-mixed-starter-platter.jpg",
  },
  {
    name: "Devil Chicken",
    origin: "Tangy and spicy",
    description: "Marinated, deep-fried chicken breast and bell peppers tossed in a tangy, spicy sauce.",
    image: "/images/nala-glazed-bowl-with-herbs.jpg",
  },
  {
    name: "Samosa Chana Chaat",
    origin: "Street-style chaat",
    description:
      "Crushed samosa and chickpea curry with mint chutney, sweet yoghurt and tamarind chutney, topped with pomegranate, onion, tomato and sev.",
    image: "/images/nala-chaat-on-a-dark-table.jpg",
  },
];

const pad = (n: number) => String(n).padStart(2, "0");

// Cusped arch after the halls of Shah Jahan's palaces (the Red Fort, Agra Fort): nine
// foils rising to a pointed tip, notched at the springing like the Welcome arch. Drawn in
// a 300×400 box; every foil is tangent to `frame`, so the outline never crosses it.
const arch =
  "M0 400 L0 185.9 L14 177.5 A27.5 27.5 0 0 1 21.5 128.1 A27.5 27.5 0 0 1 43.3 83.3 A27.5 27.5 0 0 1 77.5 46.9 A27.5 27.5 0 0 1 121 22.3 A42 42 0 0 1 150 2 A42 42 0 0 1 179 22.3 A27.5 27.5 0 0 1 222.5 46.9 A27.5 27.5 0 0 1 256.7 83.3 A27.5 27.5 0 0 1 278.5 128.1 A27.5 27.5 0 0 1 286 177.5 L300 185.9 L300 400 Z";

// the smooth pointed arch the foils sit in, traced in gold just outside the photo
const frame = "M0 400 V177.5 A180 180 0 0 1 150 0 A180 180 0 0 1 300 177.5 V400 Z";

export default function SignatureDishes() {
  return (
    <section className="bg-background">
      <div className="container-fill grid gap-14 py-section sm:gap-20 lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-5">
          {/* desktop: the copy holds still while the dishes scroll past beside it */}
          <div className="lg:sticky lg:top-[calc(var(--spacing-header-compact)+2rem)]">
            <p data-reveal="rise" className="text-11 font-medium tracking-widest text-gold uppercase">
              Signature Dishes
            </p>
            {/* type, spacing and buttons follow the hero */}
            <h2
              data-reveal="lines"
              className="mt-4 text-28 leading-[1.25] tracking-[-0.02em] text-balance text-white sm:text-40"
            >
              Four favourites
              <br />
              from the king’s table
            </h2>
            <p data-reveal="lines" className="mt-4 max-w-[27rem] text-16 leading-[1.5] text-pretty text-sand">
              Crisp, fiery and made to share: four of the starters our Redhill kitchen cooks fresh for every order.
            </p>
            <div data-reveal="rise" className="mt-7 flex">
              <Link
                href="/menu"
                className="group flex h-11 items-center gap-3 bg-gold px-7 text-12 font-medium tracking-widest whitespace-nowrap text-forest-night uppercase outline-gold transition-colors duration-150 ease-brand hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-4"
              >
                View the Menu
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                  className="size-4 transition-transform duration-150 ease-brand group-hover:translate-x-0.5"
                >
                  <path d="M3 8h10M9 4l4 4-4 4" />
                </svg>
              </Link>
            </div>
          </div>
        </div>

        {/* arched windows two abreast, like a palace arcade; desktop keeps them clear of the copy. On phones
            each dish is one tight block (photo, then its own name and description), narrowed so it fits on
            screen together, with a wide gap and a hairline before the next, so no photo reads as the dish above */}
        <ul className="grid gap-y-24 sm:grid-cols-2 sm:gap-x-10 sm:gap-y-16 lg:col-span-6 lg:col-start-7 lg:gap-y-20">
          {dishes.map((dish, i) => (
            <li
              key={dish.name}
              className="mx-auto w-full max-w-76 max-sm:[&:not(:first-child)]:border-t max-sm:[&:not(:first-child)]:border-gold/15 max-sm:[&:not(:first-child)]:pt-16 sm:max-w-none"
            >
              {/* inset by the outline's offset, so the gold line stays inside the column */}
              <div className="relative m-3">
                <svg
                  viewBox="0 0 300 400"
                  preserveAspectRatio="none"
                  aria-hidden
                  data-reveal-outline
                  className="absolute -top-3 -left-3 h-[calc(100%+1.5rem)] w-[calc(100%+1.5rem)] overflow-visible text-gold"
                >
                  <path d={frame} fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke" />
                </svg>
                {/* the photo opens inside its gold outline; the wrapper keeps the reveal's mask off the arch clip */}
                <div data-reveal="image" className="overflow-hidden">
                  <div className="relative aspect-3/4 bg-surface [clip-path:url(#dish-arch)]">
                    <Image
                      src={dish.image}
                      alt={dish.name}
                      fill
                      sizes="(min-width: 1024px) 19vw, (min-width: 640px) 39vw, 19rem"
                      className="object-cover object-[50%_60%] motion-safe:animate-settle"
                    />
                  </div>
                </div>
              </div>
              <div data-reveal="rise" className="mt-6 px-3 text-center sm:mt-8">
                <p className="text-11 font-medium tracking-widest text-gold uppercase">
                  <span className="tabular-nums">{pad(i + 1)}</span> · {dish.origin}
                </p>
                <h3 className="mt-3 text-24 text-white">{dish.name}</h3>
                <p className="mx-auto mt-3 max-w-88 text-16 leading-[1.5] text-pretty text-sand">
                  {dish.description}
                </p>
              </div>
            </li>
          ))}
        </ul>
        <svg aria-hidden className="absolute size-0">
          <clipPath id="dish-arch" clipPathUnits="objectBoundingBox">
            <path d={arch} transform={`scale(${1 / 300} ${1 / 400})`} />
          </clipPath>
        </svg>
      </div>
    </section>
  );
}
