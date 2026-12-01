import type { ReactNode } from "react";
import { details } from "./restaurant-details";
import { PhoneLink } from "./site-contact";

// the site's standard buttons: solid gold, then gold outline
export const goldButton =
  "group flex h-11 items-center gap-3 bg-gold px-7 text-12 font-medium tracking-widest whitespace-nowrap text-forest-night uppercase outline-gold transition-colors duration-150 ease-brand hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-4";
export const outlineButton =
  "flex h-11 items-center border border-gold/50 px-7 text-12 font-medium tracking-widest whitespace-nowrap text-white uppercase outline-gold transition-colors duration-150 ease-brand hover:border-gold hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-4";

export function Arrow() {
  return (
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
  );
}

export function CallUs() {
  // the restaurant's number as managed in the admin portal
  return <PhoneLink className="whitespace-nowrap text-white transition-colors duration-150 ease-brand hover:text-gold" />;
}

/** Holds the space while the page hydrates, before the browser's copy of the form is read. */
export function ConfirmationPending() {
  return <div aria-hidden className="min-h-96" />;
}

type ConfirmationProps = {
  eyebrow: string;
  title: string;
  intro: ReactNode;
  /** what the guest sent, as label and value */
  rows?: [string, string][];
  /** after the rows */
  children?: ReactNode;
  actions: ReactNode;
};

// Content of the thank-you pages, inside the page cover: what the guest sent, read back to them,
// and where to go next.
export default function Confirmation({ eyebrow, title, intro, rows, children, actions }: ConfirmationProps) {
  return (
    <>
      <p data-reveal="rise" className="text-11 font-medium tracking-widest text-gold uppercase">{eyebrow}</p>
      <h1 data-reveal="rise" className="mt-3 text-balance text-white">{title}</h1>
      <p data-reveal="rise" className="mx-auto mt-4 max-w-100 text-16 leading-[1.5] text-pretty text-sand">{intro}</p>
      {rows && (
        <dl data-reveal="stagger" className="mt-8 text-left">
          {rows.map(([term, value]) => (
            <div key={term} className="flex items-baseline justify-between gap-6 border-t border-gold/10 py-3 last:border-b">
              <dt className="shrink-0 text-11 font-medium tracking-widest text-sand/70 uppercase">{term}</dt>
              <dd className="min-w-0 text-right text-16 text-pretty break-words text-white">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {children}
      <div data-reveal="rise" className="mt-8 flex flex-wrap justify-center gap-3">{actions}</div>
    </>
  );
}
