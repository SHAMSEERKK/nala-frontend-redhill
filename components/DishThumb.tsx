import Image from "next/image";
import { archPath } from "./pattern-paths";

// Small arch-framed dish photos for order lists: the cart drawer, the checkout summary and the receipt.

/**
 * The palace arch the order's photos sit in (the ogee from the brand lattice), as a clip path sized
 * to whatever it clips (objectBoundingBox), so every thumbnail in a list can share one. Render it
 * once, outside anything hidden, with an id unique on the page.
 */
export function ThumbArch({ id }: { id: string }) {
  return (
    <svg aria-hidden className="absolute size-0">
      <clipPath id={id} clipPathUnits="objectBoundingBox">
        <path d={archPath} transform={`scale(${1 / 300} ${1 / 400})`} />
      </clipPath>
    </svg>
  );
}

/**
 * A dish's photo as a small 3:4 arch (clipped by the ThumbArch named `clip`), traced in gold just
 * outside its edge like the larger arches across the site. The outline overhangs by 0.25rem, so
 * leave room for it. Decorative: the dish's name is always right beside it.
 */
export function DishThumb({ src, clip, className = "w-14" }: { src: string; clip: string; className?: string }) {
  return (
    // self-start: in a row, its outline keeps to the photo rather than stretching to the row's height
    <div className={`relative shrink-0 self-start ${className}`}>
      <svg
        viewBox="0 0 300 400"
        preserveAspectRatio="none"
        aria-hidden
        className="absolute -top-1 -left-1 h-[calc(100%+0.5rem)] w-[calc(100%+0.5rem)] overflow-visible text-gold/70"
      >
        <path d={archPath} fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="relative aspect-3/4 overflow-hidden bg-surface" style={{ clipPath: `url(#${clip})` }}>
        <Image src={src} alt="" fill sizes="4.5rem" unoptimized={src.startsWith("http")} className="object-cover" />
      </div>
    </div>
  );
}
