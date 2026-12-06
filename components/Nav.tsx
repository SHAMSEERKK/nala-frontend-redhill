"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState, type MouseEvent } from "react";
import BookingButton from "./BookingButton";
import CartButton from "./CartButton";
import { orderPath } from "./order-data";

// Tablets fit the header row by leaving out Home (the logo is the way home) and the end of a label.
const links = [
  { href: "/", label: "Home", tablet: false },
  { href: "/about", label: "About" },
  { href: "/menu", label: "Menu" },
  { href: orderPath, label: "Order Online" },
  { href: "/#bar", label: "The Bar", tablet: false },
  { href: "/#events", label: "Events", tablet: false },
  { href: "/contact", label: "Contact", rest: " Us" },
];

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

type LinksProps = { pathname: string | null; onNavigate: () => void };

// A link to a section of the home page ("/#bar"). The router won't scroll when the address already ends in
// that hash (a second click, or after scrolling back up), so on the home page the section is scrolled to
// directly; from any other page the link navigates as usual and the browser lands on the section.
function scrollToSection(event: MouseEvent<HTMLAnchorElement>, href: string) {
  const [path, id] = href.split("#");
  if (!id || window.location.pathname !== (path || "/")) return;
  const section = document.getElementById(id);
  if (!section) return;
  event.preventDefault();
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  section.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  window.history.replaceState(window.history.state, "", `#${id}`);
}

function Links({ pathname, onNavigate }: LinksProps) {
  return (
    <ul className="flex flex-col sm:flex-row sm:gap-5 lg:gap-8">
      {links.map((link) => (
        <li key={link.href} className={link.tablet === false ? "sm:max-lg:hidden" : undefined}>
          <Link
            href={link.href}
            className="block border-b border-border py-3 whitespace-nowrap font-heading text-24 font-bold tracking-wide text-white transition-colors duration-150 ease-brand hover:text-gold aria-[current=page]:text-gold sm:border-transparent sm:py-1.5 sm:font-sans sm:text-16 sm:font-medium sm:tracking-normal sm:hover:border-border"
            aria-current={isActive(pathname, link.href) ? "page" : undefined}
            onClick={(event) => {
              scrollToSection(event, link.href);
              onNavigate();
            }}
          >
            {link.label}
            {link.rest && <span className="sm:max-lg:hidden">{link.rest}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}

// usePathname suspends on routes with unknown dynamic params (cacheComponents),
// so it is read inside a Suspense boundary with a no-active-state fallback.
function ActiveLinks({ onNavigate }: Omit<LinksProps, "pathname">) {
  const pathname = usePathname();
  return <Links pathname={pathname} onNavigate={onNavigate} />;
}

export default function Nav() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <nav aria-label="Main" className="flex items-center">
      {/* phones: the cart sits in the bar beside the menu button, outside the menu, which it closes */}
      <div data-reveal="drop" onClick={close} className="sm:hidden">
        <CartButton className="flex" />
      </div>
      <button
        type="button"
        data-reveal="drop"
        className="group -mr-2 flex size-11 cursor-pointer flex-col items-center justify-center gap-1.5 text-white sm:hidden"
        aria-expanded={open}
        aria-controls="main-menu"
        aria-label={open ? "Close navigation" : "Open navigation"}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="h-[1.5px] w-6 bg-current transition-transform duration-250 ease-brand group-aria-expanded:translate-y-[calc((1.5px+0.375rem)/2)] group-aria-expanded:rotate-45" />
        <span className="h-[1.5px] w-6 bg-current transition-transform duration-250 ease-brand group-aria-expanded:-translate-y-[calc((1.5px+0.375rem)/2)] group-aria-expanded:-rotate-45" />
      </button>
      <div
        id="main-menu"
        data-open={open ? "" : undefined}
        className="absolute inset-x-0 top-full hidden border-b border-border bg-background px-4 pt-3 pb-12 shadow-lg data-open:block sm:static sm:flex sm:items-center sm:gap-5 lg:gap-10 sm:border-0 sm:bg-transparent sm:p-0 sm:shadow-none"
      >
        {/* the reveal sits outside the Suspense boundary, which hydrates after the controller first runs */}
        <div data-reveal="drop">
          <Suspense fallback={<Links pathname={null} onNavigate={close} />}>
            <ActiveLinks onNavigate={close} />
          </Suspense>
        </div>
        {/* sharp gold button, as on the menu preview and booking form; BookingButton takes no extra
            props, so its reveal sits on a wrapper. Just "Reserve" on tablets, with the cart beside it */}
        <div data-reveal="drop" className="shrink-0 sm:flex sm:items-center sm:gap-2 lg:gap-3">
          <BookingButton
            onClick={close}
            className="group mt-8 flex h-13 shrink-0 items-center justify-center gap-3 bg-gold px-7 text-14 font-medium tracking-widest whitespace-nowrap text-forest-night uppercase outline-gold transition-colors duration-150 ease-brand hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-4 sm:mt-0 sm:h-11 sm:px-5 sm:text-12 lg:px-7"
          >
            <span>
              Reserve<span className="sm:max-lg:hidden"> a Table</span>
            </span>
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              className="size-4 transition-transform duration-150 ease-brand group-hover:translate-x-0.5 sm:max-lg:hidden"
            >
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </BookingButton>
          <CartButton framed className="hidden sm:flex" />
        </div>
      </div>
    </nav>
  );
}
