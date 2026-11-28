// King Nala's mace from the logo — an orb finial on a long staff — drawn lying
// down: orb at the left, staff running right. The orb's center sits at 15/32 of the
// height from the left edge. Shapes use the gradients in <MaceGradients />, which
// must be rendered once on the page.

export function MaceGradients() {
  return (
    <svg aria-hidden className="absolute size-0">
      <defs>
        {/* brushed gold across the staff's thickness, in the brand's gold tones */}
        <linearGradient id="nala-mace-metal" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6f5e3c" />
          <stop offset="0.22" stopColor="#d9c39a" />
          <stop offset="0.4" stopColor="#f4e3c0" />
          <stop offset="0.62" stopColor="#b4a37e" />
          <stop offset="1" stopColor="#544529" />
        </linearGradient>
        {/* sphere lit from the upper left */}
        <radialGradient id="nala-mace-orb" cx="0.5" cy="0.5" r="0.5" fx="0.34" fy="0.3">
          <stop offset="0" stopColor="#fff3dc" />
          <stop offset="0.28" stopColor="#e2cb9b" />
          <stop offset="0.62" stopColor="#a99169" />
          <stop offset="1" stopColor="#4f4229" />
        </radialGradient>
      </defs>
    </svg>
  );
}

export default function Mace({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 640 32" fill="none" aria-hidden className={className}>
      {/* staff with two ring joints */}
      <rect x="43" y="13" width="597" height="6" fill="url(#nala-mace-metal)" />
      <rect x="100" y="12" width="2.5" height="8" rx="1" fill="url(#nala-mace-metal)" />
      <rect x="196" y="12" width="2.5" height="8" rx="1" fill="url(#nala-mace-metal)" />
      {/* collars under the orb */}
      <rect x="40" y="11.25" width="3.5" height="9.5" rx="1" fill="url(#nala-mace-metal)" />
      <rect x="32" y="12.75" width="8.5" height="6.5" fill="url(#nala-mace-metal)" />
      <rect x="27" y="10.5" width="5.5" height="11" rx="1.25" fill="url(#nala-mace-metal)" />
      {/* orb with a small finial and a cross band */}
      <circle cx="1.9" cy="16" r="1.9" fill="url(#nala-mace-orb)" />
      <circle cx="15" cy="16" r="12.5" fill="url(#nala-mace-orb)" />
      <path d="M15 3.5Q11.5 16 15 28.5" stroke="#4f4229" strokeOpacity="0.55" strokeWidth="0.9" />
      <path d="M2.5 16Q15 18.6 27.5 16" stroke="#4f4229" strokeOpacity="0.55" strokeWidth="0.9" />
      <path d="M15.8 3.7Q12.4 16 15.8 28.3" stroke="#fff3dc" strokeOpacity="0.35" strokeWidth="0.6" />
    </svg>
  );
}
