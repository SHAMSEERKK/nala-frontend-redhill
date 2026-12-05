import type { Metadata } from "next";
import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import BookingButton from "@/components/BookingButton";
import { outlineButton } from "@/components/Confirmation";
import MenuDish, { Chilli } from "@/components/MenuDish";
import MenuNav from "@/components/MenuNav";
import PageCover from "@/components/PageCover";
import RoyalFrame from "@/components/RoyalFrame";
import { menu } from "@/components/menu-data";
import { details } from "@/components/restaurant-details";
import biryani from "@/public/images/menu/sketch-biryani.png";
import burger from "@/public/images/menu/sketch-burger.png";
import curry from "@/public/images/menu/sketch-curry.png";
import dessert from "@/public/images/menu/sketch-dessert.png";
import dosa from "@/public/images/menu/sketch-dosa.png";
import karahi from "@/public/images/menu/sketch-karahi.png";
import naan from "@/public/images/menu/sketch-naan.png";
import rice from "@/public/images/menu/sketch-rice.png";
import seafood from "@/public/images/menu/sketch-seafood.png";
import skewers from "@/public/images/menu/sketch-skewers.png";
import tandoori from "@/public/images/menu/sketch-tandoori.png";

export const metadata: Metadata = {
  title: "Menu",
  description: "The NALA menu in Earlswood, Redhill: Kerala curries, biryanis, dosas and tandoori, with the pub classics reimagined.",
  alternates: { canonical: "/menu" },
};

// line drawings from the printed menu, in gold, beside the courses they illustrate
const sketches: Record<string, StaticImageData> = {
  appetisers: skewers,
  tandoori,
  seafood,
  chicken: curry,
  lamb: karahi,
  vegetarian: dosa,
  biryanis: biryani,
  "pub-classics": burger,
  rice,
  breads: naan,
  desserts: dessert,
};

const pad = (n: number) => String(n).padStart(2, "0");

export default function MenuPage() {
  return (
    <main>
      <PageCover>
        <p data-reveal="rise" className="text-11 font-medium tracking-widest text-gold uppercase">
          Lunch &amp; Dinner
        </p>
        <h1 data-reveal="lines" className="mt-3 text-white">
          Our Menu
        </h1>
        <p data-reveal="lines" className="mx-auto mt-4 max-w-100 text-16 leading-[1.5] text-pretty text-sand">
          From the Kerala coast to the clay oven: curries, biryanis, dosas and tandoori, with the pub classics
          reimagined along the way.
        </p>
        <p data-reveal="rise" className="mt-4 text-14 text-balance text-sand">
          {details.hours}
        </p>
        <div data-reveal="rise" className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
          <p className="text-14 text-sand">Prefer to eat at home?</p>
          <Link href="/order" className={outlineButton}>
            Order Online
          </Link>
        </div>
        <div
          data-reveal="rise"
          className="mt-6 flex items-center justify-center gap-6 border-t border-border pt-5 text-12 text-sand"
        >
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
        </div>
      </PageCover>

      <div className="container-fill pb-section lg:grid lg:grid-cols-12 lg:gap-x-10">
        <MenuNav items={menu.map((course) => ({ id: course.id, label: course.short ?? course.name }))}>
          {/* the site's standard buttons, sharp: solid gold, then gold outline, at one width */}
          <div className="grid w-max gap-3">
            <BookingButton className="group flex h-11 items-center justify-center gap-3 bg-gold px-7 text-12 font-medium tracking-widest whitespace-nowrap text-forest-night uppercase outline-gold transition-colors duration-150 ease-brand hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-4">
              Reserve a Table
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
            </BookingButton>
            <Link href="/order" className={`justify-center ${outlineButton}`}>
              Order Online
            </Link>
          </div>
        </MenuNav>

        <div className="lg:col-span-9">
          {menu.map((course, i) => {
            const sketch = sketches[course.id];
            return (
              // scroll margins clear the compact header, and on phones the course bar under it
              <section
                key={course.id}
                id={course.id}
                aria-labelledby={`${course.id}-name`}
                className="mt-16 scroll-mt-[calc(var(--spacing-header-compact)+5rem)] first:mt-10 sm:mt-20 lg:scroll-mt-[calc(var(--spacing-header-compact)+2.5rem)] lg:first:mt-0"
              >
                <div className="flex items-end justify-between gap-6 pb-6">
                  <div>
                    <p data-reveal="rise" className="text-11 font-medium tracking-widest text-gold tabular-nums">
                      {pad(i + 1)}
                    </p>
                    <h2
                      id={`${course.id}-name`}
                      data-reveal="lines"
                      className="mt-3 text-28 leading-[1.25] tracking-[-0.02em] text-balance text-white sm:text-36"
                    >
                      {course.name}
                    </h2>
                  </div>
                  {/* the wrapper fades in, so the drawing keeps its own softened opacity */}
                  {sketch && (
                    <div data-reveal="rise" className="shrink-0">
                      <Image src={sketch} alt="" className="h-20 w-auto shrink-0 opacity-75 sm:h-28" />
                    </div>
                  )}
                </div>
                <ul data-reveal="stagger" className="grid lg:grid-cols-2 lg:gap-x-12">
                  {course.dishes.map((dish) => (
                    <MenuDish key={dish.name} dish={dish} />
                  ))}
                </ul>
              </section>
            );
          })}

          <aside className="relative mt-20 border border-gold/40 px-6 py-8 text-center sm:px-12 sm:py-10">
            <RoyalFrame />
            <p data-reveal="rise" className="text-11 font-medium tracking-widest text-gold uppercase">
              Allergens
            </p>
            <p data-reveal="lines" className="mx-auto mt-3 max-w-xl text-16 leading-[1.5] text-pretty text-sand">
              For allergen information, please speak to your server. We take every care, but some dishes may contain
              traces of allergens or nuts, and alcohol may be present in certain dishes.
            </p>
            <p data-reveal="rise" className="mt-3 text-14 text-white">
              All prices include VAT.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}
