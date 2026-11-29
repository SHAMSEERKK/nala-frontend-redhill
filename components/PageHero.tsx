import type { ReactNode } from "react";
import Breadcrumb from "./Breadcrumb";
import CrownFrame from "./CrownFrame";

type PageHeroProps = {
  /** the page's name, as the breadcrumb's last step */
  page: string;
  /** the heading, on two lines */
  title: [string, string];
  intro: ReactNode;
  /** what sits in the crowned frame beside the copy */
  children: ReactNode;
};

// Opening of an inner page (About, Contact): a breadcrumb, then the title and intro in the site's usual
// type, beside a frame crowned like the Menu page's cover. Short, and slides under the transparent
// header like the home hero.
export default function PageHero({ page, title, intro, children }: PageHeroProps) {
  return (
    <section className="relative -mt-header overflow-hidden">
      {/* flat brand green with the lotus lattice toward the edges and faint grain, as on the home hero */}
      <div aria-hidden className="pointer-events-none absolute inset-0 mask-edges [--edge-from:75%] [--edge-to:260%]">
        <div className="absolute inset-0 bg-gold/12 pattern-lotus [--pattern-size:3.5rem] sm:[--pattern-size:4rem] lg:[--pattern-size:4.5rem]" />
      </div>
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-grain opacity-[0.07] mix-blend-soft-light" />

      {/* copy and frame side by side from tablet up, which keeps the banner short */}
      <div className="relative container-fill grid items-center gap-y-12 pt-[calc(var(--spacing-header)+1rem)] pb-16 sm:grid-cols-12 sm:gap-x-6 sm:pt-[calc(var(--spacing-header)+1.5rem)] lg:gap-x-10 lg:pt-[calc(var(--spacing-header)+1rem)]">
        <div className="sm:col-span-6">
          <Breadcrumb page={page} />
          {/* the section heading size, a step smaller on tablet, in the half-width column */}
          <h1
            data-reveal="lines"
            className="mt-4 text-28 leading-[1.25] tracking-[-0.02em] text-balance text-white sm:text-32 lg:text-40"
          >
            {title[0]}
            <br />
            {title[1]}
          </h1>
          <p data-reveal="lines" className="mt-4 max-w-[27rem] text-16 leading-[1.5] text-pretty text-sand">
            {intro}
          </p>
        </div>

        <CrownFrame className="sm:col-span-6 lg:col-span-5 lg:col-start-8">{children}</CrownFrame>
      </div>
    </section>
  );
}
