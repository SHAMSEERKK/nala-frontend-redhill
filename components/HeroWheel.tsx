"use client";

import Image from "next/image";
import { useEffect, useState, type CSSProperties } from "react";
import Mace, { MaceGradients } from "./Mace";

export type WheelItem = { src: string; title: string; description: string };

const STEP = 8; // degrees between cards — a large ring keeps the tilt gentle
const SLOTS = 360 / STEP;
const WINDOW = 3; // cards rendered either side of the front; the rest of the ring is off-screen
const INTERVAL = 4500; // ms per step: 1.6s turn + hold

const mod = (n: number, m: number) => ((n % m) + m) % m;
const at = (deg: number) => ({ "--angle": `${deg}deg` }) as CSSProperties;
const pad = (n: number) => String(n).padStart(2, "0");

// card placement on the ring: rotate to the slot, then out along the arm
const onRing = "[transform:rotate(var(--angle))_translate(var(--arm-x),var(--arm-y))]";

/**
 * Cards sit on a large ring and the whole ring turns one step at a time,
 * bringing the next card upright to the front.
 * Mobile/tablet: ring center below, cards arc across the top.
 * Desktop: ring center off-screen right, cards arc down the left side.
 */
export default function HeroWheel({ items }: { items: WheelItem[] }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setStep((s) => s + 1), INTERVAL);
    return () => clearInterval(id);
  }, []);

  // d = steps until a slot reaches the front (negative: already passed). Items
  // follow the step rather than the slot, so any item count works with any SLOTS.
  const cards = Array.from({ length: WINDOW * 2 + 1 }, (_, i) => {
    const d = i - WINDOW;
    const index = mod(step + d, items.length);
    return { slot: mod(step + d, SLOTS), d, n: index + 1, item: items[index] };
  });

  return (
    <div
      aria-hidden
      className="pointer-events-none relative h-74 [--arm-x:0px] [--arm-y:calc(var(--r)*-1)] [--card-h:13.125rem] [--card-w:17.5rem] [--r:146rem] sm:h-96 sm:[--card-h:18rem] sm:[--card-w:24rem] sm:[--r:195rem] lg:absolute lg:inset-0 lg:h-auto lg:[--arm-x:calc(var(--r)*-1)] lg:[--arm-y:0px] lg:[--card-h:27rem] lg:[--card-w:36rem] lg:[--r:230rem] [--mace-h:1.375rem] [--spoke-reach:calc(var(--card-h)/2)] [--spoke-rot:90deg] sm:[--mace-h:1.75rem] lg:[--mace-h:2rem] lg:[--spoke-reach:calc(var(--card-w)/2-4rem)] lg:[--spoke-rot:0deg]"
    >
      <MaceGradients />

      {/* desktop: the photos fade in over the top 15% and out over the bottom 15% of the
          screen; on a full-size box, since a mask on the zero-size hub would hide everything */}
      <div className="absolute inset-0 lg:mask-fade-y">
        {/* zero-size element at the ring center; everything hangs off it */}
        <div className="absolute top-[calc(7.5rem+var(--r))] left-1/2 sm:top-[calc(10rem+var(--r))] lg:top-1/2 lg:left-[296.25rem]">
          {/* one faint gold line (20%) 12px outside the photo, set like the arched photos' frames; fixed at
              the front slot, so each photo turns into it and settles inside. Beneath the cards, so a
              passing photo slides over it and the mace's staff lies across it */}
          <div
            className={`absolute top-0 left-0 -mt-[calc(var(--card-h)/2)] -ml-[calc(var(--card-w)/2)] h-(--card-h) w-(--card-w) ${onRing}`}
            style={at(0)}
          >
            <div className="absolute -inset-3 border border-gold/20" />
          </div>

          <div
            className="absolute top-0 left-0 transition-transform duration-1600 ease-wheel motion-reduce:transition-none"
            style={{ transform: `rotate(${step * STEP}deg)` }}
          >
            {cards.map(({ slot, d, n, item }) => (
              <div
                key={slot}
                data-active={d === 0 ? "" : undefined}
                data-passed={d < 0 ? "" : undefined}
                className={`group absolute top-0 left-0 -mt-[calc(var(--card-h)/2)] -ml-[calc(var(--card-w)/2)] h-(--card-h) w-(--card-w) ${onRing}`}
                style={at(-slot * STEP)}
              >
                <div className="relative size-full overflow-hidden">
                  <Image
                    src={item.src}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 40vw, (min-width: 640px) 52vw, 72vw"
                    loading={Math.abs(d) <= 1 ? "eager" : undefined}
                    fetchPriority={step === 0 && d === 0 ? "high" : undefined}
                    className="scale-110 object-cover opacity-90 transition-[scale,opacity] duration-1600 ease-wheel group-data-active:scale-100 group-data-active:opacity-100"
                  />

                  {/* number, top-left, on every card; a soft corner shade keeps it readable on bright photos */}
                  <div className="absolute inset-0 bg-scrim-corner" />
                  <span className="absolute top-3 left-3 text-12 font-medium tracking-widest text-white/70 tabular-nums sm:top-5 sm:left-5 lg:top-6 lg:left-6 lg:text-14">
                    {pad(n)}
                  </span>

                  {/* caption on the front card: fades out at once when the turn starts,
                      fades in once the next card has settled */}
                  <div className="absolute inset-x-0 bottom-0 flex h-3/5 items-end bg-scrim p-3 opacity-0 transition-opacity duration-300 ease-brand group-data-active:opacity-100 group-data-active:delay-1000 group-data-active:duration-500 sm:p-5 lg:p-6">
                    <div className="translate-y-1.5 transition-transform duration-300 ease-brand group-data-active:translate-y-0 group-data-active:delay-1000 group-data-active:duration-500">
                      <p className="font-heading text-14 leading-snug text-white sm:text-18 lg:text-20">{item.title}</p>
                      <p className="mt-0.5 text-12 leading-snug text-white/80 sm:mt-1 sm:text-14">{item.description}</p>
                    </div>
                  </div>
                </div>

                {/* the King's mace as the card's spoke, pointing at the hub: orb on the photo,
                    staff running off-screen. Desktop: from near the right edge; mobile and
                    tablet: from the bottom edge, clear of the caption. A card arrives carrying
                    its mace; once it has passed the front the mace fades out, so none comes
                    to rest behind the header */}
                <div className="absolute top-1/2 left-1/2 [transform:rotate(var(--spoke-rot))_translateX(var(--spoke-reach))]">
                  <Mace className="absolute top-[calc(var(--mace-h)/-2)] left-[calc(var(--mace-h)*-0.46875)] h-(--mace-h) w-[calc(var(--mace-h)*20)] max-w-none opacity-90 drop-shadow-[0_0.125rem_0.25rem_rgb(0_0_0/0.45)] transition-opacity duration-1600 ease-wheel group-data-active:opacity-100 group-data-passed:opacity-0" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* counter: mobile under the arc, desktop bottom-left under the copy */}
      <div className="absolute bottom-0 left-4 flex items-center gap-4 text-12 font-medium tracking-widest text-white/50 tabular-nums sm:left-10 lg:bottom-12 lg:left-20">
        <span className="text-white">{pad(mod(step, items.length) + 1)}</span>
        <span className="relative h-px w-16 overflow-hidden bg-white/20">
          <span
            key={step}
            className="absolute inset-0 origin-left animate-progress bg-gold motion-reduce:hidden"
            style={{ animationDuration: `${INTERVAL}ms` }}
          />
        </span>
        <span>{pad(items.length)}</span>
      </div>
    </div>
  );
}
