"use client";

import { useEffect, useState, type ReactNode } from "react";

// Marks the header data-scrolled once the page leaves the top, so it and its children
// can shrink with group-data-scrolled. The header's bottom margin grows by exactly what
// its height loses, keeping its footprint in the flow constant so the page doesn't jump.
export default function StickyHeader({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 0);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-scrolled={scrolled ? "" : undefined}
      className="group sticky top-0 z-50 h-header transition-[height,margin-bottom] duration-300 ease-brand has-[[data-open]]:bg-background data-scrolled:border-b data-scrolled:border-gold/15 data-scrolled:bg-background/95 data-scrolled:backdrop-blur-md data-scrolled:mb-[calc(var(--spacing-header)_-_var(--spacing-header-compact))] data-scrolled:h-header-compact motion-reduce:transition-none"
    >
      {children}
    </header>
  );
}
