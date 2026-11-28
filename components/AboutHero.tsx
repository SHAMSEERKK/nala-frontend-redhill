import Image from "next/image";
import PageHero from "./PageHero";

// Opening of the About page, with a landscape photo in the crowned frame.
export default function AboutHero() {
  return (
    <PageHero
      page="About"
      title={["Named for the king", "who cooked"]}
      intro="NALA takes its name from Nala of Nishadha, the warrior king of the Mahabharata remembered as a legendary cook. We cook in his honour: slowly, with whole spices, and for every guest as if for royalty."
    >
      {/* placeholder photo — a stand-in from the image library; replace with NALA's own kitchen. Squarer
          on tablet, where the column is narrow, so it holds its own beside the copy. */}
      <div className="relative aspect-video overflow-hidden bg-surface sm:aspect-4/3 lg:aspect-video">
        <Image
          src="/images/chefs-plating-at-the-pass-under-copper-lamps.jpg"
          alt="Chefs plating dishes at the pass under copper lamps"
          fill
          sizes="(min-width: 1024px) 34vw, (min-width: 640px) 44vw, 92vw"
          loading="eager"
          fetchPriority="high"
          className="object-cover"
        />
      </div>
    </PageHero>
  );
}
