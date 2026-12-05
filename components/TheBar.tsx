import Image from "next/image";
import BookingButton from "./BookingButton";
import { Arrow, outlineButton } from "./Confirmation";
import { MapsLink } from "./site-contact";

// The pub side of NALA, on the home page (and the "The Bar" link in the header): NALA's own bar in Redhill,
// with three drinks beneath it. The small drinks photos are generic stock (Unsplash License, credited in
// public/images/manifest.json); the drinks are named by kind only, as no drinks list is on the site yet.
const drinkPhotos = [
  { src: "/images/bar-pint-poured-from-the-tap.jpg", alt: "A pint of beer poured from the tap", position: "object-[50%_45%]" },
  { src: "/images/bar-red-wine-glasses-raised.jpg", alt: "Two glasses of red wine raised", position: "object-center" },
  { src: "/images/bar-cocktail-with-orange-on-the-bar.jpg", alt: "A cocktail with orange on the bar", position: "object-[70%_50%]" },
];

const drinks = ["Real ales & lagers on tap", "Wines by the glass", "Spirits & cocktails", "Soft drinks & coffee"];

export default function TheBar() {
  return (
    <section id="bar" aria-labelledby="bar-title" className="relative scroll-mt-header-compact overflow-hidden bg-forest-night">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grain opacity-[0.07] mix-blend-soft-light" />

      <div className="relative container-fill grid items-center gap-14 py-section lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-4">
          <p data-reveal="rise" className="text-11 font-medium tracking-widest text-gold uppercase">
            The Bar
          </p>
          <h2
            id="bar-title"
            data-reveal="lines"
            className="mt-4 text-28 leading-[1.25] tracking-[-0.02em] text-balance text-white sm:text-40"
          >
            A proper local,
            <br />
            with a royal kitchen
          </h2>
          <div className="mt-4 max-w-[27rem] space-y-4 text-16 leading-[1.5] text-pretty text-sand">
            <p data-reveal="lines">
              NALA is a pub as much as a restaurant. Pull up a chair for a cold pint, a glass of wine or a cocktail,
              catch up with friends, and order a plate or two from the kitchen when hunger strikes.
            </p>
            <p data-reveal="lines">Your neighbourhood pub on Common Road, Earlswood.</p>
          </div>

          {/* gold diamonds, as beside the course names on the menu preview */}
          <ul data-reveal="stagger" className="mt-6 space-y-3">
            {drinks.map((drink) => (
              <li key={drink} className="flex items-center gap-3 text-16 text-white">
                <span aria-hidden className="size-1.5 shrink-0 rotate-45 bg-gold" />
                {drink}
              </li>
            ))}
          </ul>

          <div data-reveal="rise" className="mt-8 flex flex-wrap items-center gap-3">
            <MapsLink className="group flex h-11 items-center gap-3 bg-gold px-7 text-12 font-medium tracking-widest whitespace-nowrap text-forest-night uppercase outline-gold transition-colors duration-150 ease-brand hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-4">
              Find Us
              <Arrow />
            </MapsLink>
            <BookingButton className={outlineButton}>Reserve a Table</BookingButton>
          </div>
        </div>

        {/* the bar itself, large, with drinks lined up beneath it like glasses along the counter */}
        <div data-reveal="image" className="lg:col-span-7 lg:col-start-6">
          <div className="grid grid-cols-3 gap-3 sm:gap-4">
            <figure className="relative col-span-3 aspect-3/2 overflow-hidden bg-surface">
              <Image
                src="/images/nala-redhill-bar-and-hand-pumps.jpg"
                alt="The bar at NALA in Earlswood: hand pumps, lager taps and a wall of spirits beneath glass lamps"
                fill
                sizes="(min-width: 1024px) 55vw, 92vw"
                className="object-cover object-[40%_50%] motion-safe:animate-settle"
              />
              <figcaption className="absolute bottom-3 left-3 border border-gold/40 bg-forest-night/70 px-3 py-1.5 text-11 font-medium tracking-widest text-gold uppercase backdrop-blur-sm sm:bottom-4 sm:left-4 sm:px-4 sm:py-2">
                Our bar · Common Road, Earlswood
              </figcaption>
            </figure>
            {drinkPhotos.map((photo) => (
              <div key={photo.src} className="relative aspect-square overflow-hidden bg-surface">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(min-width: 1024px) 18vw, 30vw"
                  className={`object-cover ${photo.position}`}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
