// NALA by Joshua Tree, Redhill: address, phone and email (shown in the footer, FAQ and the closing call to
// action). The opening hours below are still placeholders to confirm with the restaurant. The hours are kept in parts so the call to action can list them row by row.
// written the UK way, with colons and am/pm
const days = "Tuesday – Sunday";
const lunch = "12:00 – 3:00 pm";
const dinner = "6:00 – 10:30 pm";

export const details = {
  address: ["30 Common Road, Earlswood,", "Redhill RH1 6HG"],
  phone: "07943 568484",
  email: "nalaredhill@gmail.com",
  days,
  lunch,
  dinner,
  hours: `${days} | Lunch: ${lunch} | Dinner: ${dinner}`,
};

// The same details in machine-readable form for search engines (structured data, sitemap, robots.txt and
// social previews). Keep it in step with `details` above (the hours are still placeholders), and set NEXT_PUBLIC_SITE_URL to
// the live address when the site is deployed.
export const site = {
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://nala.restaurant",
  name: "NALA by Joshua Tree",
  telephone: "+44 7943 568484",
  address: {
    streetAddress: "30 Common Road, Earlswood",
    addressLocality: "Redhill",
    postalCode: "RH1 6HG",
    addressCountry: "GB",
  },
  days: ["Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
  lunch: { opens: "12:00", closes: "15:00" },
  dinner: { opens: "18:00", closes: "22:30" },
};
