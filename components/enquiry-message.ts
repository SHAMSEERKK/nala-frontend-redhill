import { createHandoff } from "./handoff";

// A message from the contact page's form, handed to the page that thanks the guest for it.
// (Not named enquiry.ts: on a case-insensitive disk, "./enquiry" could resolve to Enquiry.tsx.)

export type EnquiryMessage = {
  name: string;
  email: string;
  /** optional on the form, so may be empty */
  phone: string;
  topic: string;
  message: string;
};

export const sentPath = "/contact/sent";
export const messageHandoff = createHandoff<EnquiryMessage>("nala:message");
