import { useMemo, useSyncExternalStore } from "react";
import { orderItem, orderSettings, type OrderItem } from "./order-data";

// The cart: item keys and quantities, kept in localStorage so it survives reloads and new visits,
// and in sync between open tabs. Prices and names always come from the menu, so a changed price
// shows straight away and a dish taken off the menu drops out of the cart.

type Quantities = Record<string, number>;

const storageKey = "nala:cart";
const listeners = new Set<() => void>();
let quantities: Quantities | null = null;
let snapshot = "{}";

function clean(value: unknown): Quantities {
  const result: Quantities = {};
  if (!value || typeof value !== "object") return result;
  for (const [key, quantity] of Object.entries(value)) {
    const n = Math.floor(Number(quantity));
    if (orderItem(key) && n > 0) result[key] = Math.min(n, orderSettings.maxQuantity);
  }
  return result;
}

function load(): Quantities {
  if (quantities) return quantities;
  try {
    quantities = clean(JSON.parse(localStorage.getItem(storageKey) ?? "{}"));
  } catch {
    quantities = {};
  }
  snapshot = JSON.stringify(quantities);
  return quantities;
}

function commit(next: Quantities) {
  quantities = next;
  snapshot = JSON.stringify(next);
  try {
    localStorage.setItem(storageKey, snapshot);
  } catch {
    // storage blocked: the cart still works for this visit
  }
  listeners.forEach((listener) => listener());
}

// another tab changed the cart
function onStorage(event: StorageEvent) {
  if (event.key !== storageKey) return;
  quantities = null;
  load();
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  if (!listeners.size) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (!listeners.size) window.removeEventListener("storage", onStorage);
  };
}

const getSnapshot = () => {
  load();
  return snapshot;
};
// "" (not "{}") while prerendering and hydrating, so a cart that hasn't been read yet isn't mistaken
// for an empty one
const getServerSnapshot = () => "";

/** Sets one item's quantity; 0 or less takes it out of the cart. */
export function setQuantity(key: string, quantity: number) {
  if (!orderItem(key)) return;
  const next = { ...load() };
  const n = Math.min(Math.floor(quantity), orderSettings.maxQuantity);
  if (n > 0) next[key] = n;
  else delete next[key];
  commit(next);
}

export const addToCart = (key: string, quantity = 1) => setQuantity(key, (load()[key] ?? 0) + quantity);
export const removeFromCart = (key: string) => setQuantity(key, 0);
export const clearCart = () => commit({});

export type CartLine = { item: OrderItem; quantity: number; total: number };

export function useCart() {
  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return useMemo(() => {
    const ready = raw !== "";
    const stored: Quantities = ready ? JSON.parse(raw) : {};
    const lines: CartLine[] = Object.entries(stored).flatMap(([key, quantity]) => {
      const item = orderItem(key);
      return item ? [{ item, quantity, total: item.price * quantity }] : [];
    });
    return {
      /** false while prerendering and hydrating, before the browser's cart has been read */
      ready,
      lines,
      /** number of things in the cart, counting quantities */
      count: lines.reduce((sum, line) => sum + line.quantity, 0),
      subtotal: lines.reduce((sum, line) => sum + line.total, 0),
      quantityOf: (key: string) => stored[key] ?? 0,
    };
  }, [raw]);
}
