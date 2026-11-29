"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type Testimonial = { quote: string; name: string; occasion: string };

const arrowButton =
  "flex size-11 cursor-pointer items-center justify-center border border-gold/40 text-white outline-gold transition-colors duration-150 ease-brand hover:border-gold hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:border-white/10 disabled:text-white/25";

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="size-4"
    >
      <path d={direction === "left" ? "M10 3 5 8l5 5" : "m6 3 5 5-5 5"} />
    </svg>
  );
}

// A row of review cards on native scroll snapping, so swipes, trackpads and the keyboard (the
// track is focusable) all work; the arrows move one card at a time and dim at either end.
export default function TestimonialSlider({ heading, testimonials }: { heading: ReactNode; testimonials: Testimonial[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  function updateEdges() {
    const el = track.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 1, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 });
  }

  useEffect(() => {
    updateEdges();
    window.addEventListener("resize", updateEdges);
    return () => window.removeEventListener("resize", updateEdges);
  }, []);

  function step(direction: 1 | -1) {
    const el = track.current;
    const list = el?.firstElementChild;
    const card = list?.firstElementChild as HTMLElement | null | undefined;
    if (!el || !list || !card) return;
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <>
      <div className="flex items-end justify-between gap-6">
        <div>{heading}</div>
        <div data-reveal="rise" className="flex shrink-0 gap-3">
          <button
            type="button"
            aria-label="Previous reviews"
            aria-controls="reviews-track"
            disabled={edges.start}
            onClick={() => step(-1)}
            className={arrowButton}
          >
            <Chevron direction="left" />
          </button>
          <button
            type="button"
            aria-label="Next reviews"
            aria-controls="reviews-track"
            disabled={edges.end}
            onClick={() => step(1)}
            className={arrowButton}
          >
            <Chevron direction="right" />
          </button>
        </div>
      </div>

      <div
        id="reviews-track"
        data-reveal="rise"
        ref={track}
        role="region"
        aria-label="Guest reviews"
        tabIndex={0}
        onScroll={updateEdges}
        className="mt-10 snap-x snap-mandatory overflow-x-auto outline-gold scrollbar-none focus-visible:outline-2 focus-visible:outline-offset-4 sm:mt-12 [&::-webkit-scrollbar]:hidden"
      >
        <ul className="flex gap-4 sm:gap-6">
          {testimonials.map((t) => (
            <li key={t.name} className="flex w-[85%] shrink-0 snap-start sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]">
              <figure className="flex w-full flex-col border border-gold/25 p-6 sm:p-8">
                <span aria-hidden className="font-heading text-48 leading-none text-gold">
                  &ldquo;
                </span>
                <blockquote className="mt-1 flex-1">
                  <p className="font-heading text-18 leading-snug font-bold text-pretty text-white sm:text-20">{t.quote}</p>
                </blockquote>
                <figcaption className="mt-8 border-t border-gold/20 pt-5">
                  <span className="block text-16 font-medium text-white">{t.name}</span>
                  <span className="mt-1 block text-11 font-medium tracking-widest text-gold uppercase">{t.occasion}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
