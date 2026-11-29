import Image from "next/image";
import Link from "next/link";
import { archPath } from "./pattern-paths";
import BookingButton from "./BookingButton";

export default function Welcome() {
  return (
    <section className="relative overflow-hidden bg-background">
      {/* brand horse motif, tone on tone and cropped by the right edge as in the brand book */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-20 bottom-0 aspect-563/551 w-104 bg-forest-night/40 mask-[url(/images/horse-motif.svg)] mask-contain mask-no-repeat sm:-right-28 sm:w-136 lg:-right-40 lg:w-3xl opacity-40"
      />
      <div className="relative container-fill grid items-center gap-16 py-section lg:grid-cols-12 lg:gap-x-10">
        <div className="relative max-w-104 lg:col-span-5 lg:max-w-none">
          <svg
            viewBox="0 0 300 400"
            preserveAspectRatio="none"
            aria-hidden
            data-reveal-outline
            className="absolute -top-3 -left-3 h-[calc(100%+1.5rem)] w-[calc(100%+1.5rem)] overflow-visible text-gold"
          >
            <path d={archPath} fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke" />
          </svg>
          {/* the reveal sits on a plain wrapper, since the arch clips the photo itself */}
          <div data-reveal="image">
            <div className="relative aspect-3/4 bg-surface [clip-path:url(#welcome-arch)]">
              <Image
                src="/images/the-long-oak-table-laid-for-dinner-by-candlelight.jpg"
                alt="A long oak table laid for dinner by candlelight"
                fill
                sizes="(min-width: 1024px) 36vw, (min-width: 640px) 26rem, 92vw"
                className="object-cover"
              />
            </div>
          </div>
          <svg aria-hidden className="absolute size-0">
            <clipPath id="welcome-arch" clipPathUnits="objectBoundingBox">
              <path d={archPath} transform={`scale(${1 / 300} ${1 / 400})`} />
            </clipPath>
          </svg>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <p data-reveal="rise" className="text-11 font-medium tracking-widest text-gold uppercase">Welcome to NALA</p>
          {/* type, spacing and buttons follow the hero */}
          <h2
            data-reveal="lines"
            className="mt-4 text-28 leading-[1.25] tracking-[-0.02em] text-balance text-white sm:text-40"
          >
            Spices ground at dawn.
            <br />
            Dinner when the dal is&nbsp;ready.
          </h2>
          <div className="mt-4 max-w-[27rem] space-y-4 text-16 leading-[1.5] text-pretty text-sand">
            <p data-reveal="lines">
              In India, food cooked to perfection is still called <em className="text-white">nala&nbsp;paakam</em>
              &nbsp;— cooking worthy of King Nala himself. We took his name as a promise.
            </p>
            <p data-reveal="lines">
              So we cook the slow way: recipes from India&rsquo;s royal kitchens, a tandoor lit hours before service,
              and gravies given all the time they need. Come hungry, and stay a while.
            </p>
          </div>
          <div data-reveal="rise" className="mt-7 flex flex-wrap items-center gap-3">
            <Link
              href="/about"
              className="group flex h-11 items-center gap-3 bg-gold px-7 text-12 font-medium tracking-widest whitespace-nowrap text-forest-night uppercase outline-gold transition-colors duration-150 ease-brand hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              Our Story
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
    </section>
  );
}
