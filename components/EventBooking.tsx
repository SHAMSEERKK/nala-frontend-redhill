"use client";

import { useId, useState, type FormEvent } from "react";
import { Arrow } from "./Confirmation";
import {
  bookEvent,
  eventLongDate,
  money,
  type EventBookingConfirmation,
  type NalaEventDetail,
} from "./events-api";
import { chip, errorText, fieldLabel, input, label, textarea } from "./form-styles";
import { BookingApiError } from "./rms-api";
import { PhoneLink } from "./site-contact";

const stepButton =
  "flex size-10 cursor-pointer items-center justify-center text-white outline-gold transition-colors duration-150 ease-brand hover:bg-gold hover:text-forest-night focus-visible:outline-2 focus-visible:-outline-offset-2 disabled:cursor-not-allowed disabled:text-white/25 disabled:hover:bg-transparent";

type Choice = { id: string; kind: "tickets" | "table"; title: string; detail: string; price: string | null; left: number };

function choicesFor(event: NalaEventDetail): Choice[] {
  const list: Choice[] = [];
  if (event.tickets) {
    list.push({
      id: "tickets",
      kind: "tickets",
      title: "Individual tickets",
      detail: event.tickets.left > 0 ? `${event.tickets.left} left` : "Sold out",
      price: event.tickets.price,
      left: event.tickets.left,
    });
  }
  for (const table of event.tables) {
    list.push({
      id: table.id,
      kind: "table",
      title: table.name,
      detail: table.left > 0 ? `${table.seats} seats · ${table.left} left` : "Sold out",
      price: table.price,
      left: table.left,
    });
  }
  return list;
}

