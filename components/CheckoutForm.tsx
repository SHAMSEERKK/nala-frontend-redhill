"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { clearCart, useCart, type CartLine } from "./cart";
import CheckoutSummary from "./CheckoutSummary";
import { Arrow, ConfirmationPending, goldButton } from "./Confirmation";
import { postcodeIn, useDeliveryCheck, withoutPostcode } from "./delivery-check";
import { errorText, fieldLabel, input, label, textarea } from "./form-styles";
import { currency } from "./menu-data";
import { bestOffer, miles, orderConfirmedPath, orderHandoff, orderPath, reloadMenu, type PlacedOrder } from "./order-data";
import { BookingApiError, branchId, placeOrder as submitOrder, type PaymentOption } from "./rms-api";
import RoyalFrame from "./RoyalFrame";

type Field = "postcode" | "address" | "name" | "email" | "whatsapp";
// the order the fields appear in, so the first one with a problem gets the focus
const fields: Field[] = ["postcode", "address", "name", "email", "whatsapp"];
// refusals about where the address is, shown on the postcode when it has its own field
const postcodeCodes = new Set(["out_of_area", "postcode_not_found", "postcode_required"]);

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// a full UK postcode anywhere in the address (the restaurant's system checks it's close enough)
const postcodePattern = /\b([A-Z]{1,2}\d[A-Z\d]?)\s*(\d[A-Z]{2})\b/i;

const pennies = (amount: number) => Math.round(amount * 100) / 100;
// one line, as the thank-you page shows it, with the postcode written the usual way ("sw34rp" → "SW3 4RP")
const tidyAddress = (address: string) =>
  address
    .split(/\s*[\r\n]+\s*/)
    // a line may already end in a comma ("12 Kings Road,"), so the join doesn't add a second
    .map((line) => line.replace(/^[\s,]+|[\s,]+$/g, ""))
    .filter(Boolean)
    .join(", ")
    .replace(/\s+/g, " ")
    .replace(postcodePattern, (_, outward: string, inward: string) => `${outward} ${inward}`.toUpperCase());

// sharp gold buttons, as across the site; the full-width ones put the total at the far end
const placeButton = `${goldButton} w-full cursor-pointer justify-between disabled:cursor-wait disabled:bg-gold/60 aria-disabled:cursor-not-allowed aria-disabled:bg-gold/40 aria-disabled:hover:bg-gold/40`;
// focused fields stay clear of the header above and, on phones, the Place order bar below
const fieldScroll = "scroll-mt-40 scroll-mb-36 lg:scroll-mb-8";
const hint = "mt-1.5 text-12 text-pretty text-sand/70";
const textLink =
  "text-sand underline decoration-gold/50 underline-offset-4 outline-gold transition-colors duration-150 ease-brand hover:text-white hover:decoration-gold focus-visible:outline-2 focus-visible:outline-offset-2";

type Snapshot = { lines: CartLine[]; subtotal: number };

