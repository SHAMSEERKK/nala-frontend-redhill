import Image from "next/image";
import Link from "next/link";
import { cartouchePath, cartoucheViewBox, lotusPaths, lotusViewBox } from "./pattern-paths";

type PhotoProps = { src: string; className?: string };

// Capsule photos sit inline in the heading and are sized in em, so they scale and wrap with the type.
function Photo({ src, className = "" }: PhotoProps) {
  return (
    <span
      aria-hidden
      className="relative mx-[0.08em] inline-block h-[1em] w-[2em] overflow-hidden rounded-full bg-surface align-[-0.16em] outline outline-offset-[0.08em] outline-gold/50"
    >
      <Image
        src={src}
        alt=""
        fill
        sizes="(min-width: 1024px) 7vw, (min-width: 640px) 10vw, 15vw"
        className={`object-cover ${className}`}
      />
    </span>
  );
}

export default function Statement() {
  return (
    <section className="relative overflow-hidden bg-forest-night">
      {/* the lotus lattice texture from the footer, fainter here: falling from the top edge and fading out downward */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-64 mask-[linear-gradient(to_bottom,black,transparent)] sm:h-72 lg:h-80"
      >
        <div className="absolute inset-0 bg-gold/2 pattern-lotus [--pattern-size:3.5rem] sm:[--pattern-size:4rem] lg:[--pattern-size:4.5rem]" />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grain opacity-[0.07] mix-blend-soft-light" />

      <div className="relative container-fill grid grid-cols-12 gap-x-4 py-section sm:gap-x-6 lg:gap-x-10">
        <h2
          data-reveal="lines"
          className="col-span-12 text-24 leading-snug tracking-tight text-pretty text-white sm:text-32 lg:text-40"
        >
          Long before NALA,{" "}
          <Photo src="/images/tomatoes-from-the-four-acres-basil.jpg" className="object-[50%_57%]" /> there was
          Nala&nbsp;— a warrior king who mastered the royal kitchen.{" "}
          <Photo src="/images/chefs-plating-at-the-pass-under-copper-lamps.jpg" /> We cook his recipes slowly, with
          whole spices and patience, and serve every guest{" "}
          <Photo src="/images/guests-at-a-candlelit-table-in-the-dim-dining-room.jpg" className="object-[50%_66%]" />{" "}
          like royalty.
        </h2>

        {/* Note sits in the bottom-right corner, so the weight runs from the headline down to it. */}
        <div className="relative col-span-10 col-start-3 mt-10 sm:col-span-8 sm:col-start-5 sm:mt-12 lg:col-span-5 lg:col-start-8 lg:mt-24">
          {/* Brand lotus in the swatch frame from the brand book, square and as tall as the note (just the lotus on mobile). */}
          <div
            aria-hidden
            className="absolute top-0 right-full mr-4 w-10 sm:top-1/2 sm:mr-6 sm:aspect-square sm:h-full sm:max-h-44 sm:w-auto sm:-translate-y-1/2 lg:max-h-none"
          >
            <svg
              viewBox={cartoucheViewBox}
              preserveAspectRatio="none"
              className="absolute inset-0 hidden size-full overflow-visible text-gold/60 sm:block"
            >
              <path d={cartouchePath} fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke" />
            </svg>
            <svg
              viewBox={lotusViewBox}
              className="w-full fill-gold sm:absolute sm:top-1/2 sm:left-1/2 sm:w-[42%] sm:-translate-x-1/2 sm:-translate-y-1/2"
            >
              {lotusPaths.map((d, i) => (
                <path key={i} d={d} />
              ))}
            </svg>
          </div>
          <p data-reveal="lines" className="font-heading text-20 font-bold text-white sm:text-24">Nala of Nishadha</p>
          <p data-reveal="lines" className="mt-3 text-14 leading-relaxed text-pretty text-white/80">
            His story is told in the Mahabharata, the great epic of ancient India. Exiled from his kingdom, Nala worked
            in disguise as a royal charioteer and cook&nbsp;— and his food was so remarkable that his queen, Damayanti,
            knew him by its taste alone.
          </p>
          <Link
            href="/about#legend"
            data-reveal="rise"
            className="group mt-6 flex h-11 w-fit items-center gap-3 bg-gold px-7 text-12 font-medium tracking-widest whitespace-nowrap text-forest-night uppercase outline-gold transition-colors duration-150 ease-brand hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-4 sm:mt-8"
          >
            Read the Legend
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
    </section>
  );
}
