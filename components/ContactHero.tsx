import PageHero from "./PageHero";
import { details } from "./restaurant-details";

const address = details.address.join(" ");
// Google Maps' documented search link: opens the address in Maps, ready for directions
const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

const label = "text-11 font-medium tracking-widest text-gold uppercase";
const link = "transition-colors duration-150 ease-brand hover:text-gold";

// Opening of the Contact page, with the essentials in the crowned frame where the About page has
// its photo, so they're the first thing you see: like an engraved visiting card.
export default function ContactHero() {
  return (
    <PageHero
      page="Contact Us"
      title={["We’d love to", "hear from you"]}
      intro="Book a table, plan a celebration or tell us how your evening was. However you get in touch, we’ll reply as soon as we can."
    >
      <div data-reveal="stagger" className="px-4 py-6 text-center sm:px-6 lg:px-8 lg:py-8">
        <address className="not-italic">
          <p className={label}>Visit Us</p>
          <p className="mt-3 text-16 leading-[1.5] text-white">
            {details.address[0]}
            <br />
            {details.address[1]}
          </p>
          <a
            href={directions}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-3 inline-flex items-center gap-2 text-14 text-gold underline decoration-gold/40 underline-offset-4 transition-colors duration-150 ease-brand hover:text-cream"
          >
            Get directions
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              className="size-3.5 transition-transform duration-150 ease-brand group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            >
              <path d="M5 11 11 5M6 5h5v5" />
            </svg>
            <span className="sr-only">(opens Google Maps in a new tab)</span>
          </a>

          {/* call and email sit side by side on desktop, where the card is wide enough for the address */}
          <div className="mt-6 grid gap-6 border-t border-gold/20 pt-6 lg:grid-cols-2">
            <div>
              <p className={label}>Call</p>
              <a href={`tel:${details.phone.replaceAll(" ", "")}`} className={`mt-2 block text-16 text-white ${link}`}>
                {details.phone}
              </a>
            </div>
            <div>
              <p className={label}>Email</p>
              <a href={`mailto:${details.email}`} className={`mt-2 block text-16 text-white ${link}`}>
                {details.email}
              </a>
            </div>
          </div>
        </address>

        <div className="mt-6 border-t border-gold/20 pt-6">
          <p className={label}>Opening Hours</p>
          <p className="mt-2 text-16 text-white">{details.days}</p>
          <p className="mt-1 text-14 text-sand">
            Lunch {details.lunch} &middot; Dinner {details.dinner}
          </p>
        </div>
      </div>
    </PageHero>
  );
}
