import { details } from "./restaurant-details";

// placeholder answers — confirm each with NALA before launch; contact details and hours come from restaurant-details
const faqs = [
  {
    question: "How do I reserve a table?",
    answer: `Use Reserve a Table to choose a date, the number of guests, a time and how long you’d like to stay. We’ll seat you at a table that suits your party. Leave your name, number and email, and you’ll see your booking and its reference straight away. You can also call us on ${details.phone}.`,
  },
  {
    question: "When are you open?",
    answer: details.hours,
  },
  {
    question: "Can I change or cancel my booking?",
    answer: `Of course. Call us on ${details.phone} and we’ll move or cancel it for you. Letting us know early means we can offer the table to another guest.`,
  },
  {
    question: "Do you take bookings for large groups?",
    answer: "Yes. For seven or more guests, please call us so we can plan the evening and seat you together.",
  },
  {
    question: "Can you cater for allergies and dietary needs?",
    answer:
      "Tell us about any allergies or dietary needs when you book, and again when you arrive. Our team will talk you through the dishes that suit you.",
  },
  {
    question: "Can I celebrate a special occasion with you?",
    answer: `We’d love to host it. Mention the occasion when you book, or email ${details.email} for larger celebrations and we’ll plan the details with you.`,
  },
  {
    question: "Is there a dress code?",
    answer: "There’s no formal dress code. Come as you are and make an evening of it.",
  },
  {
    question: "Why is the restaurant called NALA?",
    answer:
      "NALA is named after King Nala of the Mahabharata, a warrior king remembered as a legendary cook. In India, food cooked to perfection is still called nala paakam.",
  },
];

// FAQPage structured data for search engines; `<` is escaped so the JSON can't close the script tag.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map(({ question, answer }) => ({
    "@type": "Question",
    name: question,
    acceptedAnswer: { "@type": "Answer", text: answer },
  })),
};

const contactLink =
  "text-white underline decoration-gold/50 underline-offset-4 transition-colors duration-150 ease-brand hover:text-gold";

// Continues the booking section: same background, no top padding (the booking section's bottom
// padding is the gap), and the booking box's 60rem width so their edges line up.
export default function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="bg-forest-night">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="container-fill pb-section">
        <div className="mx-auto max-w-240">
          <div className="lg:flex lg:items-end lg:justify-between lg:gap-10">
            <div>
              <p data-reveal="rise" className="text-11 font-medium tracking-widest text-gold uppercase">Good to know</p>
              <h2
                id="faq-title"
                data-reveal="lines"
                className="mt-4 text-28 leading-[1.25] tracking-[-0.02em] text-balance text-white sm:text-40"
              >
                Questions, answered
              </h2>
            </div>
            <p data-reveal="rise" className="mt-4 max-w-88 text-16 leading-[1.5] text-pretty text-sand lg:mt-0">
              Can&rsquo;t find what you&rsquo;re looking for? Call us on{" "}
              <a href={`tel:${details.phone.replaceAll(" ", "")}`} className={contactLink}>
                {details.phone}
              </a>{" "}
              or email{" "}
              <a href={`mailto:${details.email}`} className={contactLink}>
                {details.email}
              </a>
              .
            </p>
          </div>

          {/* Native disclosure: keyboard and screen-reader support built in; sharing a name opens one answer at a time. */}
          <div data-reveal="stagger" className="mt-8 border-b border-gold/20 sm:mt-10">
            {faqs.map(({ question, answer }, i) => (
              <details key={question} name="faq" open={i === 0} className="group border-t border-gold/20">
                <summary className="flex cursor-pointer list-none items-center gap-4 py-5 text-white outline-gold transition-colors duration-150 ease-brand hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden">
                  <span aria-hidden className="w-8 shrink-0 text-11 font-medium tracking-widest text-white/40 tabular-nums">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1 font-heading text-18 font-bold text-pretty sm:text-20">{question}</span>
                  {/* plus that becomes a minus, in a sharp gold box */}
                  <span
                    aria-hidden
                    className="relative flex size-8 shrink-0 items-center justify-center border border-gold/30 text-gold transition-colors duration-150 ease-brand group-open:border-gold"
                  >
                    <span className="absolute h-px w-3 bg-current" />
                    <span className="absolute h-3 w-px bg-current transition-transform duration-200 ease-brand group-open:scale-y-0" />
                  </span>
                </summary>
                <p className="max-w-144 pb-6 pl-12 text-16 leading-[1.5] text-pretty text-sand sm:pr-12">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
