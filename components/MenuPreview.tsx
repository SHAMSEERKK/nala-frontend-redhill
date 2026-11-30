import Image from "next/image";
import Link from "next/link";
import { outlineButton } from "./Confirmation";
import MenuDish from "./MenuDish";
import { dish } from "./menu-data";
import { menuArchPath } from "./pattern-paths";
import { details } from "./restaurant-details";

// a taste of the menu: three appetisers and three curries
const courses = [
  {
    name: "Appetisers",
    note: "Small plates to share while you decide on the rest.",
    dishes: ["Jhinga Til-Tala", "NALA’s 65", "Hara Bhara Kebab"].map(dish),
  },
  {
    name: "Curries",
    note: "Best with rice, naan or a flaky Kerala parotta, ordered on the side.",
    dishes: ["Angamaly Chicken Curry", "Malabar King Fish Curry", "Dal Makhani"].map(dish),
  },
];

export default function MenuPreview() {
  // forest-night at 40% over the page: a step darker than the sections above, lighter than Reservation
  return (
    <section className="bg-forest-night/40">
      <div className="container-fill grid gap-16 py-section lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-5">
          {/* desktop: the photo holds still while the menu scrolls past beside it, narrowed on
              short screens so the whole arch stays in view while it does */}
          <div className="relative max-w-104 lg:sticky lg:top-[calc(var(--spacing-header-compact)+2.75rem)] lg:max-w-[calc((100svh-var(--spacing-header-compact)-5.5rem)*3/4)]">
            <svg
              viewBox="0 0 300 400"
              preserveAspectRatio="none"
              aria-hidden
              data-reveal-outline
              className="absolute -top-3 -left-3 h-[calc(100%+1.5rem)] w-[calc(100%+1.5rem)] overflow-visible text-gold"
            >
              <path d={menuArchPath} fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke" />
            </svg>
            {/* the photo opens inside its gold outline; the wrapper keeps the reveal's mask off the arch clip */}
            <div data-reveal="image" className="overflow-hidden">
              <div className="relative aspect-3/4 bg-surface [clip-path:url(#menu-arch)]">
                <Image
                  src="/images/the-dining-room-in-the-evening-tables-laid-by-a-tall-sash-wi.jpg"
                  alt="A table laid for dinner by candlelight beside a tall window"
                  fill
                  sizes="(min-width: 1024px) 36vw, (min-width: 640px) 26rem, 92vw"
                  className="object-cover object-[42%_50%] motion-safe:animate-settle"
                />
              </div>
            </div>
            <svg aria-hidden className="absolute size-0">
              <clipPath id="menu-arch" clipPathUnits="objectBoundingBox">
                <path d={menuArchPath} transform={`scale(${1 / 300} ${1 / 400})`} />
              </clipPath>
            </svg>
          </div>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <p data-reveal="rise" className="text-11 font-medium tracking-widest text-gold uppercase">On Tonight</p>
          {/* type, spacing and buttons follow the hero */}
          <h2
            data-reveal="lines"
            className="mt-4 text-28 leading-[1.25] tracking-[-0.02em] text-balance text-white sm:text-40"
          >
            Dinner is served
          </h2>
          <p data-reveal="lines" className="mt-4 max-w-[27rem] text-16 leading-[1.5] text-pretty text-sand">
            À la carte, from the Malabar coast to the tandoor. Here is a taste; the full menu adds biryanis, dosas and
            the pub classics, reimagined.
          </p>
          <p data-reveal="rise" className="mt-4 text-14 text-sand">
            {details.days}, {details.dinner}
          </p>

          {courses.map((course) => (
            <div key={course.name} className="mt-14 sm:mt-16">
              <h3
                data-reveal="rise"
                className="flex items-center gap-3 font-sans text-11 font-medium tracking-widest text-gold uppercase"
              >
                <span aria-hidden className="size-1.5 rotate-45 bg-gold" />
                {course.name}
              </h3>
              <p data-reveal="lines" className="mt-3 text-16 leading-[1.5] text-pretty text-sand">{course.note}</p>
              <ul data-reveal="stagger" className="mt-6">
                {course.dishes.map((item) => (
                  <MenuDish key={item.name} dish={item} level={4} />
                ))}
              </ul>
            </div>
          ))}

          <div data-reveal="rise" className="mt-6 flex flex-wrap items-center gap-3">
            {/* the site's standard buttons: solid gold, then gold outline */}
            <Link
              href="/menu"
              className="group flex h-11 items-center gap-3 bg-gold px-7 text-12 font-medium tracking-widest whitespace-nowrap text-forest-night uppercase outline-gold transition-colors duration-150 ease-brand hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              View the Full Menu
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
            <Link href="/order" className={outlineButton}>
              Order Online
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
