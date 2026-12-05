import { details, site } from "./restaurant-details";

// Restaurant structured data (schema.org) for search engines: name, address, phone, opening hours,
// menu and bookings, built from restaurant-details so it changes along with the footer and FAQ.
// `<` is escaped so the JSON can't close the script tag.
export default function RestaurantJsonLd() {
  const hours = (time: { opens: string; closes: string }) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: site.days,
    ...time,
  });

  const data = {
    "@context": "https://schema.org",
    "@type": ["Restaurant", "BarOrPub"],
    name: site.name,
    description: "An Indian restaurant and pub in Earlswood, Redhill: royal Indian cooking and a proper local bar.",
    url: site.url,
    image: new URL("/opengraph-image", site.url).toString(),
    logo: new URL("/apple-icon", site.url).toString(),
    telephone: site.telephone,
    email: details.email,
    address: { "@type": "PostalAddress", ...site.address },
    servesCuisine: "Indian",
    acceptsReservations: true,
    hasMenu: new URL("/menu", site.url).toString(),
    openingHoursSpecification: [hours(site.lunch), hours(site.dinner)],
  };

  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />
  );
}
