"use client";

import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

gsap.registerPlugin(SplitText);

/**
 * Reveal animations for every page, driven by data attributes so sections stay server components.
 * Built on the Scar site's masked-line reveal, with longer travel and wider spacing so it has depth.
 *
 *   data-reveal="lines"    text slides up line by line from behind its own mask, tilting level from its
 *                          baseline (headings, short copy)
 *   data-reveal="rise"     fades up, 24–60px by its size (paragraphs, labels, buttons, cards)
 *   data-reveal="drop"     fades down from 28px (header items)
 *   data-reveal="image"    parts like palace doors from its vertical centre line while the photo inside
 *                          warms from dim and settles from a zoom; put it on a plain wrapper, never on an
 *                          element with its own mask
 *   data-reveal-outline    on a photo's gold outline <svg> (a sibling of its data-reveal="image"): the
 *                          line draws itself in time with the photo, from the arch's apex down both sides
 *   data-reveal="stagger"  its direct children rise one after another (lists, grids)
 *   data-reveal-delay="0.2"  optional extra delay, in seconds
 *
 * Elements that come into view together reveal in document order, each waiting for the one before
 * to get going (longer after a heading than after a label), so a section's label, heading, copy and
 * buttons follow one another without per-element delays. Don't nest marked elements, and don't mark
 * text React updates after load. globals.css hides marked elements until they reveal, only when
 * scripts run and motion is welcome; with reduced motion they simply show.
 */
const ease = "power4.out"; // quick start, long soft landing, so the bigger moves read clearly
const lineStagger = 0.16; // between the lines of a lines reveal
// When elements come into view together, the next one waits this long after the one before starts:
const afterLines = 0.35; // after a lines reveal (a heading or paragraph), however many lines it has
const afterOther = 0.2; // after a label, button, photo or list
const afterDrop = 0.08; // between header items, which run on their own, apart from the page content
const maxDelay = 2.4; // so long sections keep their rhythm to the last element
const rise = 60; // px travelled by large rise and stagger items (blocks, cards)
const minRise = 24; // px travelled by small ones (labels, buttons): 60% of their height, within these
const drop = 28; // px travelled by header items

// small elements travel less, so a button row doesn't drift in from far below its own height
const travel = (el: Element) => Math.round(Math.min(rise, Math.max(minRise, (el as HTMLElement).offsetHeight * 0.6)));
const settle = "opacity,visibility,transform";

// photos open over this long; their gold outlines draw in time with them
const doors = { duration: 1.6, ease: "power3.inOut" };

// the gold outline drawn around a revealed photo, if it has one
const outlineOf = (el: Element) => el.parentElement?.querySelector<SVGSVGElement>(":scope > [data-reveal-outline]");

// Shows an element straight away, without animating (with its photo outline, if any).
function showNow(el: Element) {
  el.setAttribute("data-revealed", "");
  outlineOf(el)?.setAttribute("data-revealed", "");
}

// Draws a photo's outline from the arch's apex down both sides at the same speed, then along the
// base. The outlines are non-scaling strokes on stretched SVGs, so lengths are measured on screen.
function drawOutline(svg: SVGSVGElement, delay: number) {
  const path = svg.querySelector("path");
  const matrix = path?.getScreenCTM();
  if (!path || !matrix) return void svg.setAttribute("data-revealed", "");
  const length = path.getTotalLength();
  let total = 0;
  let apex = 0;
  let top = Infinity;
  let prev: DOMPoint | undefined;
  for (let i = 0; i <= 240; i++) {
    const point = path.getPointAtLength((length * i) / 240);
    const onScreen = new DOMPoint(point.x, point.y).matrixTransform(matrix);
    if (prev) total += Math.hypot(onScreen.x - prev.x, onScreen.y - prev.y);
    if (point.y < top) [top, apex] = [point.y, total];
    prev = onScreen;
  }
  // one visible stretch of line, from `from` to `to` along the path
  const state = { drawn: 0 };
  const draw = () => {
    const to = apex + state.drawn;
    const from = Math.max(0, apex - state.drawn);
    path.style.strokeDasharray = `0 ${from} ${to - from} ${total}`;
  };
  draw();
  svg.setAttribute("data-revealed", "");
  gsap.to(state, {
    drawn: total - apex,
    ...doors,
    delay,
    onUpdate: draw,
    onComplete: () => void (path.style.strokeDasharray = ""),
  });
}

