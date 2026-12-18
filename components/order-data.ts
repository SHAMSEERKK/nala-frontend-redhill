import { useEffect, useSyncExternalStore } from "react";
import { createHandoff } from "./handoff";
import { menu as printedMenu, type Diet } from "./menu-data";
import { BookingApiError, branchId, fetchMenu, type Menu, type MenuOffer, type OrderStatus, type PaymentOption } from "./rms-api";

// Online ordering (delivery): the branch's menu from the restaurant's system as things you can add
// to a cart, its delivery settings, and the placed order handed from checkout to its thank-you
// page. Products, prices and availability are managed in the admin portal; nothing here is fixed.

export const orderPath = "/order";
export const checkoutPath = "/checkout";
export const orderConfirmedPath = "/order/confirmed";

// placeholder photos — stand-ins from the image library, used for products without a photo of
// their own (upload one in the admin portal and it replaces these). Each category has a few; its
// products take them in turn, and the first is the category's own picture.
const photo = (name: string) => `/images/${name}.jpg`;
const photos: Record<string, string[]> = {
  "pre-starters": ["stonebeck-gougere", "three-cheeses-oatcake-quince"],
  appetisers: [
    "devilled-scallop-on-the-shell",
    "beetroot-smoked-cods-roe",
    "chicory-pear-walnut-blue",
    "asparagus-brown-butter-egg",
  ],
  tandoori: [
    "hand-chopped-beef-tartare-with-a-cured-egg-yolk",
    "sirloin-five-weeks-bone-marrow",
    "beef-tartare-oyster-chive",
  ],
  seafood: [
    "turbot-on-the-bone-for-two",
    "mussels-cider-sea-beet",
    "grilled-gurnard-green-sauce",
    "plaice-brown-shrimp-capers",
  ],
  chicken: ["wild-garlic-new-potato-curd", "greens-garlic-lemon", "roast-celeriac-hazelnut-stonebeck"],
  lamb: ["hogget-autumn-greens-anchovy", "potatoes-in-beef-fat"],
  beef: ["sirloin-five-weeks-bone-marrow", "beef-tartare-oyster-chive"],
  vegetarian: [
    "baked-squash-oakley-grain-sage",
    "peas-broad-beans-mint",
    "tomatoes-from-the-four-acres-basil",
    "salad-from-the-four-acres",
  ],
  biryanis: ["cracked-grain-brown-butter-herbs", "baked-squash-oakley-grain-sage"],
  "pub-classics": ["potatoes-in-beef-fat", "stonebeck-one-cut"],
  "indo-chinese": ["greens-garlic-lemon", "wild-garlic-new-potato-curd"],
  rice: ["cracked-grain-brown-butter-herbs"],
  breads: ["oakley-mill-sourdough-cultured-butter"],
  desserts: [
    "brown-butter-tart-creme-fraiche",
    "chocolate-olive-oil-salt",
    "forced-rhubarb-custard",
    "damson-ripple-oakley-shortbread",
  ],
  "hot-drinks": ["chocolate-olive-oil-salt", "quince-sheeps-yoghurt-oat-crumble"],
};

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// A category from the restaurant's system matched to the printed menu by name, for its short label
// ("Seafood" for "Seafood Curries & Fish") and its placeholder photos; categories added later in the
// admin portal match on a keyword in their name, or fall back to the starters' photos.
const printed = new Map(printedMenu.map((course) => [course.name.toLowerCase(), course]));
const poolKey = (category: string) => {
  const match = printed.get(category.toLowerCase());
  if (match) return match.id;
  const name = slug(category);
  return Object.keys(photos).find((key) => key.split("-").every((word) => name.includes(word))) ?? "appetisers";
};
const shortLabel = (category: string) => printed.get(category.toLowerCase())?.short ?? category;

const photoFor = (category: string, index: number) => {
  const pool = photos[poolKey(category)];
  return photo(pool[index % pool.length]);
};

