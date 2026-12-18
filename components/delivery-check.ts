"use client";

import { useEffect, useState } from "react";
import { branchId, checkDelivery, type DeliveryCheck } from "./rms-api";

const fullPostcode = /\b([A-Z]{1,2}\d[A-Z\d]?)\s*(\d[A-Z]{2})\b/gi;

/** The last full UK postcode in some text, written the usual way, or null (as the server reads it). */
export function postcodeIn(text: string): string | null {
  const last = [...text.matchAll(fullPostcode)].at(-1);
  return last ? `${last[1]} ${last[2]}`.toUpperCase() : null;
}

/** An address without any postcode written in it. */
export const withoutPostcode = (address: string) => address.replace(fullPostcode, "");

/**
 * Whether we deliver to a postcode, asked as soon as it's complete; null while there's no answer yet.
 * "unknown" (it can't be checked right now) lets the guest carry on: placing the order checks again.
 */
export function useDeliveryCheck(postcode: string | null, radius: number | null): DeliveryCheck | null {
  const [answer, setAnswer] = useState<(DeliveryCheck & { postcode: string }) | null>(null);

  useEffect(() => {
    if (!postcode || radius === null) return;
    const controller = new AbortController();
    const done = (check: DeliveryCheck) => {
      if (!controller.signal.aborted) setAnswer({ ...check, postcode });
    };
    const timer = setTimeout(() => {
      checkDelivery(branchId, postcode, controller.signal).then(done, () => done({ status: "unknown", message: "" }));
    }, 400);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [postcode, radius]);

  return answer && answer.postcode === postcode ? answer : null;
}
