import { createHandoff } from "./handoff";
import { menu, type Diet } from "./menu-data";

// Online ordering: the printed menu as things you can add to a cart, the order settings, and the
// placed order handed from checkout to its thank-you page.

export const orderPath = "/order";
export const checkoutPath = "/checkout";
export const orderConfirmedPath = "/order/confirmed";

// placeholder photos — stand-ins from the image library (not NALA's dishes) until the restaurant's own
// food photography arrives. Each category has a few; its dishes take them in turn, and the first is the
// category's own picture. Replace with one photo per dish when they exist.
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
const photoFor = (courseId: string, index: number) => {
  const pool = photos[courseId] ?? photos.appetisers;
  return photo(pool[index % pool.length]);
};

/** One thing you can add to the cart: a dish, or one choice of a dish (chicken or mutton, say). */
export type OrderItem = {
  /** stable id, `course/dish` or `course/dish/choice` */
  key: string;
  courseId: string;
  courseName: string;
  name: string;
  choice?: string;
  price: number;
  description?: string;
  diet?: Diet;
  spice?: 1 | 2;
  /** the dish's photo (placeholder, see `photos`) */
  image: string;
};

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

// placeholder — confirm with NALA: dishes the printed menu leaves unmarked, though plainly meat- and
// fish-free by their names (the menu does print a Veg naan). "Vegetarian" in the UK sense, so egg and
// dairy are fine. Left out until NALA says: Kerala Parotta and Egg Kallappam, and the panna cotta
// (usually set with gelatine).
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

export const orderCourses = menu.map((course) => ({
  id: course.id,
  name: course.name,
  short: course.short,
  /** the category's photo (placeholder, see `photos`) */
  image: photoFor(course.id, 0),
  /** each dish, with one item per choice where it has choices */
  dishes: course.dishes.map((dish, index) => {
    const image = photoFor(course.id, index);
    const base = { courseId: course.id, courseName: course.name, name: dish.name, image };
    const extras = { description: dish.description, diet: dish.diet, spice: dish.spice };
    const dishKey = `${course.id}/${slug(dish.name)}`;
    const items: OrderItem[] =
      typeof dish.price === "number"
        ? [{ key: dishKey, ...base, price: dish.price, ...extras }]
        : dish.price.map((option) => ({
            key: `${dishKey}/${slug(option.choice)}`,
            ...base,
            choice: option.choice,
            price: option.price,
            ...extras,
          }));
    // what the Vegetarian filter shows: a Veg / Vegan mark, the Vegetarian course, or the list above
    const vegetarian = !!dish.diet || course.id === "vegetarian" || alsoVegetarian.has(dish.name);
    return {
      key: dishKey,
      name: dish.name,
      description: dish.description,
      diet: dish.diet,
      spice: dish.spice,
      vegetarian,
      image,
      items,
    };
  }),
}));

const catalog = new Map(
  orderCourses.flatMap((course) => course.dishes.flatMap((dish) => dish.items)).map((item) => [item.key, item]),
);

/** The item for a cart key, or undefined if it is no longer on the menu. */
export const orderItem = (key: string) => catalog.get(key);

/** "Biryani (Chicken)" — the dish with its choice, if it has one. */
export const itemLabel = (item: Pick<OrderItem, "name" | "choice">) =>
  item.choice ? `${item.name} (${item.choice})` : item.name;

// placeholder — confirm with NALA: the delivery fee and minimum, and how guests pay. Orders are
// delivered to the address given at checkout.
export const orderSettings = {
  deliveryFee: 3.5,
  /** smallest subtotal accepted */
  deliveryMinimum: 15,
  /** most of one item per order line */
  maxQuantity: 20,
  payment: "Pay by card or cash when your order arrives.",
};

export type PlacedOrder = {
  /** shown to the guest, e.g. NALA-4821 */
  reference: string;
  name: string;
  email: string;
  whatsapp: string;
  /** delivery address, postcode included */
  address: string;
  lines: { name: string; choice?: string; quantity: number; price: number; image: string }[];
  subtotal: number;
  deliveryFee: number;
  total: number;
};

export const orderHandoff = createHandoff<PlacedOrder>("nala:order");
