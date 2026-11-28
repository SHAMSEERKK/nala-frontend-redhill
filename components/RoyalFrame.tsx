// A fine inner rule inside the element's gold border, with diamond markers at the corners.
// Render it inside a `relative` element that carries the outer border.
export default function RoyalFrame() {
  return (
    <>
      <span aria-hidden className="pointer-events-none absolute inset-1.5 border border-gold/15" />
      {["-top-1 -left-1", "-top-1 -right-1", "-bottom-1 -left-1", "-bottom-1 -right-1"].map((corner) => (
        <span key={corner} aria-hidden className={`pointer-events-none absolute ${corner} size-2 rotate-45 bg-gold`} />
      ))}
    </>
  );
}
