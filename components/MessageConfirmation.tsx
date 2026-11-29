"use client";

import Link from "next/link";
import Confirmation, { Arrow, CallUs, ConfirmationPending, goldButton, outlineButton } from "./Confirmation";
import { messageHandoff } from "./enquiry-message";
import { useHandoff } from "./handoff";

// The contact page's thank-you: the message the enquiry form just handed over.
export default function MessageConfirmation() {
  const message = useHandoff(messageHandoff);

  if (message === undefined) return <ConfirmationPending />;

  if (!message) {
    return (
      <Confirmation
        eyebrow="Contact Us"
        title="No message to show"
        intro={
          <>
            Your message appears here just after you send it. To get in touch, use the form on our contact page or
            call us on <CallUs />.
          </>
        }
        actions={
          <>
            <Link href="/contact#enquiry" className={goldButton}>
              Send a Message
              <Arrow />
            </Link>
            <Link href="/" className={outlineButton}>
              Back to Home
            </Link>
          </>
        }
      />
    );
  }

  const rows: [string, string][] = [
    ["Topic", message.topic],
    ["Name", message.name],
    ["Email", message.email],
  ];
  if (message.phone) rows.push(["Phone", message.phone]);

  return (
    <Confirmation
      eyebrow="Message received"
      title={`Thank you, ${message.name.split(" ")[0]}.`}
      intro="We’ll reply by email as soon as we can."
      rows={rows}
      actions={
        <>
          <Link href="/menu" className={goldButton}>
            View the Menu
            <Arrow />
          </Link>
          <Link href="/" className={outlineButton}>
            Back to Home
          </Link>
        </>
      }
    >
      <div data-reveal="rise" className="mt-6 text-left">
        <p className="text-11 font-medium tracking-widest text-sand/70 uppercase">Your message</p>
        <blockquote className="mt-3 border-l border-gold/40 pl-4 text-16 leading-[1.5] text-pretty break-words whitespace-pre-line text-sand">
          {message.message}
        </blockquote>
      </div>
      <p data-reveal="rise" className="mt-6 text-14 text-pretty text-sand">
        If it&rsquo;s urgent, call us on <CallUs />.
      </p>
    </Confirmation>
  );
}
