"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  bookingHandoff,
  confirmationPath,
  durationLabel,
  guestsLabel,
  timeIn,
  toDay,
  type Booking,
} from "./booking";
import { box, chip, errorText, fieldLabel, input, label } from "./form-styles";
import { details } from "./restaurant-details";
import RoyalFrame from "./RoyalFrame";
import {
  BookingApiError,
  confirmHold,
  createHold,
  fetchAvailability,
  fetchBranch,
  branchId,
  releaseHold,
  takenCodes,
  type Availability,
  type Branch,
  type Slot,
} from "./rms-api";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });
const dayFormat = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const summaryFormat = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" });
const shortDayFormat = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });

// the booking system accepts these, so the guest hears about a typo before submitting
const phonePattern = /^[0-9+()\-\s]{7,20}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** how often the times and tables shown are refreshed while the form is on screen */
const refreshEvery = 60_000;

type Field = "date" | "time" | "name" | "phone" | "email";
type Load<T> = { status: "idle" | "loading" } | { status: "ready"; data: T } | { status: "error"; message: string };

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sameDay = (a: Date, b: Date) => startOfDay(a).getTime() === startOfDay(b).getTime();
const fromDay = (day: string) => {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const isAbort = (error: unknown) => error instanceof DOMException && error.name === "AbortError";
const messageOf = (error: unknown) =>
  error instanceof BookingApiError ? error.message : "Something went wrong. Please try again, or call us to book.";
/** "19:00" from the server's "19:00-20:00" label, which is already in the restaurant's time zone */
const slotStart = (slot: Slot) => slot.label.split("-")[0];

// Only the weeks the month needs (Monday first), so short months leave no empty row.
function monthCells(month: Date) {
  const offset = (new Date(month.getFullYear(), month.getMonth(), 1).getDay() + 6) % 7;
  const length = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  return Array.from({ length: Math.ceil((offset + length) / 7) * 7 }, (_, i) => {
    const day = i - offset + 1;
    return day >= 1 && day <= length ? new Date(month.getFullYear(), month.getMonth(), day) : null;
  });
}

const iconButton =
  "flex size-8 cursor-pointer items-center justify-center text-white transition-colors duration-150 ease-brand outline-gold hover:bg-white/10 focus-visible:outline-2 disabled:cursor-not-allowed disabled:text-white/25 disabled:hover:bg-transparent";
// a table to choose: sharp and gold like the chips, with room for its seats and area
const textLink =
  "text-sand underline decoration-gold/50 underline-offset-4 transition-colors duration-150 ease-brand hover:text-white hover:decoration-gold";
const note = "mt-3 text-14 text-pretty text-sand";

// Numbered so the steps read in order at a glance.
function Step({ n, children }: { n: number; children: ReactNode }) {
  return (
    <legend className={label}>
      <span aria-hidden className="mr-2 text-white/40 tabular-nums">
        {String(n).padStart(2, "0")}
      </span>
      {children}
    </legend>
  );
}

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

function CallLink({ phone }: { phone: string }) {
  return (
    <a href={`tel:${phone.replaceAll(" ", "")}`} className="whitespace-nowrap text-white hover:text-gold">
      {phone}
    </a>
  );
}

// The booking form, connected to the restaurant's booking system: the restaurant (when there is
// more than one), the date, party size, how long to stay, the times free for that party, and,
// optionally, the exact table. Everything offered comes from the server and is refreshed while
// the form is open; the server checks it all again, under lock, when the table is held, so two
// guests can never get the same table. A booked table is handed to the confirmation page, which
// then opens; `onBooked` runs first (the booking dialog closes itself there).
export default function ReservationForm({ intro, onBooked }: { intro: ReactNode; onBooked?: () => void }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  // Unique per instance: the form appears twice on the homepage (the section and the booking dialog).
  const id = useId();

  // Read in an effect, never while prerendering: Cache Components forbids the current time in render.
  const [now, setNow] = useState<Date | null>(null);
  const [month, setMonth] = useState<Date | null>(null);
  const [branchLoad, setBranchLoad] = useState<Load<Branch>>({ status: "loading" });
  const [date, setDate] = useState<Date | null>(null);
  const [guests, setGuests] = useState(2);
  const [duration, setDuration] = useState<number | null>(null);
  const [availability, setAvailability] = useState<Load<Availability>>({ status: "idle" });
  const [slot, setSlot] = useState<Slot | null>(null);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  // bumped to fetch the times and tables again (on a timer, on return to the tab, after a clash)
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const current = new Date();
    setNow(current);
    setMonth(new Date(current.getFullYear(), current.getMonth(), 1));
  }, []);

  // This website's own branch (each branch has its own site, built with its branch id): its
  // name, phone, time zone and online limits. Everything below is fetched for this branch only.
  useEffect(() => {
    if (!branchId) {
      setBranchLoad({ status: "error", message: "Online booking isn’t set up for this website yet." });
      return;
    }
    const controller = new AbortController();
    fetchBranch(branchId, controller.signal)
      .then((data) => setBranchLoad({ status: "ready", data }))
      .catch((error: unknown) => {
        if (isAbort(error)) return;
        const missing = error instanceof BookingApiError && error.status === 404;
        setBranchLoad({
          status: "error",
          message: missing ? "Online booking isn’t available for this restaurant." : messageOf(error),
        });
      });
    return () => controller.abort();
  }, []);

  const branch = branchLoad.status === "ready" ? branchLoad.data : null;
  const branchKey = branch?.id ?? null;
  const maxGuests = branch?.max_online_guests ?? 6;
  const minGuests = branch?.min_guests ?? 1;
  const largeParty = guests > maxGuests;
  const phone = branch?.phone || details.phone;
  const dayKey = date ? toDay(date) : null;

  // the times free on the chosen day for this party (and stay)
  useEffect(() => {
    if (!branchKey || !dayKey || largeParty) {
      setAvailability({ status: "idle" });
      return;
    }
    const controller = new AbortController();
    setAvailability((current) => (current.status === "ready" ? current : { status: "loading" }));
    fetchAvailability(branchKey, { date: dayKey, guests, duration_minutes: duration ?? undefined }, controller.signal)
      .then((data) => {
        setAvailability({ status: "ready", data });
        // keep the chosen time only while it's still free
        setSlot((current) => {
          if (!current) return current;
          return data.slots.find((s) => s.start_at === current.start_at && s.available) ?? null;
        });
      })
      .catch((error: unknown) => {
        if (!isAbort(error)) setAvailability({ status: "error", message: messageOf(error) });
      });
    return () => controller.abort();
  }, [branchKey, dayKey, guests, duration, largeParty, refresh]);


  // Keep what's shown current while the guest decides: every minute while the form is on screen
  // (the closed dialog's copy is display: none, so it waits), and on coming back to the tab.
  useEffect(() => {
    const visible = () => document.visibilityState === "visible" && !!formRef.current?.offsetParent;
    const tick = () => {
      if (visible()) setRefresh((n) => n + 1);
    };
    const timer = window.setInterval(tick, refreshEvery);
    document.addEventListener("visibilitychange", tick);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);

  const today = now && startOfDay(now);
  const lastDay =
    today && new Date(today.getFullYear(), today.getMonth(), today.getDate() + (branch?.max_advance_days ?? 30));
  const canGoBack = !!(month && today && month > new Date(today.getFullYear(), today.getMonth(), 1));
  const canGoForward = !!(month && lastDay && new Date(month.getFullYear(), month.getMonth() + 1, 1) <= lastDay);

  const clearError = (...fields: Field[]) =>
    setErrors((current) => Object.fromEntries(Object.entries(current).filter(([k]) => !fields.includes(k as Field))));

  function selectDate(day: Date) {
    setDate(day);
    setSlot(null);
    setFormError("");
    clearError("date", "time");
  }

  // A different party size (or stay) changes which times and tables are free, so the guest
  // picks the time again from the refreshed list.
  function selectGuests(n: number) {
    setGuests(n);
    setSlot(null);
    setFormError("");
  }

  function selectSlot(next: Slot) {
    setSlot(next);
    setFormError("");
    clearError("time");
  }

  function jumpTo(day: string) {
    const next = fromDay(day);
    setMonth(new Date(next.getFullYear(), next.getMonth(), 1));
    selectDate(next);
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (submitting) return;
    const formEl = e.currentTarget;
    const form = new FormData(formEl);
    const name = String(form.get("name") ?? "").trim();
    const phoneNumber = String(form.get("phone") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const notes = String(form.get("notes") ?? "").trim();

    const next: Partial<Record<Field, string>> = {};
    if (!date) next.date = "Choose a date.";
    if (!slot) next.time = "Choose a time.";
    if (name.length < 2) next.name = "Please enter your name.";
    if (!phonePattern.test(phoneNumber) || phoneNumber.replace(/\D/g, "").length < 7) {
      next.phone = "Please enter a number we can call.";
    }
    if (!emailPattern.test(email)) next.email = "Please enter your email address.";
    setErrors(next);
    setFormError("");

    const firstField = (["name", "phone", "email"] as const).find((field) => next[field]);
    if (firstField) document.getElementById(`${id}-${firstField}`)?.focus();
    if (Object.keys(next).length || !branch || !slot) return;

    setSubmitting(true);
    let hold: { hold_id: string; hold_token: string } | null = null;
    try {
      // 1. hold the table for a few minutes (the server re-checks everything under lock)
      hold = await createHold(
        branch.id,
        {
          start_at: slot.start_at,
          guest_count: guests,
          duration_minutes: slot.duration_minutes,
        },
        crypto.randomUUID(),
      );
      // 2. confirm it with the guest's details
      const booked = await confirmHold(hold.hold_id, {
        hold_token: hold.hold_token,
        customer_name: name,
        customer_phone: phoneNumber,
        customer_email: email,
        special_requests: notes,
      });

      const booking: Booking = {
        reference: booked.reference,
        status: booked.status,
        restaurant: booked.branch.name,
        phone: booked.branch.phone,
        timezone: booked.branch.timezone,
        start: booked.start_at,
        end: booked.end_at,
        guests: booked.guest_count,
        name,
        phone_number: phoneNumber,
        email,
        notes,
      };
      bookingHandoff.store(booking);

      // Start afresh for the next booking: this form stays mounted after the navigation (the
      // dialog lives in the layout, and pages keep their state for the back button).
      formEl.reset();
      setDate(null);
      setSlot(null);
      setDuration(null);
      onBooked?.();
      router.push(confirmationPath);
    } catch (error) {
      // a hold that couldn't be confirmed goes straight back for other guests
      if (hold) void releaseHold(hold.hold_id, hold.hold_token);
      if (error instanceof BookingApiError && takenCodes.has(error.code)) {
        setFormError("Sorry, that time has just been booked by someone else. We’ve refreshed the times: please choose another.");
        setSlot(null);
        setRefresh((n) => n + 1);
      } else if (error instanceof BookingApiError && error.code === "hold_expired") {
        setFormError("Your table was held for a few minutes and the time ran out. Please reserve again.");
        setRefresh((n) => n + 1);
      } else {
        setFormError(messageOf(error));
      }
    } finally {
      setSubmitting(false);
    }
  }

  // --- what each step shows ----------------------------------------------------------------------

  const data = availability.status === "ready" ? availability.data : null;
  const freeSlots = data?.slots.filter((s) => s.available) ?? [];
  const durations = data?.flexible_duration_enabled && data.allowed_durations.length > 1 ? data.allowed_durations : [];
  const stay = duration ?? data?.default_duration_minutes ?? null;
  const step = (() => {
    let n = 0;
    return () => ++n;
  })();

  if (branchLoad.status === "error" || (branch && !branch.online_booking_enabled)) {
    return (
      <div className={box}>
        <RoyalFrame />
        <div className="lg:flex lg:items-end lg:justify-between lg:gap-10">{intro}</div>
        <p role="alert" className="mt-6 border-t border-gold/20 pt-6 text-16 text-pretty text-sand">
          {branchLoad.status === "error"
            ? branchLoad.message
            : "Online booking is closed for the moment."}{" "}
          Please call us on <CallLink phone={branch?.phone || details.phone} /> to book.
        </p>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate aria-busy={submitting} className={box}>
      <RoyalFrame />
      <div className="lg:flex lg:items-end lg:justify-between lg:gap-10">{intro}</div>

      <div className="mt-6 grid gap-8 border-t border-gold/20 pt-6 sm:grid-cols-2 lg:grid-cols-3">
        <fieldset aria-describedby={errors.date ? `${id}-date-error` : undefined}>
          <Step n={step()}>Date</Step>
          <div className="mt-3 flex items-center justify-between gap-4">
            <p aria-live="polite" className="font-heading text-20 font-bold text-white">
              {month ? monthFormat.format(month) : " "}
            </p>
            <div className="-mr-1.5 flex">
              <button
                type="button"
                aria-label="Previous month"
                disabled={!canGoBack}
                onClick={() => setMonth((m) => m && new Date(m.getFullYear(), m.getMonth() - 1, 1))}
                className={iconButton}
              >
                <Chevron direction="left" />
              </button>
              <button
                type="button"
                aria-label="Next month"
                disabled={!canGoForward}
                onClick={() => setMonth((m) => m && new Date(m.getFullYear(), m.getMonth() + 1, 1))}
                className={iconButton}
              >
                <Chevron direction="right" />
              </button>
            </div>
          </div>

          <div className="mt-2 grid grid-cols-7 gap-0.5">
            {weekdays.map((d) => (
              <span key={d} aria-hidden className="pb-1 text-center text-12 text-white/50">
                {d}
              </span>
            ))}
            {month
              ? monthCells(month).map((day, i) => {
                  if (!day) return <span key={i} aria-hidden className="h-8" />;
                  const outside = (!!today && day < today) || (!!lastDay && day > lastDay);
                  const selected = !!date && sameDay(day, date);
                  const isToday = !!today && sameDay(day, today);
                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={outside}
                      aria-pressed={selected}
                      aria-current={isToday ? "date" : undefined}
                      aria-label={dayFormat.format(day)}
                      onClick={() => selectDate(day)}
                      className={`relative flex h-8 cursor-pointer items-center justify-center text-14 outline-gold transition-colors duration-150 ease-brand focus-visible:outline-2 disabled:cursor-not-allowed ${
                        selected ? "bg-gold text-forest-night" : outside ? "text-white/25" : "text-white hover:bg-white/10"
                      }`}
                    >
                      {day.getDate()}
                      {isToday && (
                        <span
                          aria-hidden
                          className={`absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rotate-45 ${selected ? "bg-forest-night" : "bg-gold"}`}
                        />
                      )}
                    </button>
                  );
                })
              : Array.from({ length: 35 }, (_, i) => <span key={i} aria-hidden className="h-8" />)}
          </div>
          {errors.date && (
            <p id={`${id}-date-error`} className={errorText}>
              {errors.date}
            </p>
          )}
        </fieldset>

        <div className="grid content-start gap-6">
          <fieldset>
            <Step n={step()}>Guests</Step>
            <div className="mt-3 grid grid-cols-7 gap-1.5">
              {Array.from({ length: maxGuests - minGuests + 1 }, (_, i) => i + minGuests).map((g) => (
                <label key={g}>
                  <input
                    type="radio"
                    name="guests"
                    value={g}
                    checked={guests === g}
                    onChange={() => selectGuests(g)}
                    className="peer sr-only"
                  />
                  <span className={chip}>{g}</span>
                </label>
              ))}
              <label>
                <input
                  type="radio"
                  name="guests"
                  value="more"
                  checked={largeParty}
                  onChange={() => selectGuests(maxGuests + 1)}
                  className="peer sr-only"
                />
                <span className={chip}>{maxGuests + 1}+</span>
              </label>
            </div>
            {largeParty && (
              <p role="status" className={note}>
                For {maxGuests + 1} or more guests, please call us on <CallLink phone={phone} /> and we&rsquo;ll
                arrange your seating together.
              </p>
            )}
          </fieldset>

          {!largeParty && (
            <fieldset aria-describedby={errors.time ? `${id}-time-error` : undefined}>
              <Step n={step()}>Time</Step>
              {durations.length > 0 && (
                <div className="mt-3">
                  <p className={fieldLabel}>How long will you stay?</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {durations.map((minutes) => (
                      <label key={minutes}>
                        <input
                          type="radio"
                          name="duration"
                          value={minutes}
                          checked={stay === minutes}
                          onChange={() => {
                            setDuration(minutes);
                            setSlot(null);
                          }}
                          className="peer sr-only"
                        />
                        <span className={`${chip} px-3`}>{durationLabel(minutes)}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div aria-live="polite">
                {!branch ? (
                  <p className={note}>Loading…</p>
                ) : !date ? (
                  <p className={note}>Choose a date to see the times free.</p>
                ) : availability.status === "loading" || availability.status === "idle" ? (
                  <p className={note}>Finding free times…</p>
                ) : availability.status === "error" ? (
                  <p className={note}>{availability.message}</p>
                ) : data?.closed ? (
                  <p className={note}>{data.closed_reason || "We’re closed on this day."} Please choose another date.</p>
                ) : freeSlots.length === 0 ? (
                  <div className={note}>
                    <p>
                      Every table for {guestsLabel(guests)} is booked on this day
                      {stay ? ` for ${durationLabel(stay)}` : ""}.
                    </p>
                    {(data?.alternatives?.other_dates.length ?? 0) > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {data?.alternatives?.other_dates.map((alt) => (
                          <button
                            key={alt.date}
                            type="button"
                            onClick={() => jumpTo(alt.date)}
                            className={`${chip} cursor-pointer px-3`}
                          >
                            {shortDayFormat.format(fromDay(alt.date))}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ) : null}
              </div>

              {data && !data.closed && freeSlots.length > 0 && (
                <div className="mt-3 grid grid-cols-4 gap-1.5">
                  {data.slots.map((s) => (
                    <label key={s.start_at} title={s.available ? undefined : s.reason_text || "Not available"}>
                      <input
                        type="radio"
                        name="time"
                        value={s.start_at}
                        checked={slot?.start_at === s.start_at}
                        disabled={!s.available}
                        onChange={() => selectSlot(s)}
                        className="peer sr-only"
                      />
                      <span className={chip}>
                        {slotStart(s)}
                        {!s.available && <span className="sr-only"> (not available)</span>}
                      </span>
                    </label>
                  ))}
                </div>
              )}
              {slot && (
                <p aria-live="polite" className={note}>
                  {slot.seats_available} seats free at {slotStart(slot)} for your stay. We&rsquo;ll seat you at a
                  table that suits your party.
                </p>
              )}
              {errors.time && (
                <p id={`${id}-time-error`} className={errorText}>
                  {errors.time}
                </p>
              )}
            </fieldset>
          )}
        </div>

        <fieldset className="sm:col-span-2 lg:col-span-1">
          <Step n={step()}>Your details</Step>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <div>
              <label htmlFor={`${id}-name`} className={fieldLabel}>
                Name
              </label>
              <input
                id={`${id}-name`}
                name="name"
                autoComplete="name"
                required
                aria-invalid={!!errors.name}
                aria-describedby={errors.name ? `${id}-name-error` : undefined}
                onInput={() => clearError("name")}
                className={input}
              />
              {errors.name && (
                <p id={`${id}-name-error`} className={errorText}>
                  {errors.name}
                </p>
              )}
            </div>
            <div>
              <label htmlFor={`${id}-phone`} className={fieldLabel}>
                Phone number
              </label>
              <input
                id={`${id}-phone`}
                name="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                aria-invalid={!!errors.phone}
                aria-describedby={errors.phone ? `${id}-phone-error` : undefined}
                onInput={() => clearError("phone")}
                className={input}
              />
              {errors.phone && (
                <p id={`${id}-phone-error`} className={errorText}>
                  {errors.phone}
                </p>
              )}
            </div>
            <div>
              <label htmlFor={`${id}-email`} className={fieldLabel}>
                Email
              </label>
              <input
                id={`${id}-email`}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? `${id}-email-error` : undefined}
                onInput={() => clearError("email")}
                className={input}
              />
              {errors.email && (
                <p id={`${id}-email-error`} className={errorText}>
                  {errors.email}
                </p>
              )}
            </div>
            <div className="sm:col-span-2 lg:col-span-1">
              <label htmlFor={`${id}-notes`} className={fieldLabel}>
                Occasion or allergies <span className="text-white/45">(optional)</span>
              </label>
              <input id={`${id}-notes`} name="notes" maxLength={500} className={input} />
            </div>
          </div>
        </fieldset>
      </div>


      <div className="mt-6 flex flex-col gap-4 border-t border-gold/20 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-heading text-20 font-bold text-white">
            {date
              ? `${summaryFormat.format(date)}${slot && data ? `, ${slotStart(slot)}–${timeIn(slot.end_at, data.timezone)}` : ""}`
              : "Choose a date and time"}
          </p>
          <p className="mt-1 text-14 text-sand">
            {[guestsLabel(guests), slot && durationLabel(slot.duration_minutes)]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
        <button
          type="submit"
          disabled={submitting || largeParty}
          className="group flex h-11 w-fit cursor-pointer items-center gap-3 bg-gold px-7 text-12 font-medium tracking-widest whitespace-nowrap text-forest-night uppercase outline-gold transition-colors duration-150 ease-brand hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-not-allowed disabled:bg-gold/50"
        >
          {submitting ? "Reserving…" : "Reserve"}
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
        </button>
      </div>
      <p role="alert" className={formError ? "mt-4 border-l-2 border-red-300 pl-3 text-14 text-pretty text-red-200" : "sr-only"}>
        {formError}
      </p>
      {/* the privacy notice where the details are collected; new tab, so a booking in progress isn't lost */}
      <p className="mt-4 text-12 leading-[1.5] text-pretty text-sand/70">
        We use your details to manage your booking. See our{" "}
        <Link href="/privacy" target="_blank" className={textLink}>
          Privacy Policy<span className="sr-only"> (opens in a new tab)</span>
        </Link>{" "}
        and{" "}
        <Link href="/booking-policy" target="_blank" className={textLink}>
          Booking Policy<span className="sr-only"> (opens in a new tab)</span>
        </Link>
        .
      </p>
    </form>
  );
}
