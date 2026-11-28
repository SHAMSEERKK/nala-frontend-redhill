import type { Metadata } from "next";
import MessageConfirmation from "@/components/MessageConfirmation";
import PageCover from "@/components/PageCover";

export const metadata: Metadata = {
  title: "Message Sent",
  // shown to one guest just after they write to us, so kept out of search results
  robots: { index: false },
};

export default function MessageSent() {
  return (
    <main>
      <PageCover>
        <MessageConfirmation />
      </PageCover>
    </main>
  );
}
