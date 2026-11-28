// The policy pages, in the order they're listed beside each policy and in the footer.
export const policies = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/cookies", label: "Cookie Policy" },
  { href: "/terms", label: "Terms of Use" },
  { href: "/booking-policy", label: "Booking Policy" },
] as const;

export type PolicyHref = (typeof policies)[number]["href"];
