import Link from "next/link";

// Where an inner page sits under the home page: Home ◆ Page, with gold diamonds between the steps.
export default function Breadcrumb({ page }: { page: string }) {
  return (
    <nav aria-label="Breadcrumb" data-reveal="rise">
      <ol className="flex items-center gap-3 text-11 font-medium tracking-widest uppercase">
        <li>
          <Link href="/" className="text-sand/70 transition-colors duration-150 ease-brand hover:text-gold">
            Home
          </Link>
        </li>
        <li className="flex items-center gap-3">
          <span aria-hidden className="size-1 rotate-45 bg-gold/60" />
          <span aria-current="page" className="text-gold">
            {page}
          </span>
        </li>
      </ol>
    </nav>
  );
}
