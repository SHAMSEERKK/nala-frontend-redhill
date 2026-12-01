import ReservationForm from "./ReservationForm";

// Standard section spacing, like every other section. A /#reserve link lands it just below
// the compact sticky header.
export default function Reservation() {
  return (
    <section id="reserve" className="scroll-mt-header-compact bg-forest-night">
      <div className="container-fill py-section">
        <ReservationForm
          intro={
            <>
              <div>
                <p data-reveal="rise" className="text-11 font-medium tracking-widest text-gold uppercase">
                  Reservations
                </p>
                <h2
                  data-reveal="lines"
                  className="mt-4 text-28 leading-[1.25] tracking-[-0.02em] text-balance text-white sm:text-40"
                >
                  Reserve a Table
                </h2>
              </div>
              <p data-reveal="lines" className="mt-4 max-w-88 text-16 leading-[1.5] text-pretty text-sand lg:mt-0">
                Choose a date, a time and how many of you are coming. We&rsquo;ll find the right table, and your booking is made there and then.
              </p>
            </>
          }
        />
      </div>
    </section>
  );
}
