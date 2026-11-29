import ArchPhoto from "./ArchPhoto";
import { details } from "./restaurant-details";

// placeholder copy to confirm with NALA; it promises only what the FAQ already does
const points = ["Tables for seven or more", "A menu planned with you", "Birthdays, anniversaries and family feasts"];

// Large parties and occasions, laid out like the home page's Welcome: arched photo, then the copy.
export default function Celebrations() {
  return (
    <section aria-labelledby="celebrations-title" className="bg-background">
      <div className="container-fill grid items-center gap-16 py-section lg:grid-cols-12 lg:gap-x-10">
        {/* placeholder photo — a stand-in from the image library */}
        <ArchPhoto
          id="celebrations-arch"
          src="/images/the-seed-rooms-long-table-by-candlelight-beside-the-old-seed.jpg"
          alt="A long table set by candlelight for a private dinner"
          sizes="(min-width: 1024px) 36vw, (min-width: 640px) 26rem, 92vw"
          className="max-w-104 lg:col-span-5 lg:max-w-none"
          imageClassName="motion-safe:animate-settle"
          reveal
        />

        <div className="lg:col-span-6 lg:col-start-7">
          <p data-reveal="rise" className="text-11 font-medium tracking-widest text-gold uppercase">Celebrations</p>
          {/* type, spacing and buttons follow the other sections */}
          <h2
            id="celebrations-title"
            data-reveal="lines"
            className="mt-4 text-28 leading-[1.25] tracking-[-0.02em] text-balance text-white sm:text-40"
          >
            Planning something
            <br />
            bigger?
          </h2>
          <p data-reveal="lines" className="mt-4 max-w-[27rem] text-16 leading-[1.5] text-pretty text-sand">
            For a large party, or an occasion that deserves a little ceremony, tell us what you have in mind and
            we&rsquo;ll plan the evening with you.
          </p>
          {/* gold diamonds, as beside the course names on the menu preview */}
          <ul data-reveal="stagger" className="mt-6 space-y-3">
            {points.map((point) => (
              <li key={point} className="flex items-center gap-3 text-16 text-white">
                <span aria-hidden className="size-1.5 shrink-0 rotate-45 bg-gold" />
                {point}
              </li>
            ))}
          </ul>
          <div data-reveal="rise" className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#enquiry"
              className="group flex h-11 items-center gap-3 bg-gold px-7 text-12 font-medium tracking-widest whitespace-nowrap text-forest-night uppercase outline-gold transition-colors duration-150 ease-brand hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              Send an Enquiry
              {/* points up: the form is further up this page */}
              <svg
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
                className="size-4 transition-transform duration-150 ease-brand group-hover:-translate-y-0.5"
              >
                <path d="M8 13V3M4 7l4-4 4 4" />
              </svg>
            </a>
            <a
              href={`tel:${details.phone.replaceAll(" ", "")}`}
              className="flex h-11 items-center border border-gold/50 px-7 text-12 font-medium tracking-widest whitespace-nowrap text-white uppercase outline-gold transition-colors duration-150 ease-brand hover:border-gold hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              Call {details.phone}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
