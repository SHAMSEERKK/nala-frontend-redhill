import type { ReactNode } from "react";
import Logo from "./Logo";
import { menuArchCrownPath, menuArchCrownViewBox } from "./pattern-paths";

// A gold-outlined panel under the scalloped crown from the printed menu cover, with King Nala's
// horseman in the crown, as on the Menu page. The crown sits in the flow above the panel, so the
// frame's full height counts in the layout; its base rests on the centre of the panel's top edge,
// and its fill hides that edge inside the crown, so crown and panel read as one outline.
export default function CrownFrame({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <div className={className}>
      <div aria-hidden className="relative z-10 mx-auto -mb-[0.5px] w-[42%]">
        <svg viewBox={menuArchCrownViewBox} className="block w-full overflow-visible">
          {/* filled a touch below its base, over the panel's top edge */}
          <path d={`${menuArchCrownPath} L300 149 L0 149 Z`} className="fill-background" />
          <path
            d={menuArchCrownPath}
            fill="none"
            stroke="currentColor"
            vectorEffect="non-scaling-stroke"
            className="text-gold"
          />
        </svg>
        <Logo variant="emblem" className="absolute bottom-[8%] left-1/2 h-[58%] w-auto -translate-x-1/2 text-gold" />
      </div>
      <div className="border border-gold bg-background p-3">{children}</div>
    </div>
  );
}
