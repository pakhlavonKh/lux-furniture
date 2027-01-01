// src/lib/decor.ts — the decor the visitor is looking at. One choice for the whole site: it recolours
// every picture of the furniture and goes into the request with the item.
import { useSyncExternalStore } from "react";
import type { ProductSelection } from "@/lib/productConfig";

export type DecorId = "wo" | "aw" | "wh" | "sw" | "oo";

export interface Decor {
  id: DecorId;
  /** Colours of the two halves of the swatch: the body and the fronts. */
  body: string;
  front: string;
  /** The same choice as it is stored with an order line. */
  selection: ProductSelection;
}

export const DECORS: Decor[] = [
  { id: "wo", body: "#3E302B", front: "#C59E72", selection: { colorMode: "combined", primary: "wenge-magic", secondary: "halifax-oak" } },
  { id: "aw", body: "#3A3F44", front: "#F3F4F2", selection: { colorMode: "combined", primary: "anthracite", secondary: "white-platinum" } },
  { id: "wh", body: "#F3F4F2", front: "#C59E72", selection: { colorMode: "combined", primary: "white-platinum", secondary: "halifax-oak" } },
  { id: "sw", body: "#A5A09A", front: "#F3F4F2", selection: { colorMode: "combined", primary: "stone-grey", secondary: "white-platinum" } },
  { id: "oo", body: "#C59E72", front: "#C59E72", selection: { colorMode: "single", primary: "halifax-oak" } },
];

export const DEFAULT_DECOR: DecorId = "wo";

export const decorById = (id?: string | null): Decor => DECORS.find((d) => d.id === id) ?? DECORS[0];

/** The decor of an order line, if it is one of those that have pictures. */
export function decorOfSelection(selection?: ProductSelection): Decor | undefined {
  if (!selection || selection.colorMode === "custom") return undefined;
  return DECORS.find(
    ({ selection: s }) =>
      s.colorMode === selection.colorMode && s.primary === selection.primary && s.secondary === selection.secondary
  );
}

const STORAGE_KEY = "decor";
const listeners = new Set<() => void>();
let current: DecorId | undefined;

function read(): DecorId {
  if (current) return current;
  try {
    current = decorById(localStorage.getItem(STORAGE_KEY)).id;
  } catch {
    current = DEFAULT_DECOR; // storage can be blocked
  }
  return current;
}

export function setDecor(id: DecorId) {
  if (id === current) return;
  current = id;
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // the choice then lives until the page is closed
  }
  listeners.forEach((notify) => notify());
}

function subscribe(notify: () => void) {
  listeners.add(notify);
  return () => {
    listeners.delete(notify);
  };
}

export function useDecor(): Decor {
  return decorById(useSyncExternalStore(subscribe, read, () => DEFAULT_DECOR));
}
