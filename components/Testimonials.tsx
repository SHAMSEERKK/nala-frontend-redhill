import TestimonialSlider, { type Testimonial } from "./TestimonialSlider";

// placeholder — replace with real guest reviews (used with permission) before launch;
// invented reviews must not go live
const testimonials: Testimonial[] = [
  {
    quote:
      "We came for our anniversary and were looked after like royalty from the moment we sat down. The Dal Makhani alone is worth the journey.",
    name: "Priya S.",
    occasion: "Anniversary dinner",
  },
  {
    quote: "You can taste the patience in every dish. The Malabar King Fish Curry was the best thing we ate all year.",
    name: "James W.",
    occasion: "Dinner for two",
  },
  {
    quote:
      "It felt like being a guest in a palace rather than a restaurant: candlelight, gold, and a welcome as warm as the spices.",
    name: "Ananya R.",
    occasion: "Family celebration",
  },
  {
    quote:
      "Our party of nine was handled beautifully. They called ahead, planned the evening with us and made my father’s birthday unforgettable.",
    name: "Daniel K.",
    occasion: "Birthday party",
  },
  {
    quote: "Quietly grand. The Jhinga Til-Tala and NALA’s 65 had the whole table reaching across for more.",
    name: "Meera N.",
    occasion: "Weekend dinner",
  },
];

export default function Testimonials() {
  return (
    <section id="reviews" aria-labelledby="reviews-title" className="bg-forest-night/40">
      <div className="container-fill py-section">
        <TestimonialSlider
          heading={
            <>
              <p data-reveal="rise" className="text-11 font-medium tracking-widest text-gold uppercase">
                The Guest Book
              </p>
              <h2
                data-reveal="lines"
                id="reviews-title"
                className="mt-4 text-28 leading-[1.25] tracking-[-0.02em] text-balance text-white sm:text-40"
              >
                Fit for a King
              </h2>
            </>
          }
          testimonials={testimonials}
        />
      </div>
    </section>
  );
}
