"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { addToCart, useCart } from "./cart";
import { outlineButton } from "./Confirmation";
import { label } from "./form-styles";
import { Chilli } from "./MenuDish";
import { currency } from "./menu-data";
import OrderCategories from "./OrderCategories";
import { miles, reloadMenu, useOrderMenu, waysToPay, type OrderCourse, type OrderDishData, type OrderItem } from "./order-data";
import PostcodeCheck from "./PostcodeCheck";
import OrderDish, { DishArch } from "./OrderDish";
import { useRevealReady } from "./RevealController";

const pad = (n: number) => String(n).padStart(2, "0");
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : word.endsWith("sh") ? "es" : "s"}`;
// £15 rather than £15.00 in a sentence
const amount = (n: number) => (Number.isInteger(n) ? `£${n}` : currency.format(n));

// lower case, without accents or apostrophes, so "nalas" finds "Nala’s"
const normalise = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’']/g, "");

// what a search looks through for each dish: its name, description, choices and category
const buildSearchText = (courses: OrderCourse[]) =>
  new Map(
    courses.flatMap((course) =>
      course.dishes.map((dish) => [
        dish.key,
        normalise([dish.name, dish.description, ...dish.items.map((item) => item.choice), course.name].join(" ")),
      ]),
    ),
  );

const noCourses: OrderCourse[] = [];

const matches = (dish: OrderDishData, words: string[], vegOnly: boolean, searchText: Map<string, string>) =>
  (!vegOnly || dish.vegetarian) && words.every((word) => searchText.get(dish.key)?.includes(word));

/**
 * The order page, below the header: a short opening with the search and a vegetarian filter, the
 * categories as round photos (sticky, the one way round the menu), then each category's dishes as
 * cards you add to the order. `children` follows the dishes (the allergen note).
 */
export default function OrderMenu({ children }: { children?: ReactNode }) {
  const cart = useCart();
  // the branch's menu from the restaurant's system (products, prices, availability, delivery terms)
  const menu = useOrderMenu();
  const orderCourses = menu.status === "ready" ? menu.courses : noCourses;
  const settings = menu.status === "ready" ? menu.settings : null;
  const searchText = useMemo(() => buildSearchText(orderCourses), [orderCourses]);
  const allDishes = orderCourses.reduce((sum, course) => sum + course.dishes.length, 0);
  const [query, setQuery] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);
  const filtered = useRef(false);
  // once the guest searches or filters, dishes that come back just fade up rather than replaying the reveal
  const [refined, setRefined] = useState(false);
  const id = useId();
  // the page's reveals wait for this component to commit (data-reveal-wait on its <main>)
  useRevealReady();

  const refine = () => {
    filtered.current = true;
    setRefined(true);
  };

  const words = normalise(query).split(/\s+/).filter(Boolean);
  const filtering = words.length > 0 || vegOnly;
  const courses = orderCourses.map((course) => ({
    ...course,
    shown: course.dishes.filter((dish) => matches(dish, words, vegOnly, searchText)),
  }));
  const shownCount = courses.reduce((sum, course) => sum + course.shown.length, 0);

  // the categories strip lists only categories with dishes showing (a new list only when that changes)
  const shownIds = courses.flatMap((course) => (course.shown.length ? course.id : [])).join(" ");
  const categories = useMemo(() => {
    const ids = new Set(shownIds.split(" "));
    return orderCourses
      .filter((course) => ids.has(course.id))
      .map((course) => ({ id: course.id, label: course.short ?? course.name, image: course.image }));
  }, [shownIds, orderCourses]);

  // Says things out loud for screen readers. Cleared first so the same words twice are read twice.
  const announce = (message: string) => {
    setAnnouncement("");
    requestAnimationFrame(() => setAnnouncement(message));
  };

  // the number of dishes found, once typing pauses
  useEffect(() => {
    if (!filtered.current) return;
    const found = shownCount ? `${plural(shownCount, "dish")} found` : "No dishes match";
    const message = filtering ? found : "Showing all dishes";
    const timer = setTimeout(() => announce(message), 700);
    return () => clearTimeout(timer);
  }, [filtering, shownCount, query, vegOnly]);

  // nothing said here: the site-wide cart status (CartDrawer) tells how the order stands after every change
  const add = (item: OrderItem) => {
    if (item.available) addToCart(item.key);
  };

  const clearAll = () => {
    refine();
    setQuery("");
    setVegOnly(false);
    searchRef.current?.focus();
  };

  return (
    <>
      <p role="status" className="sr-only">
        {announcement}
      </p>

      {/* a short opening under the header, over the lotus lattice the inner pages open with */}
      <section className="relative -mt-header overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 mask-[linear-gradient(to_bottom,black_30%,transparent)]"
        >
          <div className="absolute inset-0 bg-gold/8 pattern-lotus [--pattern-size:3.5rem] sm:[--pattern-size:4rem] lg:[--pattern-size:4.5rem]" />
        </div>
        <div className="relative container-fill pt-[calc(var(--spacing-header)+1.5rem)] pb-8 sm:pt-[calc(var(--spacing-header)+2rem)] sm:pb-10 lg:flex lg:items-end lg:justify-between lg:gap-16">
          <div className="max-w-140">
            <p data-reveal="rise" className={label}>
              Delivery
            </p>
            <h1 data-reveal="lines" className="mt-3 text-28 leading-[1.25] tracking-[-0.02em] text-balance text-white sm:text-40">
              Order Online
            </h1>
            <p data-reveal="lines" className="mt-3 text-16 leading-[1.5] text-pretty text-sand">
              The whole menu, cooked to order and brought to your door.
            </p>
            {/* the branch's delivery terms, set in the admin portal (no reveal: it arrives after load) */}
            <p className="mt-1 min-h-[1.5em] text-16 leading-[1.5] text-pretty text-sand">
              {settings &&
                `Delivery is ${amount(settings.deliveryFee)} on orders of ${amount(settings.deliveryMinimum)} or more${settings.deliveryRadius ? `, within ${miles(settings.deliveryRadius)} of the restaurant` : ""}. ${waysToPay(settings)}`}
            </p>
            {settings?.deliveryRadius ? <PostcodeCheck /> : null}
            <p data-reveal="rise" className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-12 text-sand">
              <span className="flex items-center gap-2">
                <Chilli className="size-3 text-gold" />
                Spiced
              </span>
              <span className="flex items-center gap-2">
                <span className="inline-flex text-gold">
                  <Chilli className="size-3" />
                  <Chilli className="size-3" />
                </span>
                Hot
              </span>
              <span className="flex items-center gap-2">
                <span className="text-11 font-medium tracking-widest text-gold uppercase">Veg</span>
                Vegetarian
              </span>
            </p>
          </div>

          {/* search and the vegetarian filter */}
          <div data-reveal="rise" data-reveal-own className="mt-6 lg:mt-0 lg:w-104 lg:shrink-0">
            <div className="flex gap-2 sm:gap-3">
              <div className="relative min-w-0 flex-1">
                <label htmlFor={`${id}-search`} className="sr-only">
                  Search dishes
                </label>
                <svg
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.5}
                  strokeLinecap="square"
                  aria-hidden
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-gold"
                >
                  <circle cx="7" cy="7" r="4.5" />
                  <path d="m10.5 10.5 3.5 3.5" />
                </svg>
                <input
                  ref={searchRef}
                  id={`${id}-search`}
                  type="search"
                  value={query}
                  onChange={(e) => {
                    refine();
                    setQuery(e.target.value);
                  }}
                  placeholder="Search dishes"
                  autoComplete="off"
                  enterKeyHint="search"
                  className="block h-11 w-full appearance-none border border-white/20 bg-forest-night/40 pr-11 pl-10 text-16 text-white transition-colors duration-150 ease-brand placeholder:text-sand/70 hover:border-white/40 focus:border-gold focus:outline-none lg:text-14 [&::-webkit-search-cancel-button]:hidden"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      setQuery("");
                      searchRef.current?.focus();
                    }}
                    className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center text-sand outline-gold transition-colors duration-150 ease-brand hover:text-gold focus-visible:outline-2 focus-visible:-outline-offset-2"
                  >
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="square" aria-hidden className="size-3.5">
                      <path d="m4 4 8 8M12 4l-8 8" />
                    </svg>
                  </button>
                )}
              </div>
              <button
                type="button"
                aria-pressed={vegOnly}
                onClick={() => {
                  refine();
                  setVegOnly(!vegOnly);
                }}
                className="group flex h-11 shrink-0 cursor-pointer items-center gap-2.5 border border-white/20 bg-forest-night/40 px-4 text-14 text-white outline-gold transition-colors duration-150 ease-brand hover:border-gold focus-visible:outline-2 focus-visible:outline-offset-2 aria-pressed:border-gold aria-pressed:bg-gold aria-pressed:text-forest-night sm:px-5"
              >
                <span aria-hidden className="size-1.5 rotate-45 bg-gold group-aria-pressed:bg-forest-night" />
                Vegetarian
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* the strip sticks for as long as this wrapper is under the header */}
      <div className="pb-section">
        {categories.length > 0 && <OrderCategories items={categories} />}

        {/* a flow root, so the strip's bottom margin can't collapse into the margins inside */}
        <div className="container-fill flow-root">
          {menu.status === "loading" && (
            <p role="status" className="mt-10 text-16 text-sand">
              Loading the menu…
            </p>
          )}
          {menu.status === "error" && (
            <div role="alert" className="mt-10 border border-gold/30 px-6 py-10 text-center">
              <p className="font-heading text-22 text-white">The menu isn&rsquo;t available right now</p>
              <p className="mx-auto mt-2 max-w-100 text-14 text-pretty text-sand">{menu.message}</p>
              <button type="button" onClick={reloadMenu} className={`${outlineButton} mx-auto mt-6 cursor-pointer`}>
                Try again
              </button>
            </div>
          )}
          {settings && settings.accepting && settings.offers.length > 0 && (
            <ul aria-label="Offers" className="mt-8 border-l-2 border-gold pl-4 text-16 text-pretty text-white">
              {settings.offers.map((offer) => (
                <li key={offer.name}>
                  <span className="text-gold">Offer:</span> {offer.name}
                </li>
              ))}
            </ul>
          )}
          {settings && !settings.accepting && (
            <p role="status" className="mt-8 border-l-2 border-gold pl-4 text-16 text-pretty text-white">
              {settings.closedMessage ||
                "We’re not taking online orders right now. You can still browse the menu, or call us to order."}
            </p>
          )}
          {filtering && (
            <div className="mt-6 flex items-baseline justify-between gap-4 text-14 text-sand">
              <p className="tabular-nums">
                {shownCount} of {plural(allDishes, "dish")}
                {vegOnly && <span className="text-sand/70"> · vegetarian and vegan</span>}
              </p>
              <button
                type="button"
                onClick={clearAll}
                className="-my-2.5 inline-flex h-10 shrink-0 cursor-pointer items-center text-white underline decoration-gold/50 underline-offset-4 outline-gold transition-colors duration-150 ease-brand hover:text-gold focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                Show all
              </button>
            </div>
          )}

          {filtering && !shownCount && (
            <div className="mt-8 border border-gold/20 px-6 py-12 text-center">
              <span aria-hidden className="mx-auto block size-1.5 rotate-45 bg-gold" />
              <p className="mt-5 font-heading text-22 text-white">No dishes match</p>
              <p className="mx-auto mt-2 max-w-88 text-14 text-pretty text-sand">
                {query.trim() ? <>Nothing on the menu matches &ldquo;{query.trim()}&rdquo;</> : "Nothing matches"}
                {vegOnly && query.trim() ? " among the vegetarian dishes" : ""}. Try another word, or see everything.
              </p>
              <button type="button" onClick={clearAll} className={`${outlineButton} mx-auto mt-6 cursor-pointer`}>
                Show all dishes
              </button>
            </div>
          )}

          {/* hidden categories keep their place (and id), so the category links still find them */}
          <div className="mt-10 flex flex-col gap-14 sm:mt-12 sm:gap-20">
            {courses.map((course, i) => (
              // scroll margins clear the compact header and the stuck categories strip under it
              <section
                key={course.id}
                id={course.id}
                hidden={!course.shown.length}
                aria-labelledby={`${course.id}-name`}
                className="scroll-mt-[calc(var(--spacing-header-compact)+7rem)]"
              >
                <div className="relative mb-6 flex items-end justify-between gap-6 pb-4 sm:mb-8">
                  <div>
                    <p data-reveal="rise" className="text-11 font-medium tracking-widest text-gold tabular-nums">
                      {pad(i + 1)}
                    </p>
                    {/* takes focus when its category is chosen in the strip */}
                    <h2
                      id={`${course.id}-name`}
                      data-reveal="lines"
                      tabIndex={-1}
                      className="mt-2 text-28 leading-[1.25] tracking-[-0.02em] text-balance text-white outline-none sm:text-32"
                    >
                      {course.name}
                    </h2>
                  </div>
                  <p data-reveal="rise" className="shrink-0 pb-1 text-14 text-sand tabular-nums">
                    {plural(course.shown.length, "dish")}
                  </p>
                  {/* the gold rule under the heading, drawn from the left as the category comes into view */}
                  <span data-reveal="rule" aria-hidden className="absolute inset-x-0 bottom-0 h-px bg-gold/20" />
                </div>
                <ul className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 lg:gap-5 xl:grid-cols-4">
                  {course.shown.map((dish, index) => (
                    <OrderDish
                      key={dish.key}
                      dish={dish}
                      quantityOf={cart.quantityOf}
                      onAdd={add}
                      // the first rows are in view as the page opens
                      eager={i < 2 && index < 4}
                      refined={refined}
                    />
                  ))}
                </ul>
              </section>
            ))}
          </div>

          {children && <div className="mt-16 sm:mt-20">{children}</div>}
        </div>
      </div>
      <DishArch />
    </>
  );
}
