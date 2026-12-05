import Image from "next/image";

type Photo = { src: string; alt: string; title: string; caption: string; sizes: string; className: string };

// placeholder — the photos are stand-ins from the image library; replace with NALA's own
const photos: Photo[] = [
  {
    src: "/images/nala-dining-room-portrait.jpg",
    alt: "The dining room laid for dinner beneath the golden NALA arch",
    title: "The dining room",
    caption: "Laid for dinner beneath the NALA arch",
    sizes: "(min-width: 1024px) 25vw, 50vw",
    className: "lg:row-span-2",
  },
  {
    src: "/images/nala-redhill-bar-and-hand-pumps.jpg",
    alt: "The bar at NALA: hand pumps, lager taps and a wall of spirits beneath glass lamps",
    title: "The bar",
    caption: "Real ales, lagers on tap and a wall of spirits",
    sizes: "(min-width: 1024px) 50vw, 100vw",
    className: "col-span-2",
  },
  {
    src: "/images/nala-crispy-prawns-with-dips.jpg",
    alt: "Jhinga Til-Tala: sesame-crusted king prawns with two dips",
    title: "From the kitchen",
    caption: "Jhinga Til-Tala, crusted in toasted sesame",
    sizes: "(min-width: 1024px) 25vw, 50vw",
    className: "lg:row-span-2",
  },
  {
    src: "/images/nala-spritz-and-sizzling-starter.jpg",
    alt: "A spritz beside a sizzling starter, under the NALA arch",
    title: "Drinks & bites",
    caption: "A spritz and a sizzling starter",
    sizes: "(min-width: 1024px) 25vw, 50vw",
    className: "",
  },
  {
    src: "/images/nala-chef-plating-wide.jpg",
    alt: "A chef plating dishes by hand at the pass",
    title: "The pass",
    caption: "Every plate finished by hand",
    sizes: "(min-width: 1024px) 25vw, 50vw",
    className: "",
  },
];

// Bento grid: two columns on mobile and tablet (dense packing tucks the third photo up beside the
// first), four on desktop with the outer photos running two rows tall.
export default function Gallery() {
  return (
    <section id="gallery" aria-labelledby="gallery-title" className="bg-background">
      <div className="container-fill py-section">
        <div className="text-center">
          <p data-reveal="rise" className="text-11 font-medium tracking-widest text-gold uppercase">
            Gallery
          </p>
          {/* type follows the other section headings */}
          <h2
            data-reveal="lines"
            id="gallery-title"
            className="mt-4 text-28 leading-[1.25] tracking-[-0.02em] text-balance text-white sm:text-40"
          >
            An evening at NALA
          </h2>
        </div>

        <div className="mt-10 grid grid-flow-row-dense auto-rows-[11rem] grid-cols-2 gap-3 sm:mt-12 sm:auto-rows-[15rem] sm:gap-4 lg:auto-rows-[17rem] lg:grid-cols-4">
          {photos.map((photo) => (
            <figure
              key={photo.src}
              data-reveal="image"
              className={`group relative overflow-hidden bg-surface ${photo.className}`}
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes={photo.sizes}
                className="object-cover motion-safe:animate-settle"
              />
              {/* desktop: the caption rises in on hover; the alt text carries it everywhere else */}
              <figcaption className="absolute inset-x-0 bottom-0 hidden h-2/5 items-end bg-scrim p-5 opacity-0 transition-opacity duration-300 ease-brand group-hover:opacity-100 lg:flex">
                <span>
                  <span className="block font-heading text-18 font-bold text-white">{photo.title}</span>
                  <span className="mt-1 block text-14 text-sand">{photo.caption}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
