import type { Metadata } from "next";
import EventsCarousel from "@/components/EventsCarousel";
import Faq from "@/components/Faq";
import Gallery from "@/components/Gallery";
import Hero from "@/components/Hero";
import MenuPreview from "@/components/MenuPreview";
import MusicNights from "@/components/MusicNights";
import Reservation from "@/components/Reservation";
import RestaurantJsonLd from "@/components/RestaurantJsonLd";
import SignatureDishes from "@/components/SignatureDishes";
import Statement from "@/components/Statement";
import Testimonials from "@/components/Testimonials";
import TheBar from "@/components/TheBar";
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
      <Welcome />
      <TheBar />
      <MusicNights />
      <EventsCarousel />
      <SignatureDishes />
      <MenuPreview />
      <Reservation />
      <Faq />
      <Testimonials />
      <Gallery />
    </main>
  );
}
