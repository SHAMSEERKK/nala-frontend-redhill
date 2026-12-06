import type { Metadata } from "next";
import { Suspense } from "react";
import EventDetail from "@/components/EventDetail";

export const metadata: Metadata = {
  title: "Events",
  description: "Live music, party nights and special days at NALA in Earlswood, Redhill.",
};

// One event, loaded from the restaurant's system in the browser (places left change by the
// minute). "Book now" on the home page lands on #book.
export default function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <main>
      <Suspense fallback={<div aria-hidden className="min-h-[40rem]" />}>
        <EventFromParams params={params} />
      </Suspense>
    </main>
  );
}

async function EventFromParams({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <EventDetail slug={slug} />;
}