// The checkout, as a guest: name, email, WhatsApp number and delivery address, beside the order itself
// (which can still be changed here). A valid order is handed to the thank-you page, which then opens.
export default function CheckoutForm() {
  const router = useRouter();
  const cart = useCart();
  const id = useId();
  const formId = `${id}-form`;

  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  // set on each failed attempt, so the first field with a problem is focused once its message shows
  const [focusRequest, setFocusRequest] = useState<{ field: Field } | null>(null);
  // the cart as it was when the order was placed, shown until the thank-you page opens (the cart
  // itself is emptied straight away)
  const [placed, setPlaced] = useState<Snapshot | null>(null);
  const placing = useRef(false);
  // one key per order attempt: a retry after a lost response returns the same order, never a second
  const orderKey = useRef<string | null>(null);
  const [submitError, setSubmitError] = useState("");
  const hadLines = useRef(false);
  // with a delivery limit: the guest's postcode, checked as soon as it's complete; the address opens after
  const radius = cart.settings?.deliveryRadius ?? null;
  const [postcodeText, setPostcodeText] = useState("");
  const postcode = postcodeIn(postcodeText);
  const delivery = useDeliveryCheck(postcode, radius);
  const addressOpen = radius === null || delivery?.status === "delivers" || delivery?.status === "unknown";
  const [payWith, setPayWith] = useState<PaymentOption | null>(null);

  // back from Stripe's payment page without paying: the order wasn't placed, and the cart is as it was
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("payment") !== "cancelled") return;
    setSubmitError("Your payment was cancelled, so your order hasn’t been placed. You can try again below.");
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  // This page stays mounted, hidden, while other pages are open (Cache Components keeps it for the back
  // button), and its effects run again when it's shown. Leave focus where it is then: forget a field
  // that was due it, and dishes removed meanwhile. Once the thank-you page opens, start afresh as well,
  // so going back shows an empty cart, not the placed order.
  useLayoutEffect(
    () => () => {
      setFocusRequest(null);
      hadLines.current = false;
      if (!placing.current) return;
      placing.current = false;
      setPlaced(null);
      setErrors({});
    },
    [],
  );

  // after render, so the field's message is already linked to it when focus arrives
  useEffect(() => {
    if (focusRequest) document.getElementById(`${id}-${focusRequest.field}`)?.focus();
  }, [focusRequest, id]);

  // when the last dish is removed here, its button goes with it: move focus to the empty cart message
  useEffect(() => {
    if (!cart.ready || placed) return;
    if (hadLines.current && !cart.lines.length && document.activeElement === document.body) {
      document.getElementById(`${id}-empty`)?.focus();
    }
    hadLines.current = cart.lines.length > 0;
  }, [cart.ready, cart.lines.length, placed, id]);

  // desktop: the order stays in view beside the form while all of it fits on screen under the header;
  // any taller and it scrolls with the page instead, so no line is ever out of reach
  const [sticks, setSticks] = useState(true);
  const watchFit = useCallback((summary: HTMLDivElement | null) => {
    if (!summary) return;
    const measure = () =>
      setSticks(summary.offsetHeight + (parseFloat(getComputedStyle(summary).top) || 0) <= window.innerHeight);
    const observer = new ResizeObserver(measure);
    observer.observe(summary);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  // holds the space until the browser's cart has been read, so an empty cart never flashes up
  if (!cart.ready) {
    return (
      <div className="lg:col-span-7">
        <ConfirmationPending />
      </div>
    );
  }

  const { lines, subtotal } = placed ?? cart;
  const settings = cart.settings;

  if (cart.menuError && !placed) {
    return (
      <div className="lg:col-span-7">
        <div role="alert" className="relative border border-gold/40 px-6 py-12 text-center sm:px-12">
          <RoyalFrame />
          <h2 className="text-28 leading-[1.25] text-white">We can&rsquo;t take your order just now</h2>
          <p className="mx-auto mt-3 max-w-100 text-16 leading-[1.5] text-pretty text-sand">{cart.menuError}</p>
          <button type="button" onClick={reloadMenu} className={`${goldButton} mx-auto mt-7 w-fit cursor-pointer`}>
            Try again
          </button>
        </div>
      </div>
    );
  }

  if (!lines.length) {
    return (
      <div className="lg:col-span-7">
        <div className="relative border border-gold/40 px-6 py-12 text-center sm:px-12">
          <RoyalFrame />
          <p className={label}>Your order</p>
          <h2
            id={`${id}-empty`}
            tabIndex={-1}
            className="mt-3 text-28 leading-[1.25] tracking-[-0.02em] text-balance text-white outline-none sm:text-32"
          >
            Your cart is empty
          </h2>
          <p className="mx-auto mt-3 max-w-100 text-16 leading-[1.5] text-pretty text-sand">
            Choose a few dishes from the menu, and they&rsquo;ll be waiting here when you&rsquo;re ready to order.
          </p>
          <Link href={orderPath} className={`${goldButton} mx-auto mt-7 w-fit`}>
            Order Online
            <Arrow />
          </Link>
        </div>
      </div>
    );
  }

  const paymentOptions: PaymentOption[] = settings?.paymentOptions ?? ["pay_on_delivery"];
  const method: PaymentOption = payWith && paymentOptions.includes(payWith) ? payWith : (paymentOptions[0] ?? "pay_on_delivery");
  const deliveryFee = settings?.deliveryFee ?? 0;
  const deliveryMinimum = settings?.deliveryMinimum ?? 0;
  // the offer the server will apply (it has the final say; the confirmation shows its figures)
  const deal = bestOffer(settings?.offers ?? [], subtotal, deliveryFee);
  const discount = deal?.amount ?? 0;
  const total = subtotal + deliveryFee - discount;
  const shortfall = pennies(deliveryMinimum - subtotal);
  const short = shortfall > 0;

  const clearError = (field: Field) => {
    if (errors[field]) setErrors(({ [field]: _, ...rest }) => rest);
  };

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (placing.current) return;
    // Place order reads as unavailable under the minimum: point to the reason beside it instead
    if (short) {
      document.querySelectorAll<HTMLElement>(`[data-shortfall="${id}"]`).forEach((note) => {
        if (note.getClientRects().length) note.focus();
      });
      return;
    }

    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const email = String(form.get("email") ?? "").trim();
    const whatsapp = String(form.get("whatsapp") ?? "")
      .trim()
      .replace(/\s+/g, " ");
    const address = String(form.get("address") ?? "").trim();

    const next: Partial<Record<Field, string>> = {};
    if (name.length < 2) next.name = "Please enter your name.";
    if (!emailPattern.test(email)) next.email = "Please enter an email address for your receipt.";
    const digits = whatsapp.replace(/\D/g, "");
    if (!/^\+?[\d\s()-]+$/.test(whatsapp) || digits.length < 10 || digits.length > 15) {
      next.whatsapp = "Please enter your WhatsApp number, with at least 10 digits.";
    }
    if (radius === null) {
      // no delivery limit: just a complete address
      if (address.length < 10) next.address = "Please enter your full delivery address.";
    } else if (!addressOpen) {
      next.postcode = !postcode
        ? "Please enter your full postcode."
        : (delivery?.message ?? "We’re still checking your postcode. Please try again in a moment.");
    } else {
      const other = postcodeIn(address);
      if (other && other !== postcode) {
        next.address = `The postcode here (${other}) is different from the one above.`;
      } else if (withoutPostcode(address).trim().length < 5) {
        next.address = "Please enter your house number, street and town.";
      }
    }
    setErrors(next);

    const first = fields.find((field) => next[field]);
    if (first) {
      setFocusRequest({ field: first });
      return;
    }

    if (!branchId) {
      setSubmitError("Online ordering isn’t set up for this website yet.");
      return;
    }

    // Sent to the restaurant's system, which prices the order from its menu, checks every item is
    // still available and the minimum is met, and records it for the staff. Payment is taken on
    // delivery (no online payment yet).
    placing.current = true;
    setPlaced({ lines, subtotal });
    setSubmitError("");
    orderKey.current ??= crypto.randomUUID();
    try {
      const saved = await submitOrder(
        branchId,
        {
          items: lines.map(({ item, quantity }) => ({
            item_id: item.productId,
            ...(item.variantId ? { variant_id: item.variantId } : {}),
            quantity,
          })),
          customer_name: name,
          customer_email: email,
          customer_phone: whatsapp,
          delivery_address: tidyAddress(radius === null ? address : `${withoutPostcode(address)}\n${postcode}`),
          payment_method: method,
        },
        orderKey.current,
      );
      const photoOf = (name: string, choice: string) =>
        lines.find((l) => l.item.name === name && (l.item.choice ?? "") === choice)?.item.image ?? "";
      const order: PlacedOrder = {
        trackingToken: saved.tracking_token ?? null,
        reference: saved.reference,
        status: saved.status,
        name: saved.customer_name,
        email: saved.customer_email,
        whatsapp: saved.customer_phone,
        address: saved.delivery_address,
        // price is each, as the restaurant charged it
        lines: saved.items.map((line) => ({
          name: line.name,
          choice: line.variant_name || undefined,
          quantity: line.quantity,
          price: Number(line.unit_price),
          image: photoOf(line.name, line.variant_name),
        })),
        subtotal: Number(saved.subtotal),
        deliveryFee: Number(saved.delivery_fee),
        discount: Number(saved.discount ?? 0),
        offerName: saved.offer_name ?? "",
        total: Number(saved.total),
        payment: settings?.payment ?? "",
      };
      if (saved.payment_url) {
        // paying online: the thank-you page opens on the way back from Stripe, and the cart is
        // emptied there (a guest who cancels comes back to it as it was)
        orderHandoff.store({ ...order, paidOnline: true });
        orderKey.current = null;
        window.location.assign(saved.payment_url);
        return;
      }
      orderHandoff.store(order);
      orderKey.current = null;
      clearCart();
      router.push(orderConfirmedPath);
    } catch (error) {
      placing.current = false;
      setPlaced(null);
      if (!(error instanceof BookingApiError)) {
        setSubmitError("Something went wrong. Please try again.");
        return;
      }
      // the menu changed under the guest (sold out, removed): show it as it is now
      if (error.code === "items_unavailable") reloadMenu();
      const first = (key: string) => {
        const value = error.data[key];
        return Array.isArray(value) && typeof value[0] === "string" ? value[0] : undefined;
      };
      const fieldErrors: Partial<Record<Field, string>> = {};
      const nameError = first("customer_name");
      const emailError = first("customer_email");
      const phoneError = first("customer_phone");
      const addressError = first("delivery_address");
      if (nameError) fieldErrors.name = nameError;
      if (emailError) fieldErrors.email = emailError;
      if (phoneError) fieldErrors.whatsapp = phoneError;
      if (addressError) fieldErrors[radius !== null && postcodeCodes.has(error.code) ? "postcode" : "address"] = addressError;
      const firstField = fields.find((field) => fieldErrors[field]);
      if (firstField) {
        setErrors(fieldErrors);
        setFocusRequest({ field: firstField });
        return;
      }
      setSubmitError(error.message);
    }
  }

  const summary = { lines, subtotal, deliveryFee, discount, offerName: deal?.name ?? "", total, disabled: !!placed };
  const placeLabel =
    method === "card_online" ? (placed ? "Opening payment…" : "Continue to payment") : placed ? "Placing order…" : "Place order";
  // the reason Place order can't be used yet, read out with the button (one for each layout)
  const shortfallNote = (layout: "phone" | "desktop") =>
    short && (
      <p
        id={`${id}-shortfall-${layout}`}
        data-shortfall={id}
        tabIndex={-1}
        className="text-14 text-pretty text-sand outline-none"
      >
        Our minimum for delivery is {currency.format(deliveryMinimum)}. Add{" "}
        <span className="text-white tabular-nums">{currency.format(shortfall)}</span> more to place your order.{" "}
        <Link href={orderPath} className={textLink}>
          Add more dishes
        </Link>
      </p>
    );
  const placeOrder = (layout: "phone" | "desktop") => (
    <button
      type="submit"
      form={formId}
      disabled={!!placed}
      aria-disabled={short || undefined}
      aria-describedby={short ? `${id}-shortfall-${layout}` : undefined}
      className={`${placeButton} ${layout === "phone" ? "h-12" : ""}`}
    >
      {placeLabel}
      <span className="flex items-center gap-3 tabular-nums">
        {currency.format(total)}
        <Arrow />
      </span>
    </button>
  );

  // the attributes every field shares; `hinted` links the hint under it as well as any message
  const field = (name: Field, hinted = false) => ({
    id: `${id}-${name}`,
    name,
    required: true,
    "aria-invalid": !!errors[name],
    "aria-describedby":
      [hinted && `${id}-${name}-hint`, errors[name] && `${id}-${name}-error`].filter(Boolean).join(" ") || undefined,
  });
  const message = (name: Field) =>
    errors[name] && (
      <p id={`${id}-${name}-error`} className={errorText}>
        {errors[name]}
      </p>
    );

  return (
    <>
      {/* phones and tablets: the order folds away above the form, and Place order stays within thumb
          reach at the foot of the screen from here to the end of the form */}
      <div className="lg:contents">
        <div className="lg:hidden">
          <CheckoutSummary {...summary} collapsible />
        </div>

        <form
          id={formId}
          onSubmit={(e) => void handleSubmit(e)}
          onInput={(e) => clearError((e.target as HTMLInputElement).name as Field)}
          noValidate
          aria-labelledby={`${id}-title`}
          className="mt-8 lg:col-span-7 lg:col-start-1 lg:row-start-2 lg:mt-0"
        >
          {settings && !settings.accepting && !submitError && (
            <p role="status" className="mb-4 border-l-2 border-gold pl-4 text-16 text-pretty text-white">
              {settings.closedMessage || "We’re not taking online orders right now. Please call us to order."}
            </p>
          )}
          {submitError && (
            <p role="alert" className="mb-4 border-l-2 border-red-300 pl-3 text-14 text-pretty text-red-200">
              {submitError}
            </p>
          )}
          {/* framed like the booking and enquiry forms */}
          <fieldset disabled={!!placed} className="relative min-w-0 border border-gold/40 p-5 sm:p-7 lg:p-8">
            <RoyalFrame />
            <p id={`${id}-title`} className={label}>
              Delivery details
            </p>
            <div className="relative mt-5 grid gap-5 sm:grid-cols-2 sm:gap-x-6">
              {/* a branch with a delivery limit asks for the postcode first, and for the rest of the
                  address once it's close enough */}
              {radius !== null && (
                <div className="sm:col-span-2">
                  <label htmlFor={`${id}-postcode`} className={fieldLabel}>
                    Your postcode
                  </label>
                  <input
                    {...field("postcode", true)}
                    value={postcodeText}
                    onChange={(e) => {
                      setPostcodeText(e.target.value);
                    }}
                    onKeyDown={(e) => {
                      // Enter here would try to place the order; the postcode checks itself
                      if (e.key === "Enter") e.preventDefault();
                    }}
                    autoComplete="postal-code"
                    autoCapitalize="characters"
                    spellCheck={false}
                    maxLength={10}
                    className={`${input} ${fieldScroll} uppercase sm:max-w-60`}
                  />
                  <p id={`${id}-postcode-hint`} className={hint}>
                    We deliver within {miles(radius)} of the restaurant.
                  </p>
                  {message("postcode")}
                  <div role="status">
                    {errors.postcode || !postcode ? null : !delivery ? (
                      <p className="mt-1.5 text-14 text-sand">Checking…</p>
                    ) : delivery.status === "refused" ? (
                      <p className={errorText}>{delivery.message}</p>
                    ) : delivery.status === "delivers" ? (
                      <p className="mt-1.5 text-14 text-gold">Yes, we deliver to {postcode}. Please enter your address below.</p>
                    ) : null}
                  </div>
                </div>
              )}
              {/* hidden, not removed, so an address already typed survives a change of postcode */}
              <div hidden={!addressOpen} className="sm:col-span-2">
                <label htmlFor={`${id}-address`} className={fieldLabel}>
                  Delivery address
                </label>
                <textarea
                  {...field("address", true)}
                  rows={3}
                  autoComplete="street-address"
                  className={`${textarea} ${fieldScroll}`}
                />
                <p id={`${id}-address-hint`} className={hint}>
                  {radius === null ? "House number, street, town and postcode." : "House number, street and town."}
                </p>
                {message("address")}
              </div>
              <div className="sm:col-span-2">
                <label htmlFor={`${id}-name`} className={fieldLabel}>
                  Name
                </label>
                <input {...field("name")} autoComplete="name" className={`${input} ${fieldScroll}`} />
                {message("name")}
              </div>
              <div>
                <label htmlFor={`${id}-email`} className={fieldLabel}>
                  Email
                </label>
                <input
                  {...field("email", true)}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  className={`${input} ${fieldScroll}`}
                />
                <p id={`${id}-email-hint`} className={hint}>
                  For your receipt.
                </p>
                {message("email")}
              </div>
              <div>
                <label htmlFor={`${id}-whatsapp`} className={fieldLabel}>
                  WhatsApp number
                </label>
                <input
                  {...field("whatsapp", true)}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  className={`${input} ${fieldScroll}`}
                />
                <p id={`${id}-whatsapp-hint`} className={hint}>
                  We&rsquo;ll send updates about your order here.
                </p>
                {message("whatsapp")}
              </div>
            </div>
          </fieldset>

          {paymentOptions.length > 1 ? (
            <fieldset className="mt-6">
              <legend className={label}>How would you like to pay?</legend>
              <div className="mt-3 grid gap-2">
                {paymentOptions.map((option) => (
                  <label key={option} className="flex items-center gap-3 text-14 text-pretty text-sand cursor-pointer">
                    <input
                      type="radio"
                      name="payment_method"
                      value={option}
                      checked={method === option}
                      onChange={() => {
                        setPayWith(option);
                      }}
                      className="size-4 shrink-0 accent-gold"
                    />
                    {option === "card_online"
                      ? "Pay now by card, Apple Pay or Google Pay"
                      : settings?.payment || "Pay by cash when your order arrives"}
                  </label>
                ))}
              </div>
            </fieldset>
          ) : (
            <p className="mt-6 flex items-center gap-3 text-14 text-pretty text-sand">
              <span aria-hidden className="size-1.5 shrink-0 rotate-45 bg-gold" />
              {method === "card_online" ? "You pay securely by card on the next step." : settings?.payment}
            </p>
          )}
          {/* the privacy notice where the details are collected; new tab, so the order isn't lost */}
          <p className="mt-3 text-12 leading-[1.5] text-pretty text-sand/70">
            We use your details only to deliver your order and keep you updated about it. See our{" "}
            <Link href="/privacy" target="_blank" className={textLink}>
              Privacy Policy<span className="sr-only"> (opens in a new tab)</span>
            </Link>
            .
          </p>
        </form>

        {/* comes to rest at the foot of the page, against the footer's matching forest-night */}
        <div className="sticky bottom-0 z-30 -mx-4 mt-8 -mb-section grid gap-2.5 border-t border-gold/30 bg-forest-night px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:-mx-10 sm:px-10 lg:hidden">
          {shortfallNote("phone")}
          {placeOrder("phone")}
        </div>
      </div>

      {/* desktop: the order beside the heading and form, Place order with it. The aside runs the full
          height of both, so the summary inside has room to stay in view (clear of the compact header)
          as they scroll by. */}
      <aside className="hidden lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:block lg:self-stretch">
        <div
          ref={watchFit}
          className={`lg:top-[calc(var(--spacing-header-compact)+2rem)] ${sticks ? "lg:sticky" : ""}`}
        >
          <CheckoutSummary {...summary}>
            <div className="mt-6 grid gap-3">
              {shortfallNote("desktop")}
              {placeOrder("desktop")}
            </div>
          </CheckoutSummary>
        </div>
      </aside>
    </>
  );
}
