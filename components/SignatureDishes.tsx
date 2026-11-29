import Image from "next/image";
import Link from "next/link";

type Dish = { name: string; origin: string; description: string; image: string };

// placeholder — replace with NALA's signature dishes; the photos are stand-ins from the image library
const dishes: Dish[] = [
  {
    name: "Nalli Nihari",
    origin: "Old Delhi",
    description: "Lamb shank and marrow bone simmered overnight, then finished at dawn with ginger, green chilli and lime.",
    image: "/images/hogget-autumn-greens-anchovy.jpg",
  },
  {
    name: "Kaddu Dum Biryani",
    origin: "Lucknow",
    description: "Saffron rice, vegetables and whole spices sealed inside a roasted pumpkin and cooked slowly on dum.",
    image: "/images/baked-squash-oakley-grain-sage.jpg",
  },
  {
    name: "Meen Pollichathu",
    origin: "Travancore",
    description: "Whole fish rubbed with red masala and curry leaf, wrapped in banana leaf and charred over coals.",
    image: "/images/turbot-on-the-bone-for-two.jpg",
  },
  {
    name: "Double ka Meetha",
    origin: "Hyderabad",
    description: "Bread fried in ghee and soaked in saffron and cardamom milk, finished with almonds and silver leaf.",
    image: "/images/brown-butter-tart-creme-fraiche.jpg",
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
              From four royal kitchens
              <br />
              to your table
            </h2>
            <p data-reveal="lines" className="mt-4 max-w-[27rem] text-16 leading-[1.5] text-pretty text-sand">
              Every royal court in India had a dish its cooks were famous for. These four never leave our menu, and we
              still cook each one the way its court did.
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

        {/* arched windows two abreast, like a palace arcade; desktop keeps them clear of the copy */}
        <ul className="grid gap-16 sm:grid-cols-2 sm:gap-x-10 lg:col-span-6 lg:col-start-7 lg:gap-y-20">
          {dishes.map((dish, i) => (
            <li key={dish.name}>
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
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 19vw, (min-width: 640px) 39vw, 86vw"
                      className="object-cover object-[50%_60%] motion-safe:animate-settle"
                    />
                  </div>
                </div>
              </div>
              <div data-reveal="rise" className="mt-8 px-3 text-center">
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