/** One thing you can add to the cart: a product, or one option of a product (chicken or mutton, say). */
export type OrderItem = {
  /** stable cart key: `productId` or `productId/optionId` */
  key: string;
  productId: string;
  variantId?: string;
  courseId: string;
  courseName: string;
  name: string;
  choice?: string;
  price: number;
  description?: string;
  diet?: Diet;
  spice?: 1 | 2;
  /** the product's photo, or a placeholder (see `photos`) */
  image: string;
  /** switched off for the day in the admin portal: shown, but can't be ordered */
  available: boolean;
};

export type OrderDishData = {
  key: string;
  name: string;
  description?: string;
  diet?: Diet;
  spice?: 1 | 2;
  vegetarian: boolean;
  image: string;
  available: boolean;
  items: OrderItem[];
};

export type OrderCourse = {
  id: string;
  name: string;
  short?: string;
  image: string;
  dishes: OrderDishData[];
};

export type OrderSettings = {
  currency: string;
  /** false: the restaurant has paused online ordering, or it's outside the order hours */
  accepting: boolean;
  /** what to tell the guest when ordering is closed */
  closedMessage: string;
  /** how the guest may pay, in the restaurant's order of preference */
  paymentOptions: PaymentOption[];
  /** whole-order deals on today */
  offers: MenuOffer[];
  /** deliveries only within this many miles of the restaurant; null: no limit set */
  deliveryRadius: number | null;
  deliveryFee: number;
  /** smallest subtotal accepted */
  deliveryMinimum: number;
  /** most of one item per order line */
  maxQuantity: number;
  payment: string;
};

/** "3 miles", for the delivery limit. */
export const miles = (distance: number) => `${distance} ${distance === 1 ? "mile" : "miles"}`;

/** How guests can pay, as one sentence: online by card when the branch takes it, and its own
 * pay-on-delivery note ("Pay by cash when your order arrives."). */
export function waysToPay({ paymentOptions, payment }: OrderSettings): string {
  if (!paymentOptions.includes("card_online")) return payment;
  if (!paymentOptions.includes("pay_on_delivery")) return "Pay securely online by card.";
  return payment.startsWith("Pay ")
    ? `Pay online by card, or ${payment.charAt(0).toLowerCase()}${payment.slice(1)}`
    : `Pay online by card at checkout. ${payment}`.trim();
}

// placeholder — confirm with NALA: dishes the printed menu leaves unmarked, though plainly meat- and
// fish-free by their names. They pass the Vegetarian filter alongside those marked Veg or Vegan.
const alsoVegetarian = new Set([
  "Vegetable Pulao Rice",
  "Mushroom Rice",
  "Ghee Rice",
  "Matta Rice",
  "Steamed Basmati Rice",
  "Plain Naan",
  "Butter Naan",
  "Peshwari Naan",
  "Garlic and Coriander Naan",
  "Kerala Style Appam (Hopper)",
  "Kallappam",
  "Chilli Paneer",
  "Gobi Manchurian",
  "Gulab Jamun with Vanilla Ice Cream",
  "Chocolate Brownie with Vanilla Ice Cream",
  "Choice of Ice Cream",
]);

function fromApi(menu: Menu): { courses: OrderCourse[]; catalog: Map<string, OrderItem>; settings: OrderSettings } {
  const courses = menu.categories.map((category) => ({
    id: category.id,
    name: category.name,
    short: shortLabel(category.name),
    // the first real product photo uploaded for the category, else a placeholder
    image: category.items.find((product) => product.image_url)?.image_url ?? photoFor(category.name, 0),
    dishes: category.items.map((product, index): OrderDishData => {
      const image = product.image_url ?? photoFor(category.name, index);
      const diet = product.diet || undefined;
      const spice = product.spice === 0 ? undefined : product.spice;
      const base = {
        productId: product.id,
        courseId: category.id,
        courseName: category.name,
        name: product.name,
        image,
        description: product.description || undefined,
        diet,
        spice,
        available: product.is_available,
      };
      const items: OrderItem[] = product.variants.length
        ? product.variants.map((variant) => ({
            ...base,
            key: `${product.id}/${variant.id}`,
            variantId: variant.id,
            choice: variant.name,
            price: Number(variant.price),
          }))
        : [{ ...base, key: product.id, price: Number(product.price) }];
      return {
        key: product.id,
        name: product.name,
        description: base.description,
        diet,
        spice,
        vegetarian: !!diet || slug(category.name) === "vegetarian" || alsoVegetarian.has(product.name),
        image,
        available: product.is_available,
        items,
      };
    }),
  }));
  const catalog = new Map(courses.flatMap((c) => c.dishes.flatMap((d) => d.items)).map((i) => [i.key, i]));
  const settings: OrderSettings = {
    currency: menu.currency,
    accepting: menu.accepting_orders,
    closedMessage: menu.closed_message ?? "",
    paymentOptions: menu.payment_options?.length ? menu.payment_options : ["pay_on_delivery"],
    offers: menu.offers ?? [],
    deliveryRadius: menu.delivery_radius_miles ? Number(menu.delivery_radius_miles) : null,
    deliveryFee: Number(menu.delivery_fee),
    deliveryMinimum: Number(menu.minimum_order),
    maxQuantity: menu.max_quantity_per_item,
    payment: menu.payment_note,
  };
  return { courses, catalog, settings };
}

