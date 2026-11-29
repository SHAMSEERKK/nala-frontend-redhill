import Link from "next/link";
import Logo from "./Logo";
import Nav from "./Nav";
import StickyHeader from "./StickyHeader";

// Transparent so the page shows through, with a dark gradient behind the nav so it
// stays readable over any section; solid while the mobile menu is open. Shrinks,
// logo and all, once the page is scrolled.
export default function Header() {
  return (
    <StickyHeader>
      {/* a touch darker once scrolled, to soften content passing underneath */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[100%] bg-linear-to-b from-black/20 to-transparent transition-colors duration-300 ease-brand group-has-[[data-open]]:hidden group-data-scrolled:from-black/50 motion-reduce:transition-none"
      />
      <div className="container-fill flex h-full items-center justify-between gap-8">
        <Link href="/" data-reveal="drop" className="text-gold" aria-label="NALA home">
          <Logo className="h-16 w-auto transition-[height] duration-300 ease-brand group-data-scrolled:h-12 motion-reduce:transition-none sm:h-22 sm:group-data-scrolled:h-16" />
        </Link>
        <Nav />
      </div>
    </StickyHeader>
  );
}