// The booking panel on an event's page: tickets or a table, how many, an arrival time when the
// event has them, the guest's details, and the total (or Free). Booked with the restaurant's
// system, which checks what is left as it saves.
export default function EventBooking({ event }: { event: NalaEventDetail }) {
  const choices = choicesFor(event);
  const [choiceId, setChoiceId] = useState(choices.find((c) => c.left > 0)?.id ?? "");
  const [quantity, setQuantity] = useState(2);
  const [slotTime, setSlotTime] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState("");
  const [booked, setBooked] = useState<EventBookingConfirmation | null>(null);
  const [idempotencyKey] = useState(() => crypto.randomUUID());
  const id = useId();

  const choice = choices.find((c) => c.id === choiceId);
  const max = choice?.kind === "tickets" ? Math.min(event.tickets?.max_per_booking ?? 8, choice.left) : 1;
  const count = choice?.kind === "tickets" ? Math.max(1, Math.min(quantity, max)) : 1;
  const free = event.pricing === "free";
  const total = choice?.price != null && !free ? Number(choice.price) * count : null;

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending || !choice) return;
    const form = new FormData(e.currentTarget);
    const value = (name: string) => String(form.get(name) ?? "").trim();
    const next: Record<string, string> = {};
    if (event.slots && !slotTime) next.time = "Choose a time.";
    if (!value("name")) next.name = "Enter your name.";
    if (value("phone").replace(/\D/g, "").length < 7) next.phone = "Enter a phone number.";
    setErrors(next);
    setProblem("");
    if (Object.keys(next).length) return;
    setSending(true);
    try {
      const result = await bookEvent(
        event.slug,
        {
          kind: choice.kind,
          ...(choice.kind === "table" ? { table_type: choice.id } : {}),
          quantity: count,
          ...(event.slots ? { slot_time: slotTime } : {}),
          customer_name: value("name"),
          customer_phone: value("phone"),
          customer_email: value("email"),
          special_requests: value("requests"),
        },
        idempotencyKey,
      );
      setBooked(result);
    } catch (error) {
      setProblem(error instanceof BookingApiError ? error.message : "Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  }

  if (booked) {
    return (
      <div role="status" className="border border-gold/60 bg-forest-night/40 p-6 sm:p-8">
        <p className={label}>You&rsquo;re booked</p>
        <p className="mt-4 font-heading text-28 leading-tight text-white">See you there, {booked.customer_name.split(" ")[0]}</p>
        <dl className="mt-6 grid gap-3 border-t border-gold/20 pt-6 text-14">
          <div className="flex justify-between gap-4">
            <dt className="text-sand">Reference</dt>
            <dd className="font-medium tracking-widest text-gold">{booked.reference}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-sand">Event</dt>
            <dd className="text-right text-white">{booked.event.title}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-sand">When</dt>
            <dd className="text-right text-white">
              {eventLongDate(event)}
              {booked.slot_time ? `, arrive ${booked.slot_time}` : ""}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-sand">Booking</dt>
            <dd className="text-right text-white">
              {booked.kind === "tickets"
                ? `${booked.quantity} ticket${booked.quantity === 1 ? "" : "s"}`
                : `${booked.table}, ${booked.guest_count} guests`}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-sand">Total</dt>
            <dd className="text-right text-white">{booked.total ? `${money(booked.total)}, pay at the venue` : "Free"}</dd>
          </div>
        </dl>
        <p className="mt-6 text-14 text-sand">
          Keep your reference handy. To change or cancel, call us on <PhoneLink className="text-white underline" />.
        </p>
      </div>
    );
  }

  if (event.sold_out || !choice) {
    return (
      <div className="border border-gold/40 p-6 sm:p-8">
        <p className={label}>Reserve your place</p>
        <p className="mt-4 text-22 text-white">This event is sold out</p>
        <p className="mt-2 text-14 text-sand">
          Call us on <PhoneLink className="text-white underline" /> to ask about returns, or see our other events.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="border border-gold/40 bg-forest-night/40 p-6 sm:p-8">
      <p className={label}>Reserve your place</p>

      <fieldset className="mt-5">
        <legend className={fieldLabel}>Choose</legend>
        <div className="mt-2 grid gap-2">
          {choices.map((c) => (
            <label key={c.id} className={c.left === 0 ? "cursor-not-allowed" : "cursor-pointer"}>
              <input
                type="radio"
                name="choice"
                value={c.id}
                checked={choiceId === c.id}
                disabled={c.left === 0}
                onChange={() => setChoiceId(c.id)}
                className="peer sr-only"
              />
              <span className="flex items-center justify-between gap-4 border border-white/20 px-4 py-3 transition-colors duration-150 ease-brand peer-checked:border-gold peer-checked:bg-gold/10 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold peer-disabled:opacity-40 hover:border-gold/60">
                <span>
                  <span className="block text-16 text-white">{c.title}</span>
                  <span className="block text-12 text-sand">{c.detail}</span>
                </span>
                <span className="shrink-0 text-14 font-medium text-gold">
                  {free || c.price == null ? "Free" : c.kind === "tickets" ? `${money(c.price)} each` : money(c.price)}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      {event.slots && (
        <fieldset className="mt-6">
          <legend className={fieldLabel}>Choose your time</legend>
          <div className="mt-2 grid grid-cols-4 gap-1.5">
            {event.slots.map((s) => (
              <label key={s.time} title={s.left ? `${s.left} places left` : "Fully booked"}>
                <input
                  type="radio"
                  name="time"
                  value={s.time}
                  checked={slotTime === s.time}
                  disabled={s.left === 0}
                  onChange={() => {
                    setSlotTime(s.time);
                    setErrors(({ time: _, ...rest }) => rest);
                  }}
                  className="peer sr-only"
                />
                <span className={chip}>
                  {s.time}
                  {s.left === 0 && <span className="sr-only"> (fully booked)</span>}
                </span>
              </label>
            ))}
          </div>
          {errors.time ? (
            <p className={errorText}>{errors.time}</p>
          ) : (
            slotTime && (
              <p aria-live="polite" className="mt-2 text-14 text-sand">
                {event.slots.find((s) => s.time === slotTime)?.left} places left at {slotTime}.
              </p>
            )
          )}
        </fieldset>
      )}

      {choice.kind === "tickets" && (
        <div className="mt-5 flex items-center justify-between gap-4">
          <span className={fieldLabel}>Number of tickets</span>
          <div role="group" aria-label="Number of tickets" className="flex items-center border border-gold/50">
            <button type="button" aria-label="One fewer ticket" disabled={count <= 1} onClick={() => setQuantity(count - 1)} className={stepButton}>
              −
            </button>
            <span className="min-w-8 text-center text-14 font-medium text-white tabular-nums">{count}</span>
            <button type="button" aria-label="One more ticket" disabled={count >= max} onClick={() => setQuantity(count + 1)} className={stepButton}>
              +
            </button>
          </div>
        </div>
      )}

      <div className="mt-6 grid gap-4 border-t border-gold/20 pt-6">
        <div>
          <label htmlFor={`${id}-name`} className={fieldLabel}>Full name</label>
          <input id={`${id}-name`} name="name" autoComplete="name" maxLength={150} aria-invalid={Boolean(errors.name)} className={input} />
          {errors.name && <p className={errorText}>{errors.name}</p>}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <div>
            <label htmlFor={`${id}-phone`} className={fieldLabel}>Phone</label>
            <input id={`${id}-phone`} name="phone" type="tel" autoComplete="tel" maxLength={30} aria-invalid={Boolean(errors.phone)} className={input} />
            {errors.phone && <p className={errorText}>{errors.phone}</p>}
          </div>
          <div>
            <label htmlFor={`${id}-email`} className={fieldLabel}>Email (optional)</label>
            <input id={`${id}-email`} name="email" type="email" autoComplete="email" className={input} />
          </div>
        </div>
        <div>
          <label htmlFor={`${id}-requests`} className={fieldLabel}>Requests (optional)</label>
          <textarea id={`${id}-requests`} name="requests" maxLength={1000} className={`${textarea} min-h-20`} />
        </div>
      </div>

      {problem && (
        <p role="alert" className="mt-5 border border-red-300/40 px-4 py-3 text-14 text-red-200">
          {problem}
        </p>
      )}

      <div className="mt-6 flex items-center justify-between gap-4 border-t border-gold/20 pt-6">
        <div>
          <span className="block text-12 tracking-widest text-sand uppercase">Total</span>
          <span className="block font-heading text-28 leading-tight text-white">{total == null ? "Free" : money(total)}</span>
          {total != null && <span className="block text-12 text-sand">Pay at the venue</span>}
        </div>
        <button
          type="submit"
          disabled={sending}
          className="group flex h-11 cursor-pointer items-center gap-3 bg-gold px-6 text-12 font-medium tracking-widest whitespace-nowrap text-forest-night uppercase outline-gold transition-colors duration-150 ease-brand hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-wait disabled:opacity-70"
        >
          {sending ? "Booking…" : "Confirm booking"}
          <Arrow />
        </button>
      </div>
    </form>
  );
}
