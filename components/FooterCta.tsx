import Link from "next/link";
import { details } from "./restaurant-details";
import BookingButton from "./BookingButton";
import { AddressLine, MapsLink, PhoneLink } from "./site-contact";

const rows = [
  { label: "Open", value: details.days },
  { label: "Lunch", value: details.lunch },
  { label: "Dinner", value: details.dinner },
  // admin-managed contact details (Settings → General Settings), shown live
  {
    label: "Where",
    value: (
      <MapsLink className="transition-colors duration-150 ease-brand hover:text-gold">
        <AddressLine line={0} trimComma />
      </MapsLink>
    ),
  },
  { label: "Call", value: <PhoneLink className="transition-colors duration-150 ease-brand hover:text-gold" /> },
];

// King Nala's mace in thin line work, standing between the copy and the details: the
// orb is drawn, the staff is a 1px line that stretches to the height of the list
function MaceRule() {
  return (
    <div aria-hidden className="flex h-full flex-col items-center text-gold/60">
      <svg viewBox="0 0 24 32" fill="none" stroke="currentColor" className="w-7 shrink-0">
        <g strokeWidth={1}>
          <circle cx="12" cy="2" r="1.5" vectorEffect="non-scaling-stroke" />
          <circle cx="12" cy="12.5" r="8.5" vectorEffect="non-scaling-stroke" />
          <path d="M3.5 12.5Q12 15.5 20.5 12.5M12 4Q8.8 12.5 12 21" vectorEffect="non-scaling-stroke" />
          <path d="M8.5 24h7M9.5 27.5h5M12 21v11" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
      <div className="w-px flex-1 bg-current" />
    </div>
  );
}

// Closing call to action on every page, with the essentials beside it. Same colour and
// grain as the footer below it, separated only by a hairline inside the page margins.
export default function FooterCta() {
  return (
    <section className="relative overflow-hidden bg-forest-night">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grain opacity-[0.07] mix-blend-soft-light" />

      <div className="relative container-fill">
        <div className="grid gap-10 border-b border-border/20 py-section lg:grid-cols-12 lg:gap-x-10">
          <div className="lg:col-span-5 lg:self-center">
            <p data-reveal="rise" className="text-11 font-medium tracking-widest text-gold uppercase">
              Book a Table
            </p>
            {/* the site's h3 step (24 / 28 / 32): a closing band, quieter than the 40px section headings */}
            <h2
              data-reveal="lines"
              className="mt-3 text-24 leading-[1.25] tracking-[-0.02em] text-balance text-white sm:text-28 lg:text-32"
            >
              Join us at the king’s table
            </h2>
            <p data-reveal="lines" className="mt-3 max-w-[27rem] text-16 leading-[1.5] text-pretty text-sand">
              Book online, or call us and we’ll find you a table.
            </p>

            {/* the site's standard buttons: solid gold, then gold outline */}
            <div data-reveal="rise" className="mt-6 flex flex-wrap items-center gap-3">
              <BookingButton
                className="group flex h-11 items-center gap-3 bg-gold px-7 text-12 font-medium tracking-widest whitespace-nowrap text-forest-night uppercase outline-gold transition-colors duration-150 ease-brand hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-4"
              >
                Reserve a Table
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
              </BookingButton>
              <Link
                href="/menu"
                className="flex h-11 items-center border border-gold/50 px-7 text-12 font-medium tracking-widest whitespace-nowrap text-white uppercase outline-gold transition-colors duration-150 ease-brand hover:border-gold hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-4"
              >
                View the Menu
              </Link>
            </div>
          </div>

          <div className="hidden lg:col-span-1 lg:flex lg:justify-center">
            <MaceRule />
          </div>

          <dl data-reveal="stagger" className="lg:col-span-6">
            {rows.map((row) => (
              <div
                key={row.label}
                className="flex items-baseline justify-between gap-6 border-t border-gold/10 py-3 last:border-b"
              >
                <dt className="text-11 font-medium tracking-widest text-sand/70 uppercase">{row.label}</dt>
                <dd className="text-right text-16 text-white">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
