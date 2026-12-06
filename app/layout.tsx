import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Geist, Yeseva_One } from "next/font/google";
import BookingDialog from "@/components/BookingDialog";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";
import FooterCta from "@/components/FooterCta";
import Header from "@/components/Header";
import { site } from "@/components/restaurant-details";
import RevealController from "@/components/RevealController";
import "./globals.css";

// stand-ins for Bogota and Neue Haas Grotesk (licensed) until their font files are added
const yeseva = Yeseva_One({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-yeseva",
});

const geist = Geist({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist",
});

// Shared by every page. Canonical URLs are set per page (a canonical here would point every page at the
// home page), and Open Graph carries no title or description so each page's own are used for previews.
// The share image (opengraph-image.tsx) and icons (icon.tsx, apple-icon.tsx) are file conventions in app/.
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "NALA by Joshua Tree — Indian Restaurant & Pub in Earlswood, Redhill",
    template: "%s — NALA, Earlswood, Redhill",
  },
  description: `An Indian restaurant and pub in Earlswood, Redhill. NALA by Joshua Tree pairs the dishes of India’s royal kitchens with a proper local bar at ${site.address.streetAddress}, ${site.address.addressLocality}: real ales and lagers on tap, wines and cocktails. Book a table for lunch or dinner.`,
  applicationName: site.name,
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_GB",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#303d2c", // forest-deep, the page background
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className={`${yeseva.variable} ${geist.variable}`}>
      <body>
        {/* both dialogs reach the header and every page; the cart's floating bar follows the footer */}
        <BookingDialog>
          <CartDrawer>
            <Header />
            {children}
            <FooterCta />
            <Footer />
          </CartDrawer>
        </BookingDialog>
        <Suspense>
          <RevealController />
        </Suspense>
      </body>
    </html>
  );
}
