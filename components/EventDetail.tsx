"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import EventBooking from "./EventBooking";
import {
  eventLongDate,
  eventTimes,
  fetchEvent,
  fetchEvents,
  money,
  paragraphs,
  priceTag,
  type NalaEvent,
  type NalaEventDetail,
} from "./events-api";
import { BookingApiError } from "./rms-api";
import { PhoneLink } from "./site-contact";

type State = { status: "loading" } | { status: "missing" } | { status: "error" } | { status: "ready"; event: NalaEventDetail };

// An event's page: a photo banner with the date and title, then the details on the left and the
// booking panel on the right (below on phones), and more events underneath.
export default function EventDetail({ slug }: { slug: string }) {
  const [state, setState] = useState<State>({ status: "loading" });
  const [others, setOthers] = useState<NalaEvent[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    fetchEvent(slug, controller.signal)
      .then((event) => {
        setState({ status: "ready", event });
        document.title = `${event.title} — NALA, Earlswood, Redhill`;
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setState({ status: error instanceof BookingApiError && error.status === 404 ? "missing" : "error" });
      });
    fetchEvents(controller.signal)
      .then((list) => setOthers(list.filter((e) => e.slug !== slug).slice(0, 3)))
      .catch(() => {});
    return () => controller.abort();
  }, [slug]);

  // after the page appears, follow a #book link from the home page
  useEffect(() => {
    if (state.status === "ready" && window.location.hash === "#book") {
      document.getElementById("book")?.scrollIntoView();
    }
  }, [state.status]);

  if (state.status === "loading") {
    return <div aria-busy className="-mt-header min-h-[40rem] bg-forest-night/40" />;
  }
  if (state.status !== "ready") {
    return (
      <section className="container-fill py-section text-center">
        <p className="text-11 font-medium tracking-widest text-gold uppercase">Events</p>
        <h1 className="mt-4 text-28 text-white sm:text-40">
          {state.status === "missing" ? "This event isn’t on any more" : "We couldn’t load this event"}
        </h1>
        <p className="mx-auto mt-4 max-w-[28rem] text-16 text-sand">
          {state.status === "missing" ? (
            "It may have finished or been taken down. Take a look at what else is on."
          ) : (
            <>
              Please try again in a moment, or call us on <PhoneLink className="text-white underline" />.
            </>
          )}
        </p>
        <Link
          href="/#events"
          className="mx-auto mt-8 inline-flex h-11 items-center bg-gold px-7 text-12 font-medium tracking-widest text-forest-night uppercase hover:bg-cream"
        >
          See what’s on
        </Link>
      </section>
    );
  }

  const { event } = state;
  const tag = priceTag(event);

  return (
    <>
      <section className="relative -mt-header flex min-h-[26rem] items-end overflow-hidden sm:min-h-[32rem]">
        {event.image_url ? (
          <Image src={event.image_url} alt="" fill priority unoptimized sizes="100vw" className="object-cover" />
        ) : (
          <div aria-hidden className="absolute inset-0 bg-gold/10 pattern-lotus [--pattern-size:4rem]" />
        )}
        <div aria-hidden className="absolute inset-0 bg-forest-night/45" />
        <div aria-hidden className="absolute inset-0 bg-linear-to-t from-forest-night via-forest-night/40 to-forest-night/60" />
        <div className="relative container-fill w-full pt-[calc(var(--spacing-header)+2rem)] pb-10 sm:pb-14">
          <nav aria-label="Breadcrumb">
            <ol className="flex items-center gap-3 text-11 font-medium tracking-widest uppercase">
              <li>
                <Link href="/" className="text-sand/80 transition-colors duration-150 ease-brand hover:text-gold">
                  Home
                </Link>
              </li>
              <li className="flex items-center gap-3">
                <span aria-hidden className="size-1 rotate-45 bg-gold/60" />
                <Link href="/#events" className="text-sand/80 transition-colors duration-150 ease-brand hover:text-gold">
                  Events
                </Link>
              </li>
            </ol>
          </nav>
          <h1 className="mt-4 max-w-[40rem] text-32 leading-[1.15] tracking-[-0.02em] text-balance text-white sm:text-48">
            {event.title}
          </h1>
          <ul className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-14 text-sand">
            <li className="flex items-center gap-2">
              <span aria-hidden className="size-1.5 rotate-45 bg-gold" />
              {eventLongDate(event)}
            </li>
            <li className="flex items-center gap-2">
              <span aria-hidden className="size-1.5 rotate-45 bg-gold" />
              {eventTimes(event)}
            </li>
            {tag && (
              <li className="bg-gold px-3 py-1 text-11 font-medium tracking-widest text-forest-night uppercase">{tag}</li>
            )}
          </ul>
        </div>
      </section>

      <section className="container-fill grid gap-12 py-section lg:grid-cols-12 lg:gap-x-10">
        <div className="lg:col-span-7">
          {(event.description || event.summary) && (
            <>
              <p className="text-11 font-medium tracking-widest text-gold uppercase">About the event</p>
              <div className="mt-4 max-w-[36rem] space-y-4 text-16 leading-[1.6] text-pretty text-sand">
                {paragraphs(event.description || event.summary).map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </>
          )}

          {event.good_to_know.length > 0 && (
            <>
              <p className="mt-10 text-11 font-medium tracking-widest text-gold uppercase">Good to know</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {event.good_to_know.map((item) => (
                  <li key={item} className="border border-gold/30 px-4 py-2 text-14 text-white">
                    {item}
                  </li>
                ))}
              </ul>
            </>
          )}

          {event.menu.length > 0 && (
            <>
              <p className="mt-10 text-11 font-medium tracking-widest text-gold uppercase">Event menu</p>
              <ul className="mt-4 max-w-[36rem] divide-y divide-gold/15 border-y border-gold/15">
                {event.menu.map((item) => (
                  <li key={item.name} className="flex items-baseline justify-between gap-6 py-4">
                    <span>
                      <span className="block text-18 text-white">{item.name}</span>
                      {item.note && <span className="mt-0.5 block text-14 text-sand">{item.note}</span>}
                    </span>
                    {item.price != null && <span className="shrink-0 text-16 text-gold">{money(item.price)}</span>}
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>

        <aside id="book" className="scroll-mt-[calc(var(--spacing-header-compact)+1.5rem)] lg:col-span-5">
          <div className="lg:sticky lg:top-[calc(var(--spacing-header-compact)+1.5rem)]">
            <EventBooking event={event} />
          </div>
        </aside>
      </section>

      {others.length > 0 && (
        <section aria-labelledby="more-events" className="border-t border-gold/15">
          <div className="container-fill py-section">
            <div className="flex items-end justify-between gap-6">
              <h2 id="more-events" className="text-28 leading-[1.25] tracking-[-0.02em] text-white sm:text-32">
                More events
              </h2>
              <Link href="/#events" className="text-12 font-medium tracking-widest text-gold uppercase hover:text-cream">
                See all
              </Link>
            </div>
            <ul className="mt-8 grid gap-6 sm:grid-cols-3">
              {others.map((e) => (
                <li key={e.slug}>
                  <Link href={`/events/${e.slug}`} className="group block">
                    <span className="relative block aspect-16/10 overflow-hidden bg-surface">
                      {e.image_url && (
                        <Image
                          src={e.image_url}
                          alt=""
                          fill
                          unoptimized
                          sizes="(min-width: 640px) 30vw, 92vw"
                          className="object-cover transition-transform duration-700 ease-brand group-hover:scale-105"
                        />
                      )}
                    </span>
                    <span className="mt-4 block text-11 font-medium tracking-widest text-gold uppercase">{eventLongDate(e)}</span>
                    <span className="mt-1 block text-18 text-white transition-colors duration-150 group-hover:text-gold">
                      {e.title}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
