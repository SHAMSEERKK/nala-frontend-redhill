import ArchPhoto from "./ArchPhoto";

type Pillar = { title: string; body: string; image: string; imageClassName?: string };

// placeholder copy to confirm with NALA; the photos are stand-ins from the image library
const pillars: Pillar[] = [
  {
    title: "Spices ground at dawn",
    body: "Nothing comes from a jar. Whole spices are toasted and ground every morning, so each masala starts fresh.",
    image: "/images/the-seed-merchants-drawers-along-the-back-wall-of-the-dining.jpg",
  },
  {
    title: "The day’s best produce",
    body: "Vegetables, meat and fish arrive each morning, and the kitchen cooks with whatever is best that day.",
    image: "/images/a-crate-of-just-delivered-beetroot-radishes-and-cauliflower.jpg",
  },
  {
    title: "All the time it needs",
    body: "Dals simmer overnight and the tandoor is lit hours before service. Nothing leaves the kitchen until it’s ready.",
    image: "/images/mussels-cider-sea-beet.jpg",
    imageClassName: "object-[50%_55%]",
  },
  {
    title: "Recipes from royal courts",
    body: "From Lucknow’s slow dum to the spice coast of Malabar, every dish follows the kitchen of a royal court.",
    image: "/images/cracked-grain-brown-butter-herbs.jpg",
  },
];

const pad = (n: number) => String(n).padStart(2, "0");

// Four arched windows in a row on desktop, after the Signature Dishes arcade on the home page.
export default function HowWeCook() {
  return (
    <section aria-labelledby="how-we-cook-title" className="bg-background">
      <div className="container-fill py-section">
        {/* heading and note side by side on desktop, as on the FAQ */}
        <div className="lg:flex lg:items-end lg:justify-between lg:gap-10">
          <div>
            <p data-reveal="rise" className="text-11 font-medium tracking-widest text-gold uppercase">
              How We Cook
            </p>
            <h2
              data-reveal="lines"
              id="how-we-cook-title"
              className="mt-4 text-28 leading-[1.25] tracking-[-0.02em] text-balance text-white sm:text-40"
            >
              Four promises
              <br />
              from the royal kitchen
            </h2>
          </div>
          <p data-reveal="lines" className="mt-4 max-w-88 text-16 leading-[1.5] text-pretty text-sand lg:mt-0">
            Recipes change from one royal court to the next. The rules in our kitchen never do.
          </p>
        </div>

        <ul className="mt-12 grid gap-16 sm:mt-14 sm:grid-cols-2 sm:gap-x-10 lg:mt-16 lg:grid-cols-4">
          {pillars.map((pillar, i) => (
            <li key={pillar.title}>
              {/* inset by the outline's overhang, so the gold line stays inside the column */}
              <ArchPhoto
                id={`pillar-arch-${i}`}
                src={pillar.image}
                alt=""
                sizes="(min-width: 1024px) 19vw, (min-width: 640px) 39vw, 86vw"
                className="m-3"
                imageClassName={`motion-safe:animate-settle ${pillar.imageClassName ?? ""}`}
                reveal
              />
              <div data-reveal="rise" className="mt-8 px-3 text-center">
                <p className="text-11 font-medium tracking-widest text-gold tabular-nums">{pad(i + 1)}</p>
                <h3 className="mt-3 text-24 text-balance text-white">{pillar.title}</h3>
                <p className="mx-auto mt-3 max-w-88 text-16 leading-[1.5] text-pretty text-sand">{pillar.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
