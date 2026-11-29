import Image from "next/image";
import { archPath } from "./pattern-paths";

type ArchPhotoProps = {
  /** names the clip path, so it must be unique on the page */
  id: string;
  src: string;
  alt: string;
  sizes: string;
  className?: string;
  imageClassName?: string;
  /** opens the photo inside its outline as it scrolls into view (see RevealController) */
  reveal?: boolean;
};

// A 3:4 photo in the ogee arch from the brand lattice, traced in gold just outside its edge, as in
// the Welcome section. The outline overhangs the box by 0.75rem on every side, so leave room for it.
export default function ArchPhoto({
  id,
  src,
  alt,
  sizes,
  className = "",
  imageClassName = "",
  reveal = false,
}: ArchPhotoProps) {
  return (
    <div className={`relative ${className}`}>
      <svg
        viewBox="0 0 300 400"
        preserveAspectRatio="none"
        aria-hidden
        data-reveal-outline={reveal ? "" : undefined}
        className="absolute -top-3 -left-3 h-[calc(100%+1.5rem)] w-[calc(100%+1.5rem)] overflow-visible text-gold"
      >
        <path d={archPath} fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke" />
      </svg>
      {/* overflow-hidden as well as the clip, so a photo zoomed by animate-settle can't widen the page */}
      <div
        data-reveal={reveal ? "image" : undefined}
        className="relative aspect-3/4 overflow-hidden bg-surface"
        style={{ clipPath: `url(#${id})` }}
      >
        <Image src={src} alt={alt} fill sizes={sizes} className={`object-cover ${imageClassName}`} />
      </div>
      <svg aria-hidden className="absolute size-0">
        <clipPath id={id} clipPathUnits="objectBoundingBox">
          <path d={archPath} transform={`scale(${1 / 300} ${1 / 400})`} />
        </clipPath>
      </svg>
    </div>
  );
}
