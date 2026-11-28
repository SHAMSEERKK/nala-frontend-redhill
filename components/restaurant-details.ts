// placeholder — replace with NALA's address, phone, email and opening hours (shown in the footer, FAQ and the
// closing call to action). The hours are kept in parts so the call to action can list them row by row.
const days = "Tuesday to Sunday";
const lunch = "12 until 3";
const dinner = "6 until 10.30";

export const details = {
  address: ["12 King’s Road, Chelsea,", "London SW3 4RP"],
  phone: "020 7946 0321",
  email: "table@nala.restaurant",
  days,
  lunch,
  dinner,
  hours: `${days}. Lunch ${lunch}, dinner ${dinner}.`,
};

// The same details in machine-readable form for search engines (structured data, sitemap, robots.txt and
// social previews). Placeholder too: keep it in step with `details` above, and set NEXT_PUBLIC_SITE_URL to
// the live address when the site is deployed.
export const site = {
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://nala.restaurant",
  name: "NALA",
  telephone: "+44 20 7946 0321",
  address: {
    streetAddress: "12 King’s Road, Chelsea",
    addressLocality: "London",
    postalCode: "SW3 4RP",
    addressCountry: "GB",
  },
  days: ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  lunch: { opens: "12:00", closes: "15:00" },
  dinner: { opens: "18:00", closes: "22:30" },
};
