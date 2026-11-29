export type CategoryId = "popular" | "wings" | "fries" | "drinks";
export type ItemKind = "wings" | "combo" | "fries" | "drink";

export type MenuItem = {
  id: string;
  category: CategoryId;
  kind: ItemKind;
  name: string;
  description: string;
  price: number;
  image: string;
  badge?: string;
  includesFries?: boolean;
  /** Wing orders pick a sauce. Flavored lemonade picks a fruit. */
  pick?: "wing" | "lemonade";
};

export type Flavor = { id: string; name: string; spice: 0 | 1 | 2 | 3; note?: string };
export type Named = { id: string; name: string };
export type Addon = { id: string; name: string; detail: string; price: number };

export const categories: { id: CategoryId; label: string; blurb?: string }[] = [
  {
    id: "popular",
    label: "Combos",
    blurb: "Fries are already in the price.",
  },
  { id: "wings", label: "Wings", blurb: "Make it a combo: small fry + flavored lemonade for $14.99." },
  { id: "fries", label: "Fries" },
  { id: "drinks", label: "Lemonade" },
];

export const flavors: Flavor[] = [
  { id: "hot-lemon-pepper", name: "Hot Lemon Pepper", spice: 2 },
  { id: "hhg", name: "Hot Honey Garlic", spice: 1, note: "HHG" },
  { id: "hhg-lemon-pepper", name: "HHG Lemon Pepper", spice: 2 },
  { id: "spicy-bbq", name: "Spicy BBQ", spice: 2 },
  { id: "buffalo", name: "Buffalo", spice: 2 },
  { id: "mango-hab", name: "Mango Habanero", spice: 3 },
  { id: "sweet-chili", name: "Sweet Chili", spice: 1 },
  { id: "garlic-parm", name: "Garlic Parm", spice: 0 },
  { id: "lemon-pepper", name: "Lemon Pepper", spice: 0 },
];

export const lemonadeFlavors: Named[] = [
  { id: "strawberry", name: "Strawberry" },
  { id: "mango", name: "Mango" },
  { id: "peach", name: "Peach" },
  { id: "watermelon", name: "Watermelon" },
  { id: "raspberry", name: "Raspberry" },
  { id: "blueberry", name: "Blueberry" },
  { id: "passion-fruit", name: "Passion Fruit" },
  { id: "kiwi", name: "Kiwi" },
];

export const COMBO_ADDON: Addon = {
  id: "combo",
  name: "Make it a combo",
  detail: "Small fry + flavored lemonade",
  price: 1499,
};

export const items: MenuItem[] = [
  {
    id: "wings-6-fries",
    category: "popular",
    kind: "combo",
    name: "6 Wings + Fries",
    description: "Six wings and fries.",
    price: 1700,
    image: "/menu/combo-plate.jpg",
    includesFries: true,
    pick: "wing",
  },
  {
    id: "wings-10-fries",
    category: "popular",
    kind: "combo",
    name: "10 Wings + Fries",
    description: "Ten wings and fries.",
    price: 2500,
    image: "/menu/combo-plate.jpg",
    badge: "#1 Seller",
    includesFries: true,
    pick: "wing",
  },
  {
    id: "wings-6",
    category: "wings",
    kind: "wings",
    name: "6 Wings",
    description: "Tossed in your flavor when you order.",
    price: 1200,
    image: "/menu/wings-side.jpg",
    pick: "wing",
  },
  {
    id: "wings-10",
    category: "wings",
    kind: "wings",
    name: "10 Wings",
    description: "The truck count. Pick the heat.",
    price: 2000,
    image: "/menu/wings-hand.jpg",
    badge: "Best Seller",
    pick: "wing",
  },
  {
    id: "wings-15",
    category: "wings",
    kind: "wings",
    name: "15 Wings",
    description: "A tray past hungry.",
    price: 3300,
    image: "/menu/wings-orange.jpg",
    pick: "wing",
  },
  {
    id: "wings-20",
    category: "wings",
    kind: "wings",
    name: "20 Wings",
    description: "Feeds the group. Still tossed to order.",
    price: 4000,
    image: "/menu/wings-foil.jpg",
    pick: "wing",
  },
  {
    id: "wings-30",
    category: "wings",
    kind: "wings",
    name: "30 Wings",
    description: "The party pile.",
    price: 5500,
    image: "/menu/wings-plate.jpg",
    pick: "wing",
  },
  {
    id: "wings-40",
    category: "wings",
    kind: "wings",
    name: "40 Wings",
    description: "Call it before the rush.",
    price: 7000,
    image: "/menu/wings-plate.jpg",
    pick: "wing",
  },
  {
    id: "wings-50",
    category: "wings",
    kind: "wings",
    name: "50 Wings",
    description: "The whole spot.",
    price: 8500,
    image: "/menu/wings-plate.jpg",
    pick: "wing",
  },
  {
    id: "fry-small",
    category: "fries",
    kind: "fries",
    name: "Small Fry",
    description: "Hot crinkle fries, ready on the side.",
    price: 600,
    image: "/menu/fries-bowl.jpg",
  },
  {
    id: "fry-family",
    category: "fries",
    kind: "fries",
    name: "Family Fry",
    description: "The big boat. Enough for the table.",
    price: 1200,
    image: "/menu/fries-top.jpg",
  },
  {
    id: "lemonade",
    category: "drinks",
    kind: "drink",
    name: "Regular Lemonade",
    description: "Squeezed on the truck. Tart and cold.",
    price: 900,
    image: "/menu/lemonade.jpg",
  },
  {
    id: "lemonade-flavored",
    category: "drinks",
    kind: "drink",
    name: "Flavored Lemonade",
    description: "Same squeeze, pick the fruit.",
    price: 1100,
    image: "/menu/lemonade.jpg",
    pick: "lemonade",
  },
];

export function itemById(id: string) {
  return items.find((item) => item.id === id) ?? null;
}

export function addonsFor(item: MenuItem): Addon[] {
  if (item.pick === "wing" && !item.includesFries) return [COMBO_ADDON];
  return [];
}
