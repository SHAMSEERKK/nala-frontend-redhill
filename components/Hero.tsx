import Link from "next/link";
import HeroWheel, { type WheelItem } from "./HeroWheel";
import BookingButton from "./BookingButton";

// placeholder captions describing the current photos — replace with NALA's dishes
const wheelItems: WheelItem[] = [
  {
    src: "/images/hand-chopped-beef-tartare-with-a-cured-egg-yolk.jpg",
    title: "Beef tartare",
    description: "Hand-chopped, with a cured egg yolk",
  },
  {
    src: "/images/damson-night-a-long-supper-club-table-laid-by-candlelight.jpg",
    title: "Damson Night",
    description: "A long supper-club table, laid by candlelight",
  },
  {
    src: "/images/four-wedges-of-stonebeck-cheese-laid-out-for-a-tasting.jpg",
    title: "Stonebeck cheese",
    description: "Four wedges laid out for a tasting",
  },
  {
    src: "/images/the-counter-from-the-diners-side-chefs-working-at-the-pass.jpg",
    title: "The counter",
    description: "Chefs at the pass, seen from the diner's side",
  },
  {
    src: "/images/hand-dived-scallops-on-a-boat-deck-off-westray.jpg",
    title: "Hand-dived scallops",
    description: "On the boat deck, off Westray",
  },
  {
    src: "/images/the-seed-room-laid-for-a-private-dinner-beside-the-old-seed.jpg",
    title: "The Seed Room",
    description: "Laid for a private dinner",
  },
  {
    src: "/images/wheels-of-stonebeck-cheese-ageing-on-wooden-shelves.jpg",
    title: "Stonebeck wheels",
    description: "Ageing on wooden shelves",
  },
  {
    src: "/images/a-butcher-in-a-canvas-apron-breaking-down-a-side-of-longhorn.jpg",
    title: "Longhorn beef",
    description: "A whole side, broken down by hand",
  },
  {
    src: "/images/the-whole-restaurant-laid-for-a-party-every-table-set.jpg",
    title: "The dining room",
    description: "Every table set for a party",
  },
  {
    src: "/images/stoneground-flour-and-ears-of-wheat-at-oakley-mill.jpg",
    title: "Oakley Mill flour",
    description: "Stoneground, beside ears of wheat",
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

      <div className="container-fill relative z-20 pt-[calc(var(--spacing-header)+2.5rem)] sm:pt-[calc(var(--spacing-header)+4rem)] lg:flex lg:h-full lg:items-center lg:pt-0">
        <div className="max-w-[34rem] lg:max-w-[36rem]">
          {/* gold on forest-deep is 4.6:1, enough for small text */}
          <p data-reveal="rise" className="mb-2 text-11 leading-none font-medium tracking-widest text-gold uppercase">
            Royal Indian Cuisine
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
            NALA brings royal Indian cuisine to the modern table.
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
