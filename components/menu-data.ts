// The NALA menu, from the printed menu (NALA-MENU-C9-AP). Descriptions are lightly edited for
// the web; prices, Veg / Vegan marks and chillies are as printed. Shared by the menu page and
// the menu section on the home page.

export type Diet = "veg" | "vegan";

export type Dish = {
  name: string;
  /** one price, or one for each choice (chicken or mutton, say) */
  price: number | { choice: string; price: number }[];
  description?: string;
  diet?: Diet;
  /** chillies on the printed menu: 1 spiced, 2 hot */
  spice?: 1 | 2;
};

export type Course = {
  id: string;
  name: string;
  /** shorter label for the course navigation */
  short?: string;
  dishes: Dish[];
};

export const currency = new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" });

const noRice = "Made without rice.";
const wokChoice = "Vegetable, egg or chicken.";
const kadai = "With roasted peppers, crushed coriander, cumin, chilli and tomato.";
const biryaniSides = "served with raita, pickle and pappadoms";

export const menu: Course[] = [
  {
    id: "pre-starters",
    name: "Pre-Starters",
    dishes: [
      {
        name: "Assorted Pappadom Basket",
        price: 3.99,
        diet: "veg",
        description: "With mango, tamarind and mint chutneys.",
      },
      {
        name: "Peanut Masala",
        price: 4.99,
        diet: "vegan",
        description: "Roasted peanuts with fresh tomato, red onion, coriander and lime juice.",
      },
    ],
  },
  {
    id: "appetisers",
    name: "Appetisers",
    dishes: [
      {
        name: "Jhinga Til-Tala",
        price: 11,
        spice: 2,
        description: "Jumbo king prawns marinated in a zingy ginger-garlic batter and crusted in toasted sesame seeds.",
      },
      {
        name: "Tofu Tawa Fry",
        price: 9,
        diet: "vegan",
        spice: 2,
        description: "Spiced, pan-seared tofu with onion, tomato, ginger and curry leaves.",
      },
      {
        name: "Hara Bhara Kebab",
        price: 8,
        diet: "veg",
        spice: 1,
        description: "A crisp patty of green peas, potato and spinach, with green and tamarind chutneys.",
      },
      {
        name: "Samosa Chana Chaat",
        price: 7.5,
        diet: "veg",
        spice: 1,
        description:
          "Crushed samosa and chickpea curry with mint chutney, sweet yoghurt and tamarind chutney, topped with pomegranate, onion, tomato and sev.",
      },
      {
        name: "Avocado Chaat",
        price: 8,
        diet: "veg",
        spice: 1,
        description: "Ripe avocado folded with potato, tamarind and green chutney, finished with lime juice.",
      },
      {
        name: "Onion Chilli Bhaji",
        price: 6.5,
        diet: "vegan",
        spice: 1,
        description: "Spiced gram flour fritters.",
      },
      {
        name: "Crispy Calamari",
        price: 11,
        spice: 1,
        description: "Tender squid rings, spiced, lightly dusted in flour and deep-fried.",
      },
      {
        name: "NALA’s 65",
        price: 8.5,
        spice: 2,
        description: "Crispy chicken breast with gunpowder spice and a tomato-garlic chutney.",
      },
      {
        name: "Red Mist Gobi",
        price: 7.5,
        diet: "vegan",
        spice: 1,
        description: "Crispy cauliflower florets with gunpowder spice and a tomato-garlic chutney.",
      },
      {
        name: "Devil Chicken",
        price: 9.5,
        spice: 2,
        description: "Marinated, deep-fried chicken breast and bell peppers tossed in a tangy, spicy sauce.",
      },
      {
        name: "Devil Cauliflower",
        price: 8.5,
        diet: "vegan",
        spice: 1,
        description: "Cauliflower florets and bell peppers tossed in a tangy, spicy sauce.",
      },
      {
        name: "Chicken Lollipop",
        price: 11,
        spice: 1,
        description: "Marinated, deep-fried chicken wings with Schezwan chutney.",
      },
      { name: "Double Omelette", price: 4, spice: 1 },
      {
        name: "Pazhampori Beef",
        price: 9.5,
        spice: 2,
        description: "Banana fritters with beef tawa roast.",
      },
      {
        name: "Pani Puri",
        price: 7,
        diet: "vegan",
        spice: 2,
        description: "Crisp hollow puris filled with chickpea, potato, onion and coriander, with a tangy, spicy sauce.",
      },
      {
        name: "Dahi Sev Puri",
        price: 7,
        diet: "veg",
        spice: 1,
        description: "Crisp hollow puris with sweet yoghurt, mint and tamarind chutney.",
      },
    ],
  },
  {
    id: "tandoori",
    name: "Tandoori",
    dishes: [
      {
        name: "Tandoori Jhinga",
        price: 13,
        spice: 2,
        description: "King prawns with mustard oil, coriander and Kashmiri chilli.",
      },
      {
        name: "The Classic Chicken Tikka",
        price: 9,
        spice: 2,
        description: "Tender boneless chicken marinated in natural yoghurt and Kashmiri chillies.",
      },
      {
        name: "Sheek Kabab",
        price: 10,
        spice: 2,
        description: "Minced lamb marinated with ginger, garlic, mint, coriander and green chillies.",
      },
      {
        name: "Murg Malai Tikka",
        price: 9,
        spice: 1,
        description: "Chicken marinated in cream, green cardamom and white spices, grilled in the clay oven.",
      },
      {
        name: "Murg Hariyali Tikka",
        price: 9,
        spice: 1,
        description: "Chicken breast marinated in fresh green spices and hung yoghurt, grilled in the clay oven.",
      },
      {
        name: "Achari Paneer Tikka",
        price: 8.5,
        diet: "veg",
        spice: 1,
        description: "Indian cottage cheese with pickle-flavoured bell pepper and onion, served with mint chutney.",
      },
      {
        name: "Non-Veg Platter",
        price: 18,
        spice: 2,
        description: "Chicken tikka, murg hariyali tikka, murg malai tikka and sheek kabab.",
      },
    ],
  },
  {
    id: "seafood",
    name: "Seafood Curries & Fry",
    short: "Seafood",
    dishes: [
      {
        name: "Kerala Style Scallops Curry",
        price: 18,
        spice: 2,
        description: "Scallops cooked in coconut milk with onion, tomato, Malabar tamarind and curry leaves.",
      },
      {
        name: "Jhinga Masala",
        price: 15,
        spice: 2,
        description:
          "Fresh Indian Ocean prawns cooked with tomato, lime leaves, garlic, turmeric, ginger, lemon juice, coconut milk and Kashmiri chilli.",
      },
      {
        name: "Malabar King Fish Curry",
        price: 13,
        spice: 2,
        description:
          "King fish simmered with Malabar tamarind, Kashmiri chilli, coriander, turmeric, curry leaves, tomato and coconut milk.",
      },
      {
        name: "Malabar Sea Bass Fillet Curry",
        price: 12,
        spice: 2,
        description:
          "Sea bass fillet simmered with Malabar tamarind, Kashmiri chilli, coriander, turmeric, curry leaves, tomato and coconut milk.",
      },
      { name: "King Fish Fry", price: 11, spice: 2 },
      { name: "Sea Bass Fillet Fry", price: 9.5, spice: 2 },
    ],
  },
  {
    id: "chicken",
    name: "Chicken Curry",
    short: "Chicken",
    dishes: [
      {
        name: "NALA Special Chicken Roast",
        price: 14,
        spice: 2,
        description: "Bold, spicy flavours and a rich, aromatic masala on semi-dry, bone-in chicken, slow-roasted.",
      },
      {
        name: "Angamaly Chicken Curry",
        price: 12,
        spice: 2,
        description:
          "Kerala-style chicken curry in coconut milk, tempered with whole red chilli, curry leaves and ginger.",
      },
      {
        name: "Chicken Lababdar",
        price: 13,
        spice: 1,
        description: "Tender chicken simmered in a luscious tomato gravy with butter, cream and kasuri methi.",
      },
      {
        name: "Butter Chicken Masala",
        price: 14,
        spice: 1,
        description: "Marinated boneless chicken thighs, oven-roasted, in a creamy buttered tomato gravy.",
      },
      { name: "Kadai Chicken", price: 12, spice: 2, description: kadai },
      {
        name: "Chicken Korma",
        price: 12,
        spice: 1,
        description: "Chicken tikka with cashew nuts and cardamom.",
      },
    ],
  },
  {
    id: "lamb",
    name: "Lamb Curry",
    short: "Lamb",
    dishes: [
      {
        name: "Kerala Style Lamb Curry (Boneless)",
        price: 13,
        spice: 2,
        description:
          "A rich, aromatic and spicy curry of tender lamb, slowly cooked in a blend of traditional Kerala spices.",
      },
      { name: "Saag Gosht", price: 14, spice: 1, description: "Boneless lamb curry with spinach." },
      { name: "Kadai Lamb", price: 13, spice: 2, description: kadai },
      {
        name: "Lamb Tawa Fry",
        price: 12,
        spice: 2,
        description: "Pan-fried lamb with onion, green chilli and curry leaves.",
      },
    ],
  },
  {
    id: "beef",
    name: "Beef Curry",
    short: "Beef",
    dishes: [
      {
        name: "Beef Tawa Roast",
        price: 11,
        spice: 2,
        description: "Slow-cooked tender beef with curry leaves, green chilli, ginger and NALA’s special coconut paste.",
      },
      {
        name: "Nadan Pothu Fry",
        price: 10,
        spice: 2,
        description: "Pan-fried beef with green chilli, onion and curry leaves.",
      },
    ],
  },
  {
    id: "vegetarian",
    name: "Vegetarian",
    dishes: [
      {
        name: "Dal Makhani",
        price: 7.5,
        spice: 1,
        description: "Black lentils simmered with house spices and cream.",
      },
      {
        name: "Tadka Dal",
        price: 6,
        diet: "vegan",
        spice: 1,
        description: "India’s most famous lentils, slow-cooked and finished with garlic and fresh coriander.",
      },
      {
        name: "Masala Dosa",
        price: 10,
        diet: "vegan",
        spice: 1,
        description: "A crisp sour pancake rolled around a potato and onion filling, served with sambar and chutney.",
      },
      { name: "Ghee Roast", price: 9, diet: "veg", spice: 1, description: "A crisp dosa sprinkled with ghee." },
      // sweet, so no chilli, though the printed menu gives it one
      { name: "NALA Special Kids’ Dosa (Chocolate)", price: 7.99, diet: "vegan" },
      {
        name: "Paneer Butter Masala",
        price: 13,
        spice: 1,
        description: "Slightly smoked Indian cheese cooked in a caramelised onion and Bombay-style tomato sauce.",
      },
      {
        name: "Chana Masala",
        price: 9.5,
        spice: 1,
        description: "Chickpea curry with tomato, ginger, garlic, cardamom, cinnamon and coriander.",
      },
      {
        name: "Kadala Curry",
        price: 9,
        diet: "vegan",
        spice: 1,
        description: "Black chickpea curry with coconut.",
      },
      {
        name: "Ennai Kathrikai",
        price: 9,
        diet: "vegan",
        spice: 1,
        description: "Brinjal with peanut, sesame and coconut.",
      },
      {
        name: "Mushroom Green Peas Masala",
        price: 10,
        spice: 1,
        description: "Mushroom and green peas in a rich, creamy tomato sauce.",
      },
      {
        name: "Angamaly Mango Curry",
        price: 12,
        diet: "vegan",
        spice: 1,
        description: "Raw mango in a rich, creamy coconut milk gravy with ginger, green chilli and curry leaves.",
      },
      {
        name: "Saag Aloo",
        price: 6,
        diet: "vegan",
        spice: 1,
        description: "Fresh spinach and potatoes cooked with onion, garlic and house spices.",
      },
    ],
  },
  {
    id: "biryanis",
    name: "Chef’s Special Biryanis & Rice Dishes",
    short: "Biryanis",
    dishes: [
      {
        name: "King Prawn Biryani",
        price: 18,
        spice: 1,
        description: `King prawns and basmati rice cooked together, ${biryaniSides}.`,
      },
      {
        name: "Chicken Biryani",
        price: 13,
        spice: 1,
        description: `Fragrant basmati rice dum-cooked with bone-in chicken, ${biryaniSides}.`,
      },
      {
        name: "Lamb Biryani",
        price: 14,
        spice: 1,
        description: `Boneless lamb cooked with fragrant basmati rice, ${biryaniSides}.`,
      },
      {
        name: "Vegetable Biryani",
        price: 10,
        diet: "veg",
        spice: 1,
        description: `Vegetables, potatoes and basmati rice cooked together, ${biryaniSides}.`,
      },
      { name: "Kappa Biryani (Beef)", price: 10.5, spice: 1, description: noRice },
      { name: "Kappa Biryani (Mutton)", price: 11.5, spice: 2, description: noRice },
      {
        name: "NALA Special Thalassery Biryani",
        price: [
          { choice: "Chicken", price: 13 },
          { choice: "Mutton", price: 14 },
        ],
        spice: 2,
        description:
          "A flavourful Malabar biryani of short-grain jeerakasala rice and a delicate spice blend, served with a boiled egg, raita, pickle and pappadoms.",
      },
      {
        name: "NALA Special Chicken Tikka Biryani (Boneless)",
        price: 14,
        spice: 1,
        description: "A chef’s special of tandoori chicken tikka and a fragrant, spice-infused biryani.",
      },
    ],
  },
  {
    id: "pub-classics",
    name: "The Pub Classic, Reimagined",
    short: "Pub Classics",
    dishes: [
      {
        name: "NALA Tandoori Chicken Burger",
        price: 16.5,
        spice: 2,
        description:
          "Chicken thighs marinated overnight and cooked in the tandoor, stacked with pickled onion, spicy mayo and NALA’s special mint sauce, with gunpowder chips.",
      },
      {
        name: "Samosa Chaat Sliders",
        price: 7.5,
        diet: "veg",
        spice: 1,
        description:
          "Brioche buns stuffed with a crushed potato samosa, topped with sweet yoghurt, tamarind chutney and fine sev.",
      },
      { name: "Gunpowder Triple Cooked Chips", price: 4.5, diet: "veg", spice: 1 },
      { name: "Chicken Nuggets and Chips", price: 5.5 },
      { name: "Cheese-Chilli Garlic Naan", price: 4, diet: "veg", spice: 1 },
    ],
  },
  {
    id: "indo-chinese",
    name: "Indo-Chinese",
    dishes: [
      { name: "Tandoori Chicken Fried Rice", price: 9, spice: 1 },
      { name: "Fried Rice", price: 8, spice: 1, description: wokChoice },
      { name: "Noodles", price: 9, spice: 1, description: wokChoice },
      { name: "Chilli Paneer", price: 9, spice: 2 },
      { name: "Chilli Chicken", price: 9.5, spice: 2 },
      { name: "Gobi Manchurian", price: 8, spice: 1 },
    ],
  },
  {
    id: "rice",
    name: "Rice",
    dishes: [
      { name: "Vegetable Pulao Rice", price: 4.5 },
      { name: "Mushroom Rice", price: 5 },
      { name: "Ghee Rice", price: 6 },
      { name: "Matta Rice", price: 3.5 },
      { name: "Steamed Basmati Rice", price: 3.5 },
    ],
  },
  {
    id: "breads",
    name: "Breads",
    dishes: [
      { name: "Plain Naan", price: 3 },
      { name: "Butter Naan", price: 3.5 },
      { name: "Peshwari Naan", price: 4.5 },
      { name: "Garlic and Coriander Naan", price: 3.5 },
      { name: "Kerala Parotta", price: 2.5 },
      { name: "Kerala Style Appam (Hopper)", price: 3 },
      { name: "Kallappam", price: 2.5 },
      { name: "Egg Kallappam", price: 3.5 },
    ],
  },
  {
    id: "desserts",
    name: "Desserts",
    dishes: [
      { name: "NALA Special Mango Panna Cotta", price: 7 },
      { name: "Gulab Jamun with Vanilla Ice Cream", price: 7 },
      { name: "Chocolate Brownie with Vanilla Ice Cream", price: 7.5 },
      { name: "Choice of Ice Cream", price: 5 },
    ],
  },
  {
    id: "hot-drinks",
    name: "Tea, Coffee & Hot Chocolate",
    short: "Hot Drinks",
    dishes: [
      { name: "Flat White", price: 2.5 },
      { name: "Cappuccino", price: 2.4 },
      { name: "Latte", price: 2.3 },
      { name: "Latte Macchiato", price: 2.9 },
      { name: "Espresso", price: 2.8 },
      { name: "Black Coffee", price: 2 },
      { name: "White Coffee", price: 2.2 },
      { name: "Americano", price: 2.8 },
      { name: "Iced Coffee", price: 3.5 },
    ],
  },
];

const dishes = menu.flatMap((course) => course.dishes);

/** A dish from the menu by name, for sections that show a few of them. */
export function dish(name: string): Dish {
  const found = dishes.find((d) => d.name === name);
  if (!found) throw new Error(`No dish called “${name}” on the menu`);
  return found;
}
