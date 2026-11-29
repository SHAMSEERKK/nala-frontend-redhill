import { lotusPaths, lotusViewBox } from "./pattern-paths";
import RoyalFrame from "./RoyalFrame";

// The house rule of the dining room, set in the booking box's frame: gold border, fine inner rule,
// diamond corners.
export default function Hospitality() {
  return (
    <section aria-labelledby="hospitality-title" className="relative overflow-hidden bg-forest-night">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grain opacity-[0.07] mix-blend-soft-light" />

      <div className="relative container-fill py-section">
        <div className="relative mx-auto max-w-240 border border-gold/40 px-6 py-14 text-center sm:px-16 sm:py-20">
          <RoyalFrame />
          <svg viewBox={lotusViewBox} aria-hidden className="mx-auto w-8 fill-gold">
            {lotusPaths.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </svg>
          <p data-reveal="rise" className="mt-6 text-11 font-medium tracking-widest text-gold uppercase">
            Our Welcome
          </p>
          <h2
            data-reveal="lines"
            id="hospitality-title"
            className="mt-4 text-32 leading-tight tracking-[-0.02em] text-balance text-gold sm:text-48 lg:text-56"
          >
            Atithi Devo Bhava
          </h2>
          <p data-reveal="lines" className="mt-3 font-heading text-20 font-bold text-white sm:text-24">
            &ldquo;The guest is god&rdquo;
          </p>
          <p data-reveal="lines" className="mx-auto mt-6 max-w-[34rem] text-16 leading-[1.5] text-pretty text-sand">
            It&rsquo;s one of India&rsquo;s oldest teachings, from the Taittiriya Upanishad, and it&rsquo;s how we run
            our dining room: every guest who comes through the door is welcomed like royalty.
          </p>
        </div>
      </div>
    </section>
  );
}
