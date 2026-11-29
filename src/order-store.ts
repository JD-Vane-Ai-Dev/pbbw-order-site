import { create } from "zustand";
import { persist } from "zustand/middleware";

export type AddonPick = { id: string; name: string; price: number };

export type CartLine = {
  lineId: string;
  itemId: string;
  name: string;
  image: string;
  qty: number;
  basePrice: number;
  detail: string;
  addons: AddonPick[];
};

export type Fulfillment = "pickup" | "delivery";
export type PayMethod = "apple" | "zelle" | "cashapp" | "cash";

type OrderState = {
  lines: CartLine[];
  fulfillment: Fulfillment;
  pay: PayMethod;
  addLine: (line: CartLine) => void;
  setQty: (lineId: string, qty: number) => void;
  remove: (lineId: string) => void;
  clear: () => void;
  setFulfillment: (fulfillment: Fulfillment) => void;
  setPay: (pay: PayMethod) => void;
};

export const useOrder = create<OrderState>()(
  persist(
    (set) => ({
      lines: [],
      fulfillment: "pickup",
      pay: "cash",
      addLine: (line) => set((state) => ({ lines: [...state.lines, line] })),
      setQty: (lineId, qty) =>
        set((state) => ({
          lines:
            qty <= 0
              ? state.lines.filter((line) => line.lineId !== lineId)
              : state.lines.map((line) => (line.lineId === lineId ? { ...line, qty } : line)),
        })),
      remove: (lineId) =>
        set((state) => ({ lines: state.lines.filter((line) => line.lineId !== lineId) })),
      clear: () => set({ lines: [] }),
      setFulfillment: (fulfillment) => set({ fulfillment }),
      setPay: (pay) => set({ pay }),
    }),
    { name: "pbbw-cart-v2", skipHydration: true },
  ),
);

export function lineTotal(line: CartLine) {
  const extras = line.addons.reduce((sum, addon) => sum + addon.price, 0);
  return (line.basePrice + extras) * line.qty;
}

export function cartCount(lines: CartLine[]) {
  return lines.reduce((sum, line) => sum + line.qty, 0);
}

export function cartSubtotal(lines: CartLine[]) {
  return lines.reduce((sum, line) => sum + lineTotal(line), 0);
}
