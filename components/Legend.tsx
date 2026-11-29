import { lotusPaths, lotusViewBox } from "./pattern-paths";

// The tale of Nala and Damayanti from the Mahabharata (the Nalopakhyana), retold in four chapters
const chapters = [
  {
    place: "Nishadha",
    title: "A king with a gift",
    body: "Nala ruled the kingdom of Nishadha, famed for his way with horses and his gift in the kitchen. The princess Damayanti chose him as her husband over the gods themselves.",
  },
  {
    place: "The forest",
    title: "A kingdom lost",
    body: "Tricked in a game of dice, Nala lost his throne to his own brother. He was sent into the forest with nothing, and there he and Damayanti were parted.",
  },
  {
    place: "Ayodhya",
    title: "The cook in disguise",
    body: "Changed beyond recognition by the serpent Karkotaka, Nala found work at the court of King Rituparna under a new name, Bahuka: royal charioteer, and royal cook.",
  },
  {
    place: "Vidarbha",
    title: "Known by taste",
    body: "Still searching for him, Damayanti sent for a dish that Bahuka had cooked. One taste and she knew, for no one else could cook like Nala. The two were reunited, and the king won back his kingdom.",
  },
];

const numerals = ["I", "II", "III", "IV"];

// The home page's "Read the Legend" links here. Chapters hang off a gold thread: down the left on
// mobile and tablet, down the middle on desktop with the chapters alternating either side of it.
export default function Legend() {
  return (
    <section
      id="legend"
      aria-labelledby="legend-title"
      className="relative scroll-mt-header-compact overflow-hidden bg-forest-night"
    >
      {/* the lotus lattice falling from the top edge and fading out downward, as on the home statement */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-64 mask-[linear-gradient(to_bottom,black,transparent)] sm:h-72 lg:h-80"
      >
        <div className="absolute inset-0 bg-gold/5 pattern-lotus [--pattern-size:3.5rem] sm:[--pattern-size:4rem] lg:[--pattern-size:4.5rem]" />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grain opacity-[0.07] mix-blend-soft-light" />

      <div className="relative container-fill py-section">
        <div className="mx-auto max-w-240">
          <div className="mx-auto max-w-[34rem] text-center">
            <p data-reveal="rise" className="text-11 font-medium tracking-widest text-gold uppercase">
              The Legend
            </p>
            {/* type follows the other section headings */}
            <h2
              data-reveal="lines"
              id="legend-title"
              className="mt-4 text-28 leading-[1.25] tracking-[-0.02em] text-balance text-white sm:text-40"
            >
              Nala of Nishadha
            </h2>
            <p data-reveal="lines" className="mt-4 text-16 leading-[1.5] text-pretty text-sand">
              His story is told in the Mahabharata, the great epic of ancient India: a king who lost everything, and was
              found again by the taste of his cooking.
            </p>
          </div>

          <div className="relative mt-14 sm:mt-16 lg:mt-20">
            {/* the thread, running through the markers and fading out after the last chapter */}
            <span
              aria-hidden
              className="absolute top-5 bottom-0 left-5 w-px bg-linear-to-b from-gold/40 via-gold/25 to-transparent lg:left-1/2"
            />
            <ol className="space-y-12 sm:space-y-14 lg:space-y-10">
              {chapters.map((chapter, i) => (
                <li key={chapter.title} className="relative pl-16 lg:grid lg:grid-cols-2 lg:gap-x-24 lg:pl-0">
                  {/* chapter marker: a gold-edged diamond on the thread, numbered in roman numerals */}
                  <span
                    aria-hidden
                    className="absolute top-0 left-0 flex size-10 rotate-45 items-center justify-center border border-gold/60 bg-forest-night lg:left-1/2 lg:-ml-5"
                  >
                    <span className="-rotate-45 font-heading text-14 leading-none text-gold">{numerals[i]}</span>
                  </span>
                  <div
                    data-reveal="rise"
                    className={`max-w-[30rem] lg:max-w-none ${i % 2 === 1 ? "lg:col-start-2" : "lg:text-right"}`}
                  >
                    <p className="text-11 font-medium tracking-widest text-gold uppercase">{chapter.place}</p>
                    <h3 className="mt-3 text-24 text-white">{chapter.title}</h3>
                    <p className="mt-3 text-16 leading-[1.5] text-pretty text-sand">{chapter.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* the legend's legacy: the brand lotus, then the phrase his name left behind */}
          <div className="mx-auto mt-16 max-w-[40rem] text-center sm:mt-20">
            <svg viewBox={lotusViewBox} aria-hidden className="mx-auto w-8 fill-gold">
              {lotusPaths.map((d, i) => (
                <path key={i} d={d} />
              ))}
            </svg>
            <p
              data-reveal="lines"
              className="mt-6 font-heading text-24 leading-snug font-bold text-balance text-white sm:text-32"
            >
              In India, food cooked to perfection is still called <span className="text-gold">nala&nbsp;paakam</span>.
            </p>
            <p data-reveal="lines" className="mx-auto mt-4 max-w-[30rem] text-16 leading-[1.5] text-pretty text-sand">
              Tradition even names Nala as the author of a Sanskrit book on cooking, the Pakadarpanam. We took his name as
              a promise to cook the way he did.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
