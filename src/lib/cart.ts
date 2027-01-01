// src/lib/cart.ts
// The cart lives in localStorage (works for guests). At checkout the lines are sent
// to the API, which re-prices everything from the database.
import { useSyncExternalStore } from "react";
import type { LocalizedString } from "@/lib/api";
import { cleanSelection, type ProductSelection } from "@/lib/productConfig";

export interface CartItem {
  /** Product, variant and everything chosen on top of it: see cartLineId. */
  id: string;
  productId: string;
  slug: string;
  /** Name in the language that was active when the item was added (legacy carts). */
  name: string;
  nameI18n?: Partial<LocalizedString>;
  /** Unit price at the time of adding; the cart page shows the current price when known. */
  price: number;
  image: string;
  quantity: number;
  variantSku: string;
  /** Properties of the catalogue variant. */
  color?: string;
  size?: string;
  material?: string;
  /** Chosen decor, own dimensions, comment. */
  selection?: ProductSelection;
  /** Assembly by the shop, for products that offer it. */
  assembly?: boolean;
}

const STORAGE_KEY = "cart";
const CHANGE_EVENT = "cartUpdated";
export const MAX_QUANTITY = 99;

let cache: { raw: string | null; items: CartItem[] } = { raw: null, items: [] };

/** A white desk and a wenge desk are two lines; the same desk in the same colour is one. */
export function cartLineId(item: Pick<CartItem, "productId" | "variantSku" | "selection" | "assembly">): string {
  const selection = cleanSelection(item.selection);
  return [
    item.productId,
    item.variantSku,
    selection && JSON.stringify(selection),
    item.assembly && "assembly",
  ]
    .filter(Boolean)
    .join(":");
}

function parse(raw: string | null): CartItem[] {
  if (!raw) return [];
  try {
    const value = JSON.parse(raw);
    if (!Array.isArray(value)) return [];
    return value
      .filter((i) => i && typeof i.id === "string" && Number(i.quantity) > 0)
      .map((i) => ({
        ...i,
        productId: String(i.productId || String(i.id).split(":")[0]),
        variantSku: String(i.variantSku || String(i.id).split(":")[1] || ""),
        quantity: Math.min(MAX_QUANTITY, Math.floor(Number(i.quantity))),
        price: Number(i.price) || 0,
        selection: cleanSelection(i.selection),
        assembly: i.assembly === true || undefined,
      }));
  } catch {
    return [];
  }
}

export function readCart(): CartItem[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    // Storage can be blocked (private mode, disabled cookies).
  }
  if (raw !== cache.raw) cache = { raw, items: parse(raw) };
  return cache.items;
}

function writeCart(items: CartItem[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore quota/blocked storage: the in-memory cache below still updates the UI.
  }
  cache = { raw: JSON.stringify(items), items };
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function addToCart(input: Omit<CartItem, "id" | "quantity">, quantity = 1) {
  const item = { ...input, selection: cleanSelection(input.selection), assembly: input.assembly || undefined };
  const id = cartLineId(item);
  const items = readCart();
  const existing = items.find((i) => i.id === id);
  const next = existing
    ? items.map((i) =>
        i.id === id ? { ...i, ...item, quantity: Math.min(MAX_QUANTITY, i.quantity + quantity) } : i
      )
    : [...items, { ...item, id, quantity: Math.min(MAX_QUANTITY, quantity) }];
  writeCart(next);
}

export function setCartQuantity(id: string, quantity: number) {
  const items = readCart();
  if (quantity <= 0) {
    writeCart(items.filter((i) => i.id !== id));
    return;
  }
  writeCart(items.map((i) => (i.id === id ? { ...i, quantity: Math.min(MAX_QUANTITY, quantity) } : i)));
}

export function removeFromCart(...ids: string[]) {
  writeCart(readCart().filter((i) => !ids.includes(i.id)));
}

export function clearCart() {
  writeCart([]);
}

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) onChange();
  };
  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function useCart() {
  const items = useSyncExternalStore(subscribe, readCart, () => []);
  const count = items.reduce((sum, i) => sum + i.quantity, 0);
  return {
    items,
    count,
    add: addToCart,
    setQuantity: setCartQuantity,
    remove: removeFromCart,
    clear: clearCart,
  };
}
