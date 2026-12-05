import Link from "next/link";
import Logo from "./Logo";
import Nav from "./Nav";
import StickyHeader from "./StickyHeader";

// Transparent over the top of the page, with a dark gradient behind the nav so it stays readable
// over the hero. Once the page is scrolled it shrinks, logo and all, and turns solid, so headings
// scroll cleanly underneath instead of colliding with the logo; solid too while the mobile menu is open.
export default function Header() {
  return (
    <StickyHeader>
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[100%] bg-linear-to-b from-black/20 to-transparent group-has-[[data-open]]:hidden group-data-scrolled:hidden"
      />
      <div className="container-fill flex h-full items-center justify-between gap-8">
        <Link href="/" data-reveal="drop" className="text-gold" aria-label="NALA home">
          <Logo className="h-19 w-auto transition-[height] duration-300 ease-brand group-data-scrolled:h-15 motion-reduce:transition-none sm:h-27 sm:group-data-scrolled:h-20" />
        </Link>
        <Nav />
      </div>
    </StickyHeader>
  );
}
