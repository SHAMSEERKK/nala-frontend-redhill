import { useMemo, useSyncExternalStore } from "react";

// Hands a submitted form to the page that thanks the guest for it (the booking and enquiry forms).
// Kept in memory for the client-side navigation there, and in sessionStorage so the page still
// shows it after a refresh; the guest's details never go into the URL.
export type Handoff<T> = {
  store: (value: T) => void;
  /** the stored value as JSON (a string, so it can be compared as a snapshot), or null */
  read: () => string | null;
  subscribe: (listener: () => void) => () => void;
};

export function createHandoff<T>(key: string): Handoff<T> {
  let latest: string | null = null;
  const listeners = new Set<() => void>();

  return {
    store(value) {
      latest = JSON.stringify(value);
      try {
        sessionStorage.setItem(key, latest);
      } catch {
        // storage blocked: the in-memory copy still reaches the page
      }
      listeners.forEach((listener) => listener());
    },
    read() {
      if (latest) return latest;
      try {
        return sessionStorage.getItem(key);
      } catch {
        return null;
      }
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
}

/** The handed-over value, or null if there is none. Undefined while prerendering and hydrating,
 *  since only the browser has it. */
export function useHandoff<T>(handoff: Handoff<T>): T | null | undefined {
  const raw = useSyncExternalStore(handoff.subscribe, handoff.read, () => undefined);
  return useMemo(() => {
    if (raw === undefined || raw === null) return raw;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  }, [raw]);
}
