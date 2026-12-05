import Image from "next/image";
import Link from "next/link";
import BookingButton from "./BookingButton";
import { Arrow } from "./Confirmation";
import { details } from "./restaurant-details";

// Events & Offers on the home page (and the "Events" link in the header): the seasonal push, a weekly
// reason to come and the celebrations offer. Kept to what NALA already offers (the opening hours, and group
// bookings as in the FAQ); add real events here — live evenings, a Sunday roast, set menus — once confirmed.
type Event = {
  eyebrow: string;
  title: string;
  text: string;
  image: string;
  alt: string;
  action: { label: string; booking: true } | { label: string; href: string };
};

const events: Event[] = [
  {
    eyebrow: "December",
    title: "Christmas & New Year",
    text: "Festive lunches and dinners with friends, family and the office. December tables go quickly, so book yours early.",
    image: "/images/nala-table-laid-for-a-feast.jpg",
    alt: "A long table laid with dishes to share",
    action: { label: "Book a festive table", booking: true },
  },
  {
    eyebrow: "Every week",
    title: "Sunday at NALA",
    text: `Lunch from ${details.lunch.split(" – ")[0]} and dinner from ${details.dinner.split(" – ")[0]}: a long, slow Sunday table for the whole family, close to home in Earlswood.`,
    image: "/images/nala-starters-and-burgers-to-share.jpg",
    alt: "Starters, burgers and sides laid out to share",
    action: { label: "Reserve for Sunday", booking: true },
  },
  {
    eyebrow: "Celebrations",
    title: "Birthdays, anniversaries & groups",
    text: "Parties of seven or more, seated together with a menu planned with you. Tell us the occasion and we’ll take care of the rest.",
    image: "/images/nala-feast-beneath-the-arch.jpg",
    alt: "A table laid for a celebration beneath the NALA arch",
    action: { label: "Plan a celebration", href: "/contact#enquiry" },
  },
];

const textLink =
  "group mt-5 inline-flex items-center gap-2 text-12 font-medium tracking-widest text-gold uppercase outline-gold transition-colors duration-150 ease-brand hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-4";

export default function EventsOffers() {
  return (
    <section id="events" aria-labelledby="events-title" className="scroll-mt-header-compact bg-background">
      <div className="container-fill py-section">
        <div className="lg:flex lg:items-end lg:justify-between lg:gap-10">
          <div>
            <p data-reveal="rise" className="text-11 font-medium tracking-widest text-gold uppercase">
              Events &amp; Offers
            </p>
            <h2
              id="events-title"
              data-reveal="lines"
              className="mt-4 text-28 leading-[1.25] tracking-[-0.02em] text-balance text-white sm:text-40"
            >
              Always a reason to gather
            </h2>
          </div>
          <p data-reveal="lines" className="mt-4 max-w-[30rem] text-16 leading-[1.5] text-pretty text-sand lg:mt-0">
            From seasonal feasts and Sunday lunch to birthdays and New Year&rsquo;s Eve, there is always a reason to
            gather at the king&rsquo;s table in Earlswood. See what&rsquo;s coming up, or reserve your table before it
            fills.
          </p>
        </div>

        <ul data-reveal="stagger" className="mt-10 grid gap-12 sm:mt-12 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-3 lg:gap-x-10">
          {events.map((event) => (
            <li key={event.title} className="flex flex-col">
              <div className="relative aspect-4/3 overflow-hidden bg-surface">
                <Image
                  src={event.image}
                  alt={event.alt}
                  fill
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
                  className="object-cover"
                />
              </div>
              <p className="mt-6 text-11 font-medium tracking-widest text-gold uppercase">{event.eyebrow}</p>
              <h3 className="mt-2 text-24 text-white">{event.title}</h3>
              <p className="mt-3 flex-1 text-16 leading-[1.5] text-pretty text-sand">{event.text}</p>
              <div>
                {"booking" in event.action ? (
                  <BookingButton className={textLink}>
                    {event.action.label}
                    <Arrow />
                  </BookingButton>
                ) : (
                  <Link href={event.action.href} className={textLink}>
                    {event.action.label}
                    <Arrow />
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
