import type { Metadata } from "next";
import Celebrations from "@/components/Celebrations";
import ContactHero from "@/components/ContactHero";
import Enquiry from "@/components/Enquiry";
import Faq from "@/components/Faq";
import { details } from "@/components/restaurant-details";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Find NALA at ${details.address.join(" ")}: opening hours, phone, email and directions, or send us a message.`,
  alternates: { canonical: "/contact" },
};

export default function Contact() {
  return (
    <main>
      <ContactHero />
      <Enquiry />
      <Faq />
      <Celebrations />
    </main>
  );
}
