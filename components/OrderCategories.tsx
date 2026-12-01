"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent } from "react";

export type OrderCategory = { id: string; label: string; image: string };

// The order page's categories as round photos with their names, the one navigation for the menu.
// A strip that sticks under the header and scrolls sideways where it doesn't fit (phones and
// tablets; desktop fits them all). The category in view is marked as you scroll: a stronger gold
// ring with a diamond on it. Once stuck, the photos shrink so the strip covers less of the dishes,
// and its bottom margin grows by what it loses, so the page under it doesn't jump. The header above
// it fills in once the page scrolls (the order page's <main> is data-text-page), so the dishes don't
// show through it.
export default function OrderCategories({ items }: { items: OrderCategory[] }) {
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
      // the category in view is the last one whose top has reached the spot a jump to it lands on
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

  // keep the marked category in view in the sideways-scrolling strip
  useEffect(() => {
    const list = listRef.current;
    const link = list?.querySelector<HTMLElement>(`[href="#${active}"]`);
    if (!list || !link || list.scrollWidth <= list.clientWidth) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({
      left: link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2,
      behavior: reduceMotion ? "auto" : "smooth",
    });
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
    // keyboard focus moves on to the category, as following a link to it would (its heading takes focus)
    target.querySelector<HTMLElement>("[tabindex='-1']")?.focus({ preventScroll: true });
  };

  return (
    <nav
      ref={navRef}
      aria-label="Categories"
      data-stuck={stuck ? "" : undefined}
      className="group/strip sticky top-header-compact z-40 bg-background transition-[margin-bottom] duration-300 ease-brand data-stuck:mb-8 motion-reduce:transition-none"
    >
      {/* gold rules above and below, drawn in with the circles; the top one fades once stuck under the header */}
      <span
        data-reveal="rule"
        data-reveal-own
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gold/20 transition-opacity duration-300 ease-brand group-data-stuck/strip:opacity-0"
      />
      <span
        data-reveal="rule"
        data-reveal-own
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gold/20"
      />
      <ul
        ref={listRef}
        data-reveal="stagger"
        data-reveal-own
        className="relative flex snap-x snap-proximity scroll-px-4 gap-1 overflow-x-auto scrollbar-none px-4 mask-[linear-gradient(to_right,transparent,black_1rem,black_calc(100%-1rem),transparent)] sm:scroll-px-10 sm:px-10 lg:gap-0 lg:px-20 lg:mask-none"
      >
        {items.map((item) => (
          <li key={item.id} className="shrink-0 snap-start">
            <a
              href={`#${item.id}`}
              aria-current={active === item.id ? "true" : undefined}
              onClick={(event) => jump(event, item.id)}
              title={item.label}
              className="group flex w-20 flex-col items-center gap-2 py-3 outline-gold transition-[padding] duration-300 ease-brand group-data-stuck/strip:py-2 focus-visible:outline-2 focus-visible:-outline-offset-2 motion-reduce:transition-none lg:w-[5.25rem]"
            >
              {/* the photo inside a fine gold ring; the course in view gets a stronger ring and a diamond */}
              <span className="relative rounded-full border border-gold/40 p-[3px] transition-[border-color,box-shadow] duration-150 ease-brand group-hover:border-gold group-aria-[current]:border-gold group-aria-[current]:shadow-[0_0_0_1px_var(--color-gold)]">
                <span className="relative block size-16 overflow-hidden rounded-full bg-surface transition-[width,height] duration-300 ease-brand group-data-stuck/strip:size-10 motion-reduce:transition-none">
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    loading="eager"
                    sizes="(min-width: 1024px) 4.5vw, (min-width: 640px) 8.6vw, 16.3vw"
                    unoptimized={item.image.startsWith("http")}
                    className="object-cover transition-[scale] duration-500 ease-brand motion-safe:group-hover:scale-110"
                  />
                </span>
                <span
                  aria-hidden
                  className="absolute -bottom-1 left-1/2 size-2 -translate-x-1/2 rotate-45 bg-gold opacity-0 transition-opacity duration-150 ease-brand group-aria-[current]:opacity-100"
                />
              </span>
              {/* up to two centred lines: longer category names wrap instead of running into the next */}
              <span className="line-clamp-2 min-h-[2.8em] w-full text-center text-12 leading-[1.4] font-medium text-balance break-words text-sand transition-colors duration-150 ease-brand group-hover:text-white group-aria-[current]:text-gold">
                {item.label}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
