import type { Metadata } from "next";
import AboutHero from "@/components/AboutHero";
import Hospitality from "@/components/Hospitality";
import HowWeCook from "@/components/HowWeCook";
import Legend from "@/components/Legend";
import Testimonials from "@/components/Testimonials";

export const metadata: Metadata = {
  title: "About",
  description:
    "NALA is named after Nala of Nishadha, the warrior king of the Mahabharata remembered as a legendary cook. Read his legend and how we cook in his honour.",
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <main>
      <AboutHero />
      <Legend />
      <HowWeCook />
      <Hospitality />
      <Testimonials />
    </main>
  );
}
