"use client";

import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import BookingButton from "./BookingButton";
import { messageHandoff, sentPath } from "./enquiry-message";
import { box, chip, errorText, fieldLabel, input, label, textarea } from "./form-styles";
import { details } from "./restaurant-details";
import RoyalFrame from "./RoyalFrame";

// placeholder — confirm the enquiry topics with NALA
const topics = ["General", "Large group", "Celebration", "Feedback"];

type Field = "name" | "email" | "message";

const heading = "mt-4 text-28 leading-[1.25] tracking-[-0.02em] text-balance text-white sm:text-40";

// The booking form's frame and fields, for everything that isn't a booking. A valid message is
// handed to the thank-you page (/contact/sent), which then opens.
export default function EnquiryForm() {
  const router = useRouter();
  const [topic, setTopic] = useState(topics[0]);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const id = useId();

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const phone = String(form.get("phone") ?? "").trim();
    const message = String(form.get("message") ?? "").trim();

    const next: Partial<Record<Field, string>> = {};
    if (name.length < 2) next.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Please enter an email address we can reply to.";
    if (message.length < 10) next.message = "Please tell us a little more.";
    setErrors(next);

    const first = (["name", "email", "message"] as const).find((field) => next[field]);
    if (first) {
      document.getElementById(`${id}-${first}`)?.focus();
      return;
    }

    // TODO: send the enquiry to the restaurant (email or CRM). Nothing is sent yet.
    messageHandoff.store({ name, email, phone, topic, message });

    // Start afresh: the contact page keeps its state for the back button.
    e.currentTarget.reset();
    setTopic(topics[0]);
    router.push(sentPath);
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-labelledby={`${id}-title`} className={box}>
      <RoyalFrame />
      <div className="lg:flex lg:items-end lg:justify-between lg:gap-10">
        <div>
          <p data-reveal="rise" className={label}>Enquiries</p>
          <h2 id={`${id}-title`} data-reveal="lines" className={heading}>
            Send us a message
          </h2>
        </div>
        <p data-reveal="rise" className="mt-4 max-w-88 text-16 leading-[1.5] text-pretty text-sand lg:mt-0">
          Looking for a table? The quickest way is{" "}
          <BookingButton className="text-white underline decoration-gold/50 underline-offset-4 transition-colors duration-150 ease-brand hover:text-gold">
            Reserve a Table
          </BookingButton>
          . For anything else, write to us here.
        </p>
      </div>

      <div className="mt-6 grid gap-8 border-t border-gold/20 pt-6 lg:grid-cols-2 lg:gap-10">
        <div className="grid content-start gap-4">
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
              className={input}
            />
            {errors.email && (
              <p id={`${id}-email-error`} className={errorText}>
                {errors.email}
              </p>
            )}
          </div>
          <div>
            <label htmlFor={`${id}-phone`} className={fieldLabel}>
              Phone number <span className="text-white/45">(optional)</span>
            </label>
            <input
              id={`${id}-phone`}
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              className={input}
            />
          </div>
        </div>

        <div className="grid content-start gap-4">
          <fieldset>
            <legend className={fieldLabel}>What&rsquo;s it about?</legend>
            {/* chips, as for the number of guests when booking */}
            <div className="mt-1.5 flex flex-wrap gap-2">
              {topics.map((option) => (
                <label key={option}>
                  <input
                    type="radio"
                    name="topic"
                    value={option}
                    checked={topic === option}
                    onChange={() => setTopic(option)}
                    className="peer sr-only"
                  />
                  <span className={`${chip} px-4`}>{option}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor={`${id}-message`} className={fieldLabel}>
              Message
            </label>
            <textarea
              id={`${id}-message`}
              name="message"
              rows={5}
              required
              aria-invalid={!!errors.message}
              aria-describedby={errors.message ? `${id}-message-error` : undefined}
              className={textarea}
            />
            {errors.message && (
              <p id={`${id}-message-error`} className={errorText}>
                {errors.message}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-4 border-t border-gold/20 pt-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-14 text-sand">
          Prefer to talk? Call us on{" "}
          <a
            href={`tel:${details.phone.replaceAll(" ", "")}`}
            className="text-white transition-colors duration-150 ease-brand hover:text-gold"
          >
            {details.phone}
          </a>
          .
        </p>
        <button
          type="submit"
          className="group flex h-11 w-fit cursor-pointer items-center gap-3 bg-gold px-7 text-12 font-medium tracking-widest whitespace-nowrap text-forest-night uppercase outline-gold transition-colors duration-150 ease-brand hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-4"
        >
          Send Message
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
    </form>
  );
}
