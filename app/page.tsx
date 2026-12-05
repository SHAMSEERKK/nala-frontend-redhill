import type { Metadata } from "next";
import EventsOffers from "@/components/EventsOffers";
import Faq from "@/components/Faq";
import Gallery from "@/components/Gallery";
import Hero from "@/components/Hero";
import MenuPreview from "@/components/MenuPreview";
import Reservation from "@/components/Reservation";
import RestaurantJsonLd from "@/components/RestaurantJsonLd";
import SignatureDishes from "@/components/SignatureDishes";
import Statement from "@/components/Statement";
import Testimonials from "@/components/Testimonials";
import Welcome from "@/components/Welcome";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <main>
      <RestaurantJsonLd />
      <Hero />
      <Statement />
      <EventsOffers />
      <Welcome />
      <SignatureDishes />
      <MenuPreview />
      <Reservation />
      <Faq />
      <Testimonials />
      <Gallery />
    </main>
  );
}
