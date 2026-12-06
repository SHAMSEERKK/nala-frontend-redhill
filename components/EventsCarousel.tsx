"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Arrow } from "./Confirmation";
import { eventDateParts, eventTimes, fetchEvents, priceTag, type NalaEvent } from "./events-api";

const arrowButton =
  "flex size-11 cursor-pointer items-center justify-center border border-gold/40 text-white outline-gold transition-colors duration-150 ease-brand hover:border-gold hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:border-white/10 disabled:text-white/25";

function Chevron({ direction, className = "size-4" }: { direction: "left" | "right"; className?: string }) {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className}>
      <path d={direction === "left" ? "M10 3 5 8l5 5" : "m6 3 5 5-5 5"} />
    </svg>
  );
}

function EventCard({ event }: { event: NalaEvent }) {
  const date = eventDateParts(event);
  const soldOut = event.sold_out;
  const tag = priceTag(event);
  const href = `/events/${event.slug}`;

  return (
    <article className="group flex h-full w-full flex-col border border-gold/20 bg-forest-night/60 p-3 transition-colors duration-300 ease-brand hover:border-gold/60 sm:p-4">
      {/* the photo, inset in the card, with the date and price pinned to it */}
      <Link href={href} tabIndex={-1} aria-hidden className="relative block aspect-4/3 overflow-hidden bg-surface">
        {event.image_url ? (
          <Image
            src={event.image_url}
            alt=""
            fill
            unoptimized
            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 80vw"
            className={`object-cover transition-transform duration-700 ease-brand group-hover:scale-105 ${soldOut ? "grayscale-[60%]" : ""}`}
          />
        ) : (
          <span aria-hidden className="absolute inset-0 bg-gold/10 pattern-lotus [--pattern-size:3rem]" />
        )}
        <span className="absolute top-3 left-3 flex w-14 flex-col items-center border border-gold/60 bg-forest-night/85 py-1.5 text-gold backdrop-blur-sm">
          <span className="text-11 font-medium tracking-widest uppercase">{date.weekday}</span>
          <span className="font-heading text-24 leading-none text-white">{date.day}</span>
          <span className="text-11 font-medium tracking-widest uppercase">{date.month}</span>
        </span>
        {tag && (
          <span
            className={`absolute bottom-3 left-3 px-3 py-1 text-11 font-medium tracking-widest uppercase ${
              soldOut ? "bg-forest-night/85 text-sand" : "bg-gold text-forest-night"
            }`}
          >
            {tag}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col px-1 pt-5">
        <p className="text-11 font-medium tracking-widest text-gold uppercase">{eventTimes(event)}</p>
        <h3 className="mt-2 text-20 leading-snug text-white transition-colors duration-150 ease-brand group-hover:text-gold sm:text-22">
          <Link href={href} className="outline-gold focus-visible:outline-2 focus-visible:outline-offset-2">
            {event.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-14 leading-[1.5] text-sand">{event.summary}</p>

        {/* the buttons always sit on the card's bottom line, whatever the title's length */}
        <div className="mt-auto flex items-center justify-between gap-3 pt-6">
          {soldOut ? (
            <span className="flex h-10 items-center border border-white/15 px-5 text-12 font-medium tracking-widest text-sand/60 uppercase">
              Sold out
            </span>
          ) : (
            <Link
              href={`${href}#book`}
              className="group/book flex h-10 items-center gap-3 bg-gold px-5 text-12 font-medium tracking-widest whitespace-nowrap text-forest-night uppercase outline-gold transition-colors duration-150 ease-brand hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              Book now
              <Arrow />
            </Link>
          )}
          {/* a round arrow that opens into "View details" on hover */}
          <Link
            href={href}
            aria-label={`View details: ${event.title}`}
            className="flex h-10 min-w-10 items-center justify-center rounded-full border border-gold/60 px-2.5 text-gold outline-gold transition-all duration-300 ease-brand group-hover:border-gold group-hover:bg-gold group-hover:px-4 group-hover:text-forest-night focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <span className="max-w-0 overflow-hidden text-12 font-medium tracking-widest whitespace-nowrap uppercase transition-[max-width,margin] duration-300 ease-brand group-hover:mr-2 group-hover:max-w-28">
              Details
            </span>
            <Chevron direction="right" />
          </Link>
        </div>
      </div>
    </article>
  );
}

// Upcoming events from the restaurant's system, as a row of cards on native scroll snapping
// (swipe, trackpad, keyboard), with arrows that move one card at a time, as in the Guest Book.
// The section only appears when there is something on (none, or the system unreachable: hidden).
export default function EventsCarousel() {
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });
  const [events, setEvents] = useState<NalaEvent[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    fetchEvents(controller.signal)
      .then(setEvents)
      .catch(() => setEvents([]));
    return () => controller.abort();
  }, []);

  function updateEdges() {
    const el = track.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 1, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1 });
  }

  useEffect(() => {
    updateEdges();
    window.addEventListener("resize", updateEdges);
    return () => window.removeEventListener("resize", updateEdges);
  }, [events]);

  function step(direction: 1 | -1) {
    const el = track.current;
    const list = el?.firstElementChild;
    const card = list?.firstElementChild as HTMLElement | null | undefined;
    if (!el || !list || !card) return;
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * (card.offsetWidth + gap), behavior: reduce ? "auto" : "smooth" });
  }

  if (events.length === 0) return null;

  return (
    <section id="events" aria-labelledby="events-title" className="scroll-mt-header-compact">
      <div className="container-fill py-section">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p data-reveal="rise" className="text-11 font-medium tracking-widest text-gold uppercase">
              What&rsquo;s On
            </p>
            <h2
              id="events-title"
              data-reveal="lines"
              className="mt-4 text-28 leading-[1.25] tracking-[-0.02em] text-balance text-white sm:text-40"
            >
              Upcoming events at NALA
            </h2>
          </div>
          <div data-reveal="rise" className="flex shrink-0 gap-3">
            <button type="button" aria-label="Previous events" aria-controls="events-track" disabled={edges.start} onClick={() => step(-1)} className={arrowButton}>
              <Chevron direction="left" />
            </button>
            <button type="button" aria-label="Next events" aria-controls="events-track" disabled={edges.end} onClick={() => step(1)} className={arrowButton}>
              <Chevron direction="right" />
            </button>
          </div>
        </div>

        <div
          id="events-track"
          data-reveal="rise"
          ref={track}
          role="region"
          aria-label="Upcoming events"
          tabIndex={0}
          onScroll={updateEdges}
          className="mt-10 snap-x snap-mandatory overflow-x-auto outline-gold scrollbar-none focus-visible:outline-2 focus-visible:outline-offset-4 sm:mt-12 [&::-webkit-scrollbar]:hidden"
        >
          <ul className="flex gap-4 sm:gap-6">
            {events.map((event) => (
              <li key={event.slug} className="flex w-[85%] shrink-0 snap-start sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]">
                <EventCard event={event} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
