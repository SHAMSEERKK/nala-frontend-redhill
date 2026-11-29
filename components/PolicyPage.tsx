import Link from "next/link";
import type { ReactNode } from "react";
import { policies, type PolicyHref } from "./policies";

// links and lists inside policy text
const prose =
  "[&_a]:text-white [&_a]:underline [&_a]:decoration-gold/50 [&_a]:underline-offset-4 [&_a]:transition-colors [&_a:hover]:decoration-gold [&_li]:pl-1 [&_strong]:font-medium [&_strong]:text-white [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5";

type PolicyPageProps = {
  href: PolicyHref;
  title: string;
  /** e.g. "29 November 2026" */
  updated: string;
  intro: ReactNode;
  children: ReactNode;
};

// Shared layout for the policy pages: the inner-page opening over the lotus lattice, then the
// text in a readable column beside a list of all the policies (above it on mobile).
export default function PolicyPage({ href, title, updated, intro, children }: PolicyPageProps) {
  return (
    <main data-text-page>
      <section className="relative -mt-header overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 mask-[linear-gradient(to_bottom,black_35%,transparent)]"
        >
          <div className="absolute inset-0 bg-gold/10 pattern-lotus [--pattern-size:3.5rem] sm:[--pattern-size:4rem] lg:[--pattern-size:4.5rem]" />
        </div>
        <div className="relative container-fill pt-[calc(var(--spacing-header)+var(--spacing-section))] pb-12 sm:pb-16">
          <div className="max-w-160">
            <p data-reveal="rise" className="text-11 font-medium tracking-widest text-gold uppercase">Policies</p>
            <h1
              data-reveal="lines"
              className="mt-4 text-28 leading-[1.25] tracking-[-0.02em] text-balance text-white sm:text-40"
            >
              {title}
            </h1>
            <div data-reveal="rise" className={`mt-4 text-16 leading-[1.5] text-pretty text-sand ${prose}`}>
              {intro}
            </div>
            <p data-reveal="rise" className="mt-6 text-14 text-sand/70">Last updated {updated}</p>
          </div>
        </div>
      </section>

      <div className="container-fill grid gap-10 pb-section lg:grid-cols-12 lg:gap-x-10">
        <nav aria-label="Policies" data-reveal="rise" className="lg:col-span-3">
          <div className="border-t border-gold/20 pt-6 lg:sticky lg:top-[calc(var(--spacing-header-compact)+2rem)]">
            <p className="text-11 font-medium tracking-widest text-sand/70 uppercase">All policies</p>
            <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3 lg:flex-col">
              {policies.map((policy) => (
                <li key={policy.href}>
                  <Link
                    href={policy.href}
                    aria-current={policy.href === href ? "page" : undefined}
                    className="text-16 text-white transition-colors duration-150 ease-brand hover:text-gold aria-[current=page]:text-gold"
                  >
                    {policy.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <article
          className={`space-y-12 border-t border-gold/20 pt-6 text-16 leading-[1.6] text-pretty text-sand marker:text-gold lg:col-span-8 lg:col-start-5 lg:max-w-160 ${prose}`}
        >
          {children}
        </article>
      </div>
    </main>
  );
}

export function PolicySection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      data-reveal="rise"
      className="scroll-mt-[calc(var(--spacing-header-compact)+2rem)]"
    >
      <h2 id={`${id}-title`} className="text-20 tracking-normal text-white sm:text-24">
        {title}
      </h2>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

// Label / value rows, in the style of the closing call to action's details list.
export function PolicyDetails({ rows }: { rows: { label: string; value: ReactNode }[] }) {
  return (
    <dl className="border-y border-gold/20">
      {rows.map((row) => (
        <div
          key={row.label}
          className="grid gap-1 border-t border-gold/20 py-3 first:border-t-0 sm:grid-cols-[7rem_1fr] sm:gap-6"
        >
          <dt className="text-11 font-medium tracking-widest text-sand/70 uppercase sm:pt-1">{row.label}</dt>
          <dd className="text-white">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