// --- the menu store: loaded once per visit, shared by the order page, cart, drawer and checkout ---

export type MenuState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; courses: OrderCourse[]; catalog: Map<string, OrderItem>; settings: OrderSettings };

const loading: MenuState = { status: "loading" };
let state: MenuState = loading;
let requested = false;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((listener) => listener());

function load() {
  if (requested) return;
  requested = true;
  if (!branchId) {
    state = { status: "error", message: "Online ordering isn’t set up for this website yet." };
    emit();
    return;
  }
  fetchMenu(branchId)
    .then((menu) => {
      state = { status: "ready", ...fromApi(menu) };
      emit();
    })
    .catch((error: unknown) => {
      requested = false; // a later visit to the page tries again
      state = {
        status: "error",
        message: error instanceof BookingApiError ? error.message : "We couldn’t load the menu. Please try again.",
      };
      emit();
    });
}

/** Fetches the menu again (after an order is refused because something sold out, say). */
export function reloadMenu() {
  requested = false;
  load();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** The branch's menu for ordering. "loading" while prerendering and until the first fetch returns. */
export function useOrderMenu(): MenuState {
  const menu = useSyncExternalStore(
    subscribe,
    () => state,
    () => loading,
  );
  useEffect(load, []);
  return menu;
}

/** "Biryani (Chicken)" — the product with its option, if it has one. */
export const itemLabel = (item: Pick<OrderItem, "name" | "choice">) =>
  item.choice ? `${item.name} (${item.choice})` : item.name;

/** The order as the restaurant's system recorded it, handed to the thank-you page. */
export type PlacedOrder = {
  /** the order's private tracking token (null if the confirmation was a repeat of the same order) */
  trackingToken: string | null;
  /** shown to the guest, e.g. O-7K3QX2M */
  reference: string;
  status: OrderStatus;
  name: string;
  email: string;
  whatsapp: string;
  /** delivery address, postcode included */
  address: string;
  lines: { name: string; choice?: string; quantity: number; price: number; image: string }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  payment: string;
  /** paid online by card (Stripe) */
  paidOnline?: boolean;
  /** taken off by an offer, and its name */
  discount?: number;
  offerName?: string;
};

/** The offer that saves the most on this order, as the server will work it out (it decides). */
export function bestOffer(offers: MenuOffer[], subtotal: number, deliveryFee: number) {
  let best: { name: string; amount: number } | null = null;
  for (const offer of offers) {
    if (subtotal < Number(offer.min_subtotal)) continue;
    const value = Number(offer.value);
    const raw =
      offer.kind === "free_delivery"
        ? deliveryFee
        : offer.kind === "percent_off"
          ? Math.round(subtotal * value) / 100
          : value;
    const amount = Math.max(0, Math.min(raw, subtotal + deliveryFee));
    if (amount > 0 && (!best || amount > best.amount)) best = { name: offer.name, amount };
  }
  return best;
}

export const orderHandoff = createHandoff<PlacedOrder>("nala:order");
