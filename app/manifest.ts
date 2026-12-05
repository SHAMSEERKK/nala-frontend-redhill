import type { MetadataRoute } from "next";
import { site } from "@/components/restaurant-details";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name} — Indian Restaurant & Pub, Redhill`,
    short_name: "NALA",
    description: "Royal Indian cooking, done the slow way.",
    start_url: "/",
    display: "standalone",
    background_color: "#303d2c", // forest-deep, the page background
    theme_color: "#303d2c",
    icons: [
      { src: "/icon", sizes: "32x32", type: "image/png" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
