"use client";

import { createContext, useCallback, useContext, useRef, type ReactNode } from "react";
import ReservationForm from "./ReservationForm";

const OpenBookingContext = createContext<() => void>(() => {});

export const useOpenBooking = () => useContext(OpenBookingContext);

// One booking dialog for the whole site, opened by the "Reserve a Table" buttons outside the
// booking section. A native modal <dialog>: focus stays inside, Escape closes it, and focus
// returns to the button that opened it. The form keeps its state between openings; once a
// request is sent the dialog closes and the confirmation page opens.
export default function BookingDialog({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pressedBackdrop = useRef(false);

  const open = useCallback(() => {
    const el = dialog.current;
    if (!el || el.open) return;
    el.showModal();
    document.documentElement.classList.add("overflow-hidden");
  }, []);

  return (
    <OpenBookingContext value={open}>
      {children}
      <dialog
        ref={dialog}
        aria-labelledby="booking-dialog-title"
        onClose={() => document.documentElement.classList.remove("overflow-hidden")}
        // close on a click that starts and ends on the backdrop (the dialog itself has no padding)
        onPointerDown={(e) => (pressedBackdrop.current = e.target === e.currentTarget)}
        onClick={(e) => {
          if (pressedBackdrop.current && e.target === e.currentTarget) dialog.current?.close();
        }}
        className="m-auto max-h-[calc(100svh-2rem)] w-[calc(100%-2rem)] max-w-[calc(60rem+0.75rem)] overflow-y-auto overscroll-contain bg-forest-night p-0 text-white opacity-0 transition-[opacity,translate,display,overlay] transition-discrete duration-300 ease-brand backdrop:bg-forest-night/85 backdrop:backdrop-blur-xs open:translate-y-0 open:opacity-100 starting:open:translate-y-3 starting:open:opacity-0 motion-reduce:transition-none"
      >
        {/* room for the frame's corner diamonds, which sit just outside the border */}
        <div className="relative p-1.5">
          <button
            type="button"
            aria-label="Close booking"
            onClick={() => dialog.current?.close()}
            className="absolute top-4 right-4 z-10 flex size-10 cursor-pointer items-center justify-center border border-gold/40 bg-forest-night text-white outline-gold transition-colors duration-150 ease-brand hover:border-gold hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" aria-hidden className="size-4">
              <path d="m4 4 8 8M12 4l-8 8" />
            </svg>
          </button>
          <ReservationForm
            onBooked={() => dialog.current?.close()}
            intro={
              <>
                <div>
                  <p className="text-11 font-medium tracking-widest text-gold uppercase">Reservations</p>
                  <h2
                    id="booking-dialog-title"
                    className="mt-4 text-28 leading-[1.25] tracking-[-0.02em] text-balance text-white sm:text-40"
                  >
                    Reserve a Table
                  </h2>
                </div>
                <p className="mt-4 max-w-88 text-16 leading-[1.5] text-pretty text-sand lg:mt-0 lg:mr-14">
                  Choose a date, a time and how many of you are coming. We&rsquo;ll find the right table, and your booking is made there and then.
                </p>
              </>
            }
          />
        </div>
      </dialog>
    </OpenBookingContext>
  );
}
