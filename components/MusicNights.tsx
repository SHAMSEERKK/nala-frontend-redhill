import Image from "next/image";
import BookingButton from "./BookingButton";
import { Arrow, outlineButton } from "./Confirmation";
import { MapsLink, PhoneLink } from "./site-contact";

// Evenings at the bar, on the home page right after The Bar: NALA's own bar fills the background, darkened,
// with three music and dancing photos framed over it. Those three are generic stock (Unsplash License,
// credited in public/images/manifest.json); the copy names no dates or acts, so guests ask what's on.
const photos = [
  {
    src: "/images/music-guitar-played-at-night.jpg",
    alt: "An acoustic guitar being played",
    caption: "Music",
    className: "sm:-rotate-2 sm:translate-y-6",
    position: "object-[40%_50%]",
  },
  {
    src: "/images/music-crowd-hands-up-under-warm-lights.jpg",
    alt: "A crowd with hands in the air under warm lights",
    caption: "Good company",
    className: "sm:z-10 sm:scale-105",
    position: "object-center",
  },
  {
    src: "/images/music-dancing-under-coloured-lights.jpg",
    alt: "A silhouette dancing under coloured lights",
    caption: "Dancing",
    className: "sm:rotate-2 sm:translate-y-6",
    position: "object-[50%_45%]",
  },
];

export default function MusicNights() {
  return (
    <section aria-labelledby="music-title" className="relative isolate overflow-hidden bg-forest-night">
      {/* our bar, full bleed and darkened so the framed photos and the copy sit clearly on top of it */}
      <Image
        src="/images/nala-redhill-bar-and-hand-pumps.jpg"
        alt=""
        fill
        sizes="100vw"
        className="-z-20 object-cover object-[40%_50%]"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-forest-night/55" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-b from-forest-night via-forest-night/10 to-forest-night" />
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-grain opacity-[0.07] mix-blend-soft-light" />

      <div className="container-fill py-section">
        <div className="mx-auto max-w-[40rem] text-center">
          <p data-reveal="rise" className="text-11 font-medium tracking-widest text-gold uppercase">
            After Dark at the Bar
          </p>
          <h2
            id="music-title"
            data-reveal="lines"
            className="mt-4 text-28 leading-[1.25] tracking-[-0.02em] text-balance text-white sm:text-40"
          >
            Music, drinks &amp; good company
          </h2>
          <p data-reveal="lines" className="mx-auto mt-4 max-w-[32rem] text-16 leading-[1.5] text-pretty text-sand">
            When the lamps glow over the bar, NALA turns into Earlswood&rsquo;s favourite local: music on, glasses
            raised and room to celebrate. Gather your friends and make a night of it.
          </p>
        </div>

        {/* three photos pinned up over the bar, the middle one forward */}
        <ul data-reveal="stagger" className="mx-auto mt-12 grid max-w-[60rem] gap-6 sm:mt-16 sm:grid-cols-3 sm:gap-4 lg:gap-8">
          {photos.map((photo) => (
            <li key={photo.src} className={`relative ${photo.className}`}>
              <figure className="border border-gold/40 bg-forest-night p-2 shadow-[0_1.5rem_3rem_-1rem_rgb(0_0_0/0.7)]">
                <div className="relative aspect-4/3 overflow-hidden bg-surface sm:aspect-4/5">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(min-width: 1024px) 19rem, (min-width: 640px) 30vw, 92vw"
                    className={`object-cover ${photo.position}`}
                  />
                </div>
                <figcaption className="pt-3 pb-1 text-center text-11 font-medium tracking-widest text-gold uppercase">
                  {photo.caption}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>

        <div data-reveal="rise" className="mt-14 flex flex-col items-center gap-4 sm:mt-20">
          <div className="flex flex-wrap justify-center gap-3">
            <BookingButton className="group flex h-11 items-center gap-3 bg-gold px-7 text-12 font-medium tracking-widest whitespace-nowrap text-forest-night uppercase outline-gold transition-colors duration-150 ease-brand hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-4">
              Book Your Table
              <Arrow />
            </BookingButton>
            <MapsLink className={outlineButton}>Find Us</MapsLink>
          </div>
          <p className="text-14 text-sand">
            Ask us what&rsquo;s on: <PhoneLink className="text-white underline decoration-gold/50 underline-offset-4 transition-colors duration-150 ease-brand hover:text-gold" />
          </p>
        </div>
      </div>
    </section>
  );
}
