import type { ReactNode } from "react";
import Logo from "./Logo";
import { menuArchCrownPath, menuArchCrownViewBox } from "./pattern-paths";

// A page opening after the cover of the printed menu: the lotus lattice fading out downward,
// and the scalloped arch, with the horseman in its crown, framing `children`.
export default function PageCover({ children }: { children: ReactNode }) {
  return (
    <section className="relative -mt-header overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 mask-[linear-gradient(to_bottom,black_35%,transparent)]"
      >
        <div className="absolute inset-0 bg-gold/10 pattern-lotus [--pattern-size:3.5rem] sm:[--pattern-size:4rem] lg:[--pattern-size:4.5rem]" />
      </div>

      <div className="relative container-fill flex justify-center pt-[calc(var(--spacing-header)+1.5rem)] pb-14 sm:pb-20">
        <div className="w-full max-w-lg">
          {/* the lobed crown is drawn; the straight sides and base are borders, so the frame
              grows with the content inside it. Inset half a pixel so the stroke meets the borders. */}
          <div className="relative">
            <svg viewBox={menuArchCrownViewBox} aria-hidden className="mx-[0.5px] block w-[calc(100%-1px)] overflow-visible">
              <path d={menuArchCrownPath} className="fill-background" />
              <path
                d={menuArchCrownPath}
                fill="none"
                stroke="currentColor"
                vectorEffect="non-scaling-stroke"
                className="text-gold"
              />
            </svg>
            <Logo variant="emblem" className="absolute bottom-[4%] left-1/2 h-[44%] w-auto -translate-x-1/2 text-gold" />
          </div>
          <div className="border-x border-b border-gold bg-background px-6 pt-5 pb-10 text-center sm:px-12 sm:pb-12">
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
