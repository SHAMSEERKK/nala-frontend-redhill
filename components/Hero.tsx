import Link from "next/link";
import HeroWheel, { type WheelItem } from "./HeroWheel";
import BookingButton from "./BookingButton";

// photos from NALA's Redhill shoot (dish names as on the Redhill menu), opening on the bar so visitors see
// straight away that NALA is a pub as well as a restaurant; the pint and the wine are generic stock photos
const wheelItems: WheelItem[] = [
  {
    src: "/images/nala-redhill-bar-and-hand-pumps.jpg",
    title: "The bar",
    description: "Real ales and lagers on tap, Common Road, Earlswood",
  },
  {
    src: "/images/nala-crispy-rolls-with-chutneys.jpg",
    title: "Jhinga Til-Tala",
    description: "King prawns crusted in toasted sesame",
  },
  {
    src: "/images/nala-spritz-and-sizzling-starter.jpg",
    title: "At the bar",
    description: "A spritz beside a sizzling starter",
  },
  {
    src: "/images/bar-pint-poured-from-the-tap.jpg",
    title: "A pint at the bar",
    description: "Pulled fresh from the tap",
  },
  {
    src: "/images/nala-fritters-with-red-chutney-and-mint-dip.jpg",
    title: "NALA’s 65",
    description: "Gunpowder-spiced chicken, tomato-garlic chutney",
  },
  {
    src: "/images/nala-chef-plating-at-the-pass.jpg",
    title: "At the pass",
    description: "Every plate finished by hand",
  },
  {
    src: "/images/nala-street-style-chaat-with-pomegranate.jpg",
    title: "Samosa Chana Chaat",
    description: "Sweet yoghurt, tamarind and pomegranate",
  },
  {
    src: "/images/nala-dining-room-under-the-nala-arch.jpg",
    title: "The dining room",
    description: "Laid for dinner beneath the NALA arch",
  },
  {
    src: "/images/nala-grilled-sharing-bowl.jpg",
    title: "Devil Chicken",
    description: "Chicken and bell peppers in a tangy, spicy sauce",
  },
  {
    src: "/images/bar-red-wine-glasses-raised.jpg",
    title: "Drinks with friends",
    description: "Wine, cocktails and a proper local welcome",
  },
  {
    src: "/images/nala-burger-and-fries.jpg",
    title: "Tandoori Chicken Burger",
    description: "The pub classic, reimagined, with gunpowder chips",
  },
  {
    src: "/images/bar-cocktail-with-orange-on-the-bar.jpg",
    title: "Cocktails at the bar",
    description: "Mixed to order, with a twist of orange",
  },
  {
    src: "/images/nala-table-laid-for-a-feast.jpg",
    title: "A table to share",
    description: "Laid for a feast with friends",
  },
  {
    src: "/images/nala-starters-and-burgers-to-share.jpg",
    title: "The spread",
    description: "Starters, burgers and sides to share",
  },
];

export default function Hero() {
  return (
    <section className="relative -mt-header overflow-hidden pb-section lg:h-svh lg:min-h-[46rem] lg:pb-0">
      {/* flat brand green with the brand-book lotus lattice as a fine texture, shown only
          toward the edges; faint grain keeps the header's fade from banding */}
      <div aria-hidden className="pointer-events-none absolute inset-0 mask-edges [--edge-from:75%] [--edge-to:260%]">
        <div className="absolute inset-0 bg-gold/12 pattern-lotus [--pattern-size:3.5rem] sm:[--pattern-size:4rem] lg:[--pattern-size:4.5rem]" />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grain opacity-[0.07] mix-blend-soft-light" />
      {/* the brand book's caparisoned horse, large and faded into the green like on the brand cover:
          rising from the bottom edge between the copy and the photo wheel, facing the words */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-28 bottom-[38%] aspect-563/551 w-[26rem] bg-gold opacity-[0.11] mask-[url(/images/horse-motif.svg)] mask-contain mask-no-repeat sm:-right-20 sm:w-[34rem] lg:right-auto lg:-bottom-[10%] lg:left-[18%] lg:w-[min(52vw,50rem)]"
      />

      <div className="container-fill relative z-20 pt-[calc(var(--spacing-header)+2.5rem)] sm:pt-[calc(var(--spacing-header)+4rem)] lg:flex lg:h-full lg:items-center lg:pt-0">
        <div className="max-w-[34rem] lg:max-w-[36rem]">
          {/* gold on forest-deep is 4.6:1, enough for small text */}
          <p data-reveal="rise" className="mb-2 text-11 leading-none font-medium tracking-widest text-gold uppercase">
            Indian Restaurant &amp; Pub · Earlswood, Redhill
          </p>
          <h1
            data-reveal="lines"
            className="text-28 leading-[1.25] tracking-[-0.02em] text-balance text-white sm:text-40"
          >
            Legacy you can taste,
            <br />
            from the kitchen of a king
          </h1>
          {/* non-breaking spaces keep each em dash off the start of a line */}
          <p data-reveal="lines" className="mt-4 max-w-[27rem] text-16 leading-[1.5] text-pretty text-sand">
            Rooted in the legend of King Nala&nbsp;— warrior, master chef and symbol of divine hospitality&nbsp;—
            NALA is a royal Indian kitchen and a proper local pub in Earlswood, Redhill.
          </p>
          {/* the site's standard buttons: solid gold, then gold outline */}
          <div data-reveal="rise" className="mt-7 flex flex-wrap items-center gap-3">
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
            <BookingButton
              className="flex h-11 items-center border border-gold/50 px-7 text-12 font-medium tracking-widest whitespace-nowrap text-white uppercase outline-gold transition-colors duration-150 ease-brand hover:border-gold hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              Reserve a Table
            </BookingButton>
          </div>
        </div>
      </div>

      <div className="mt-14 sm:mt-16 lg:mt-0">
        <HeroWheel items={wheelItems} />
      </div>
    </section>
  );
}