// Starts an element's reveal and returns how long the next element in its group should wait.
function reveal(el: HTMLElement, delay: number): number {
  if (el.hasAttribute("data-revealed")) return 0;
  const type = el.dataset.reveal;
  delay += parseFloat(el.dataset.revealDelay ?? "") || 0;
  const show = () => el.setAttribute("data-revealed", "");

  if (type === "lines") {
    // Don't let it narrow while split: a box sized by its content (a flex item, say) would shrink to
    // its longest line, then jump back when the split is reverted. A minimum rather than a fixed
    // width, as split text can measure a fraction wider and would wrap at the exact width.
    const minWidth = el.style.minWidth;
    el.style.minWidth = `${el.getBoundingClientRect().width}px`;
    const split = SplitText.create(el, { type: "lines", mask: "lines" });
    show();
    gsap.from(split.lines, {
      yPercent: 110,
      rotate: 3,
      transformOrigin: "0% 100%",
      duration: 1.3,
      ease,
      stagger: lineStagger,
      delay,
      onComplete: () => {
        split.revert();
        el.style.minWidth = minWidth;
      },
    });
    return afterLines;
  } else if (type === "image") {
    // Palace doors: the photo parts outward from its vertical centre line (inside its arch, where it
    // has one) while it warms from candlelight dimness to full colour and settles from a zoom.
    const mask = { maskImage: "linear-gradient(#000, #000)", maskRepeat: "no-repeat", maskPosition: "center" };
    gsap.set(el, { ...mask, maskSize: "0% 100%" });
    show();
    gsap.to(el, { maskSize: "100% 100%", ...doors, delay, clearProps: "maskImage,maskRepeat,maskPosition,maskSize" });
    const outline = outlineOf(el);
    if (outline) drawOutline(outline, delay);
    const img = el.querySelector("img");
    if (img) {
      // both ends spelled out: a tween to `filter: none` can't interpolate and would snap at the end
      gsap.fromTo(
        img,
        { filter: "brightness(0.6)" },
        { filter: "brightness(1)", duration: 1.8, ease, delay, clearProps: "filter" },
      );
      // photos that already settle from a zoom on their own (animate-settle) don't get a second one
      if (getComputedStyle(img).animationName === "none") {
        gsap.from(img, { scale: 1.2, duration: 2.2, ease, delay, clearProps: "transform" });
      }
    }
  } else if (type === "stagger") {
    const items = Array.from(el.children) as HTMLElement[];
    gsap.set(items, { autoAlpha: 0, y: (_: number, item: Element) => travel(item) });
    show();
    gsap.to(items, { autoAlpha: 1, y: 0, duration: 1.2, ease, stagger: 0.14, delay, clearProps: settle });
  } else {
    const down = type === "drop";
    gsap.set(el, { autoAlpha: 0, y: down ? -drop : travel(el) });
    show();
    gsap.to(el, { autoAlpha: 1, y: 0, duration: down ? 1 : 1.2, ease, delay, clearProps: settle });
  }
  return afterOther;
}

const inDocumentOrder = (a: Element, b: Element) =>
  a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;

// React hydrates the page after this layout effect has run; changing its DOM first breaks hydration
const hydrated = (el: Element) => Object.keys(el).some((key) => key.startsWith("__reactFiber$"));

function revealTogether(els: HTMLElement[]) {
  // wait for the fonts so masked text splits into its final lines; skip nodes React has since replaced
  document.fonts.ready.then(() => {
    // header items keep their own short count, so they never hold back the content below them
    let at = 0;
    let header = 0;
    els
      .filter((el) => el.isConnected)
      .sort(inDocumentOrder)
      .forEach((el) => {
        if (el.dataset.reveal === "drop") reveal(el, (header += afterDrop) - afterDrop);
        else at += reveal(el, Math.min(at, maxDelay));
      });
  });
}

export default function RevealController() {
  const pathname = usePathname();

  useEffect(() => {
    // with reduced motion globals.css never hides marked elements, so there is nothing to do
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watched = new Set<HTMLElement>();

    // reveals once the top of an element passes 95% of the viewport height
    const observer = new IntersectionObserver(
      (entries) => {
        const entering = entries.filter((e) => e.isIntersecting).map((e) => e.target as HTMLElement);
        entering.forEach((el) => {
          observer.unobserve(el);
          watched.delete(el);
        });
        if (entering.length) revealTogether(entering);
      },
      { rootMargin: "0px 0px -5% 0px" },
    );

    // the last few pixels of a page can never pass the 95% line, so reveal what's left at the bottom
    const atBottom = () => {
      if (window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 2) return;
      const rest = [...watched].filter((el) => el.getBoundingClientRect().top < window.innerHeight);
      rest.forEach((el) => {
        observer.unobserve(el);
        watched.delete(el);
      });
      if (rest.length) revealTogether(rest);
    };

    // Marked elements are only touched once hydrated, so the scan repeats each frame (for up to
    // about 10s) while some are still waiting.
    let frame = 0;
    let tries = 0;
    const scan = () => {
      let waiting = false;
      document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])").forEach((el) => {
        if (watched.has(el)) return;
        if (!hydrated(el)) return void (waiting = true);
        // nothing to animate inside the booking dialog or where it isn't rendered (the closed phone menu)
        if (el.closest("dialog") || !el.getClientRects().length) return showNow(el);
        watched.add(el);
        observer.observe(el);
      });
      atBottom();
      if (!waiting) return;
      if (++tries < 600) frame = requestAnimationFrame(scan);
      // never hydrated (not React's to manage): show rather than leave hidden
      else {
        document.querySelectorAll<HTMLElement>("[data-reveal]:not([data-revealed])").forEach((el) => {
          if (!watched.has(el) && !hydrated(el)) showNow(el);
        });
      }
    };

    // content can arrive after the first scan (streamed or client-rendered), so scan again on changes
    const mutations = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(scan);
    });

    scan();
    mutations.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("scroll", atBottom, { passive: true });
    return () => {
      observer.disconnect();
      mutations.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", atBottom);
    };
  }, [pathname]);

  return null;
}
