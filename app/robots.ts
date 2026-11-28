import type { MetadataRoute } from "next";
import { site } from "@/components/restaurant-details";

// Everything is crawlable; pages that shouldn't appear in results (the style guide, the booking
// confirmation) say so with a noindex robots meta tag instead, which crawlers can only read if allowed in.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: new URL("/sitemap.xml", site.url).toString(),
  };
}
