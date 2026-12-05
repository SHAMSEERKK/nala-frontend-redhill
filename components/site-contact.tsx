"use client";

import { useEffect, useSyncExternalStore, type ReactNode } from "react";
import { details } from "./restaurant-details";
import { branchId, fetchBranch, type Branch } from "./rms-api";

// The restaurant's contact details as managed in the admin portal (Settings → General Settings):
// phone, email and address, fetched once per visit from the restaurant's system. Until they
// arrive (and for any field left empty there) the site's built-in details in restaurant-details
// are shown, so the pages are never blank and still work without the backend.

export type SiteContact = { phone: string; email: string; address: [string, string] };

const fallback: SiteContact = {
  phone: details.phone,
  email: details.email,
  address: [details.address[0], details.address[1]],
};

let contact = fallback;
let requested = false;
const listeners = new Set<() => void>();

function fromBranch(branch: Branch): SiteContact {
  const street = [branch.address_line1, branch.address_line2].filter(Boolean).join(", ");
  const town = [branch.city, branch.postal_code].filter(Boolean).join(" ");
  return {
    phone: branch.phone || fallback.phone,
    email: branch.email || fallback.email,
    address: street ? [`${street},`, town || branch.region] : fallback.address,
  };
}

function load() {
  if (requested || !branchId) return;
  requested = true;
  fetchBranch(branchId)
    .then((branch) => {
      contact = fromBranch(branch);
      listeners.forEach((listener) => listener());
    })
    .catch(() => {
      requested = false; // keep the built-in details; try again on the next page
    });
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** The restaurant's phone, email and address (admin-managed, with built-in fallbacks). */
export function useSiteContact(): SiteContact {
  const value = useSyncExternalStore(
    subscribe,
    () => contact,
    () => fallback,
  );
  useEffect(load, []);
  return value;
}

/** A tap-to-call link to the restaurant; `children` come before the number ("Call 020 …"). */
export function PhoneLink({ className, children }: { className?: string; children?: ReactNode }) {
  const { phone } = useSiteContact();
  return (
    <a href={`tel:${phone.replace(/\s/g, "")}`} className={className}>
      {children}
      {phone}
    </a>
  );
}

export function EmailLink({ className }: { className?: string }) {
  const { email } = useSiteContact();
  return (
    <a href={`mailto:${email}`} className={className}>
      {email}
    </a>
  );
}

/** One line of the address: 0 the street, 1 the town and postcode. */
export function AddressLine({ line, trimComma = false }: { line: 0 | 1; trimComma?: boolean }) {
  const text = useSiteContact().address[line];
  return <>{trimComma ? text.replace(/,$/, "") : text}</>;
}

/** The address as a link that opens it in Google Maps (the app on phones), ready for directions. */
export function MapsLink({ className, children }: { className?: string; children: ReactNode }) {
  const { address } = useSiteContact();
  const query = address.map((line) => line.replace(/,$/, "")).join(", ");
  return (
    <a
      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
    >
      {children}
      <span className="sr-only"> (opens Google Maps in a new tab)</span>
    </a>
  );
}
