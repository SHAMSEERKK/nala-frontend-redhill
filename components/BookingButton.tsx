"use client";

import type { ReactNode } from "react";
import { useOpenBooking } from "./BookingDialog";

// Opens the site-wide booking dialog; styled by the caller so it matches the button it replaces.
export default function BookingButton({
  className = "",
  onClick,
  children,
}: {
  className?: string;
  onClick?: () => void;
  children: ReactNode;
}) {
  const openBooking = useOpenBooking();
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      onClick={() => {
        onClick?.();
        openBooking();
      }}
      className={`cursor-pointer ${className}`}
    >
      {children}
    </button>
  );
}
