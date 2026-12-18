"use client";

import { useId, useState, type FormEvent } from "react";
import { goldButton } from "./Confirmation";
import { postcodeIn } from "./DeliveryNotice";
import { errorText } from "./form-styles";
import { branchId, checkDelivery } from "./rms-api";

type Result = { tone: "yes" | "no" | "unsure"; text: string };

const unsure: Result = {
  tone: "unsure",
  text: "We can’t check that right now. You can still choose your dishes, and we’ll check your address at checkout.",
};

/**
 * At the top of the order page: the guest can find out whether we deliver to them before choosing
 * anything. Optional, and only a heads-up: checkout and the restaurant's system check the address too.
 */
export default function PostcodeCheck() {
  const id = useId();
  const [value, setValue] = useState("");
  const [checking, setChecking] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (checking) return;
    const postcode = postcodeIn(value);
    if (!postcode) {
      setResult({ tone: "no", text: "Please enter your full postcode, for example RH1 6HG." });
      return;
    }
    setChecking(true);
    setResult(null);
    try {
      const check = await checkDelivery(branchId, postcode);
      setResult(
        check.status === "delivers"
          ? { tone: "yes", text: `Yes, we deliver to ${postcode}. Choose your dishes below.` }
          : check.status === "refused"
            ? { tone: "no", text: check.message }
            : unsure,
      );
    } catch {
      setResult(unsure);
    } finally {
      setChecking(false);
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="mt-5 max-w-104">
      <label htmlFor={id} className="text-14 text-sand">
        Do we deliver to you? Enter your postcode
      </label>
      <div className="mt-1.5 flex gap-2 sm:gap-3">
        <input
          id={id}
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setResult(null);
          }}
          placeholder="RH1 6HG"
          autoComplete="postal-code"
          autoCapitalize="characters"
          spellCheck={false}
          maxLength={10}
          enterKeyHint="go"
          aria-invalid={result?.tone === "no"}
          aria-describedby={`${id}-result`}
          className="block h-11 w-full min-w-0 flex-1 appearance-none border border-white/20 bg-forest-night/40 px-3.5 text-16 text-white uppercase transition-colors duration-150 ease-brand placeholder:text-sand/70 hover:border-white/40 focus:border-gold focus:outline-none aria-[invalid=true]:border-red-300 lg:text-14"
        />
        <button type="submit" aria-disabled={checking || undefined} className={`${goldButton} shrink-0 cursor-pointer`}>
          {checking ? "Checking…" : "Check"}
        </button>
      </div>
      <div id={`${id}-result`} role="status">
        {result && (
          <p className={result.tone === "no" ? errorText : `mt-1.5 text-14 text-pretty ${result.tone === "yes" ? "text-gold" : "text-sand"}`}>
            {result.text}
          </p>
        )}
      </div>
    </form>
  );
}
