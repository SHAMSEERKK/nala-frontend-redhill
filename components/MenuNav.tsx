"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";

type Item = { id: string; label: string };

// Course navigation for the menu page. Phones and tablets: a bar that sticks under the header
// and scrolls sideways. Desktop: a sticky sidebar, with `children` below the list. The course
// in view is marked as you scroll. While it is stuck and the menu is under the header, a solid
// band fills in behind the transparent header so the dishes (and the course links, as the
// sidebar scrolls away at the end) don't show through it.
export default function MenuNav({ items, children }: { items: Item[]; children?: ReactNode }) {
  const [active, setActive] = useState(items[0]?.id);
  const [stuck, setStuck] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    const sections = items.flatMap((item) => document.getElementById(item.id) ?? []);
    const header = document.querySelector("header");
    let frame = 0;

    const update = () => {
      frame = 0;
      const menuBottom = nav.parentElement?.getBoundingClientRect().bottom ?? 0;
      const headerBottom = header?.getBoundingClientRect().bottom ?? 0;
      setStuck(
        nav.getBoundingClientRect().top <= parseFloat(getComputedStyle(nav).top) + 1 && menuBottom > headerBottom,
      );
      // the course in view is the last one whose top has reached the spot a jump to it lands on
      // (its scroll margin), or nearly
      let current = sections[0]?.id;
      for (const section of sections) {
        const landing = parseFloat(getComputedStyle(section).scrollMarginTop) + 48;
        if (section.getBoundingClientRect().top <= landing) current = section.id;
      }
      setActive(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [items]);

  // keep the marked course in view in the sideways-scrolling bar
  useEffect(() => {
    const list = listRef.current;
    const link = list?.querySelector<HTMLElement>(`[href="#${active}"]`);
    if (!list || !link || list.scrollWidth <= list.clientWidth) return;
    list.scrollTo({ left: link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2, behavior: "smooth" });
  }, [active]);

  const jump = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    event.preventDefault();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // what the jump scrolls past shows without animating; only the destination reveals (RevealController)
    const root = document.documentElement;
    root.dataset.revealJump = id;
    const landed = () => {
      if (root.dataset.revealJump === id) delete root.dataset.revealJump;
    };
    window.addEventListener("scrollend", landed, { once: true });
    setTimeout(landed, 2000);
    target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
  };

  return (
    <nav
      ref={navRef}
      aria-label="Courses"
      data-stuck={stuck ? "" : undefined}
      className="sticky top-header-compact z-40 -mx-4 bg-background shadow-[inset_0_-1px_0_var(--color-border)] before:pointer-events-none before:fixed before:inset-x-0 before:top-0 before:z-10 before:h-header-compact before:bg-background before:opacity-0 data-stuck:before:opacity-100 sm:-mx-10 lg:top-[calc(var(--spacing-header-compact)+2.5rem)] lg:col-span-3 lg:mx-0 lg:self-start lg:bg-transparent lg:shadow-none lg:before:border-b lg:before:border-border"
    >
      <ul
        ref={listRef}
        className="relative flex gap-7 overflow-x-auto scrollbar-none px-4 sm:px-10 mask-[linear-gradient(to_right,transparent,black_1rem,black_calc(100%-1rem),transparent)] lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0 lg:mask-none"
      >
        {items.map((item) => (
          <li key={item.id} className="shrink-0">
            <a
              href={`#${item.id}`}
              aria-current={active === item.id ? "true" : undefined}
              onClick={(event) => jump(event, item.id)}
              className="group flex items-center gap-3 border-b border-transparent py-4 text-11 font-medium tracking-widest whitespace-nowrap text-sand uppercase outline-gold transition-colors duration-150 ease-brand hover:text-white focus-visible:outline-2 aria-[current]:border-gold aria-[current]:text-gold lg:border-0 lg:py-2"
            >
              {/* desktop: a gold diamond marks the course in view */}
              <span
                aria-hidden
                className="hidden size-1.5 rotate-45 bg-gold opacity-0 transition-opacity duration-150 ease-brand group-aria-[current]:opacity-100 lg:block"
              />
              {item.label}
            </a>
          </li>
        ))}
      </ul>
      {children && (
        <div data-reveal="rise" className="mt-10 hidden lg:block">
          {children}
        </div>
      )}
    </nav>
  );
}
