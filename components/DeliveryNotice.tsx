"use client";

import { useEffect, useState } from "react";
import { errorText } from "./form-styles";
import { miles } from "./order-data";
import { branchId, checkDelivery, type DeliveryCheck } from "./rms-api";

const fullPostcode = /\b([A-Z]{1,2}\d[A-Z\d]?)\s*(\d[A-Z]{2})\b/gi;

/** The last full UK postcode in an address, written the usual way, or null (as the server reads it). */
export function postcodeIn(address: string): string | null {
  const last = [...address.matchAll(fullPostcode)].at(-1);
  return last ? `${last[1]} ${last[2]}`.toUpperCase() : null;
}

/**
 * Under the address: how far we deliver, then, once there's a full postcode, whether that's close
 * enough. Only a heads-up: placing the order checks again, so if this can't be answered it stays at
 * the plain distance. Nothing shows for a branch with no limit, or while the field has its own error.
 */
export default function DeliveryNotice({
  postcode,
  radius,
  hidden,
}: {
  postcode: string | null;
  radius: number | null;
  hidden: boolean;
}) {
  const [answer, setAnswer] = useState<(DeliveryCheck & { postcode: string }) | null>(null);

  useEffect(() => {
    if (!postcode || radius === null || !branchId) return;
    const branch = branchId;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      checkDelivery(branch, postcode, controller.signal)
        .then((check) => {
          if (!controller.signal.aborted) setAnswer({ ...check, postcode });
        })
        .catch(() => undefined);
    }, 400);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [postcode, radius]);

  const current = answer && answer.postcode === postcode ? answer.status : null;
  return (
    <div role="status">
      {radius === null || hidden ? null : current === "refused" ? (
        <p className={errorText}>{answer?.message}</p>
      ) : current === "delivers" ? (
        <p className="mt-1.5 text-14 text-gold">Yes, we deliver to {postcode}.</p>
      ) : (
        <p className="mt-1.5 text-14 text-sand">We deliver within {miles(radius)} of the restaurant.</p>
      )}
    </div>
  );
}
