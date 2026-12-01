import { useMemo, useSyncExternalStore } from "react";
import { useOrderMenu, type OrderItem } from "./order-data";

// The cart: item keys and quantities, kept in localStorage so it survives reloads and new visits,
// and in sync between open tabs. Prices, names and availability always come from the live menu, so a
// changed price shows straight away, and a product taken off the menu or sold out is left out of
// the order (and counted in `unavailable`, so checkout can say so).

/** upper bound for a stored quantity; the menu's own per-item limit is applied in the steppers */
const hardLimit = 99;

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
    if (key && n > 0) result[key] = Math.min(n, hardLimit);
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
  if (!key) return;
  const next = { ...load() };
  const n = Math.min(Math.floor(quantity), hardLimit);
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
  const menu = useOrderMenu();
  return useMemo(() => {
    const stored: Quantities = raw !== "" ? JSON.parse(raw) : {};
    const catalog = menu.status === "ready" ? menu.catalog : null;
    let unavailable = 0;
    const lines: CartLine[] = Object.entries(stored).flatMap(([key, quantity]) => {
      const item = catalog?.get(key);
      if (!item || !item.available) {
        if (catalog) unavailable += 1;
        return [];
      }
      return [{ item, quantity, total: item.price * quantity }];
    });
    return {
      /** false while prerendering and hydrating, and until the menu has loaded (or failed to) */
      ready: raw !== "" && menu.status !== "loading",
      /** set when the menu couldn't be loaded */
      menuError: menu.status === "error" ? menu.message : null,
      /** products still in the stored cart but no longer orderable (sold out or removed) */
      unavailable,
      settings: menu.status === "ready" ? menu.settings : null,
      lines,
      /** number of things in the cart, counting quantities */
      count: lines.reduce((sum, line) => sum + line.quantity, 0),
      subtotal: lines.reduce((sum, line) => sum + line.total, 0),
      quantityOf: (key: string) => stored[key] ?? 0,
    };
  }, [raw, menu]);
}
