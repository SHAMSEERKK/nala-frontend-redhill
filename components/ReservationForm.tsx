"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState, type FormEvent, type ReactNode } from "react";
import { bookingHandoff, confirmationPath, guestsLabel, toDay } from "./booking";
import { box, chip, errorText, fieldLabel, input, label } from "./form-styles";
import RoyalFrame from "./RoyalFrame";

// placeholder — replace with NALA's real party sizes and service times
const guestOptions = ["1", "2", "3", "4", "5", "6", "7+"];
const timeOptions = ["18:00", "18:30", "19:00", "19:30", "20:00", "20:30", "21:00", "21:30"];

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric" });
const dayFormat = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
const summaryFormat = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long" });

type Field = "date" | "time" | "name" | "phone";

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sameDay = (a: Date, b: Date) => startOfDay(a).getTime() === startOfDay(b).getTime();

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

// Numbered so the four steps read in order at a glance.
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

// A valid request is stored for the confirmation page, which then opens; `onBooked` runs first
// (the booking dialog closes itself there).
export default function ReservationForm({ intro, onBooked }: { intro: ReactNode; onBooked?: () => void }) {
  const router = useRouter();
  // Read in an effect, never while prerendering: Cache Components forbids the current time in render.
  const [now, setNow] = useState<Date | null>(null);
  const [month, setMonth] = useState<Date | null>(null);
  const [guests, setGuests] = useState("2");
  const [date, setDate] = useState<Date | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  // Unique per instance: the form appears twice on the homepage (the section and the booking dialog).
  const id = useId();

  useEffect(() => {
    const current = new Date();
    setNow(current);
    setMonth(new Date(current.getFullYear(), current.getMonth(), 1));
  }, []);

  const today = now && startOfDay(now);
  const canGoBack = !!(month && today && month > new Date(today.getFullYear(), today.getMonth(), 1));

  const slotPassed = (slot: string, day: Date | null = date) => {
    if (!day || !now || !sameDay(day, now)) return false;
    const [h, m] = slot.split(":").map(Number);
    return h * 60 + m <= now.getHours() * 60 + now.getMinutes();
  };

  function selectDate(day: Date) {
    setDate(day);
    if (time && slotPassed(time, day)) setTime(null);
    setErrors(({ date: _, ...rest }) => rest);
  }

  function shiftMonth(by: number) {
    setMonth((m) => m && new Date(m.getFullYear(), m.getMonth() + by, 1));
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const phone = String(form.get("phone") ?? "").trim();
    const notes = String(form.get("notes") ?? "").trim();

    const next: Partial<Record<Field, string>> = {};
    if (!date) next.date = "Choose a date.";
    if (!time) next.time = "Choose a time.";
    if (name.length < 2) next.name = "Please enter your name.";
    if (phone.replace(/\D/g, "").length < 7) next.phone = "Please enter a number we can call.";
    setErrors(next);

    if (next.name) document.getElementById(`${id}-name`)?.focus();
    else if (next.phone) document.getElementById(`${id}-phone`)?.focus();
    if (!date || !time || Object.keys(next).length) return;

    // TODO: send the booking to the restaurant (email or booking system). Nothing is sent yet.
    bookingHandoff.store({ name, phone, guests, date: toDay(date), time, notes });

    // Start afresh for the next booking: this form stays mounted after the navigation (the
    // dialog lives in the layout, and pages keep their state for the back button).
    e.currentTarget.reset();
    setGuests("2");
    setDate(null);
    setTime(null);
    onBooked?.();
    router.push(confirmationPath);
  }

  return (
    <form onSubmit={handleSubmit} noValidate className={box}>
      <RoyalFrame />
      <div className="lg:flex lg:items-end lg:justify-between lg:gap-10">{intro}</div>

      <div className="mt-6 grid gap-8 border-t border-gold/20 pt-6 sm:grid-cols-2 lg:grid-cols-3">
        <fieldset aria-describedby={errors.date ? `${id}-date-error` : undefined}>
          <Step n={1}>Date</Step>
          <div className="mt-3 flex items-center justify-between gap-4">
            <p aria-live="polite" className="font-heading text-20 font-bold text-white">
              {month ? monthFormat.format(month) : " "}
            </p>
            <div className="-mr-1.5 flex">
              <button type="button" aria-label="Previous month" disabled={!canGoBack} onClick={() => shiftMonth(-1)} className={iconButton}>
                <Chevron direction="left" />
              </button>
              <button type="button" aria-label="Next month" disabled={!month} onClick={() => shiftMonth(1)} className={iconButton}>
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
                  const past = !!today && day < today;
                  const selected = !!date && sameDay(day, date);
                  const isToday = !!today && sameDay(day, today);
                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={past}
                      aria-pressed={selected}
                      aria-current={isToday ? "date" : undefined}
                      aria-label={dayFormat.format(day)}
                      onClick={() => selectDate(day)}
                      className={`relative flex h-8 cursor-pointer items-center justify-center text-14 outline-gold transition-colors duration-150 ease-brand focus-visible:outline-2 disabled:cursor-not-allowed ${
                        selected ? "bg-gold text-forest-night" : past ? "text-white/25" : "text-white hover:bg-white/10"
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
            <Step n={2}>Guests</Step>
            <div className="mt-3 grid grid-cols-7 gap-1.5">
              {guestOptions.map((g) => (
                <label key={g}>
                  <input
                    type="radio"
                    name="guests"
                    value={g}
                    checked={guests === g}
                    onChange={() => setGuests(g)}
                    className="peer sr-only"
                  />
                  <span className={chip}>{g}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset aria-describedby={errors.time ? `${id}-time-error` : undefined}>
            <Step n={3}>Time</Step>
            <div className="mt-3 grid grid-cols-4 gap-1.5">
              {timeOptions.map((t) => (
                <label key={t}>
                  <input
                    type="radio"
                    name="time"
                    value={t}
                    checked={time === t}
                    disabled={slotPassed(t)}
                    onChange={() => {
                      setTime(t);
                      setErrors(({ time: _, ...rest }) => rest);
                    }}
                    className="peer sr-only"
                  />
                  <span className={chip}>{t}</span>
                </label>
              ))}
            </div>
            {errors.time && (
              <p id={`${id}-time-error`} className={errorText}>
                {errors.time}
              </p>
            )}
          </fieldset>
        </div>

        <fieldset className="sm:col-span-2 lg:col-span-1">
          <Step n={4}>Your details</Step>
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
                className={input}
              />
              {errors.phone && (
                <p id={`${id}-phone-error`} className={errorText}>
                  {errors.phone}
                </p>
              )}
            </div>
            <div className="sm:col-span-2 lg:col-span-1">
              <label htmlFor={`${id}-notes`} className={fieldLabel}>
                Occasion or allergies <span className="text-white/45">(optional)</span>
              </label>
              <input id={`${id}-notes`} name="notes" className={input} />
            </div>
          </div>
        </fieldset>
      </div>

      <div className="mt-6 flex flex-col gap-4 border-t border-gold/20 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-heading text-20 font-bold text-white">
            {date ? `${summaryFormat.format(date)}${time ? `, ${time}` : ""}` : "Choose a date and time"}
          </p>
          <p className="mt-1 text-14 text-sand">{guestsLabel(guests)}</p>
        </div>
        <button
          type="submit"
          className="group flex h-11 w-fit cursor-pointer items-center gap-3 bg-gold px-7 text-12 font-medium tracking-widest whitespace-nowrap text-forest-night uppercase outline-gold transition-colors duration-150 ease-brand hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          Reserve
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
      {/* the privacy notice where the details are collected; new tab, so a booking in progress isn't lost */}
      <p className="mt-4 text-12 leading-[1.5] text-pretty text-sand/70">
        We use your details to manage your booking. See our{" "}
        <Link href="/privacy" target="_blank" className="text-sand underline decoration-gold/50 underline-offset-4 transition-colors duration-150 ease-brand hover:text-white hover:decoration-gold">
          Privacy Policy<span className="sr-only"> (opens in a new tab)</span>
        </Link>{" "}
        and{" "}
        <Link href="/booking-policy" target="_blank" className="text-sand underline decoration-gold/50 underline-offset-4 transition-colors duration-150 ease-brand hover:text-white hover:decoration-gold">
          Booking Policy<span className="sr-only"> (opens in a new tab)</span>
        </Link>
        .
      </p>
    </form>
  );
}
