// src/lib/decor.ts — the decor the visitor is looking at. One choice for the whole site: it recolours
// every picture of the furniture and the scenes behind it, and goes into the request with the item.
import { useSyncExternalStore } from "react";
import type { ProductSelection } from "@/lib/productConfig";

export type DecorId = "wo" | "aw" | "wh" | "sw" | "oo";

export interface Decor {
  id: DecorId;
  /** Colours of the two halves of the swatch: the body and the fronts. */
  body: string;
  front: string;
  /** Colour of the scene behind the furniture and of the text on it (contrast 4.5:1 or more). */
  scene: string;
  ink: string;
  /** The same choice as it is stored with an order line. */
  selection: ProductSelection;
}

const WHITE = "#FFFFFF";
const NIGHT = "#0E2C36";

export const DECORS: Decor[] = [
  { id: "wo", body: "#3E302B", front: "#C59E72", scene: "#13789A", ink: WHITE, selection: { colorMode: "combined", primary: "wenge-magic", secondary: "halifax-oak" } },
  { id: "aw", body: "#3A3F44", front: "#F3F4F2", scene: "#E9A923", ink: NIGHT, selection: { colorMode: "combined", primary: "anthracite", secondary: "white-platinum" } },
  { id: "wh", body: "#F3F4F2", front: "#C59E72", scene: "#A92C3A", ink: WHITE, selection: { colorMode: "combined", primary: "white-platinum", secondary: "halifax-oak" } },
  { id: "sw", body: "#A5A09A", front: "#F3F4F2", scene: NIGHT, ink: WHITE, selection: { colorMode: "combined", primary: "stone-grey", secondary: "white-platinum" } },
  { id: "oo", body: "#C59E72", front: "#C59E72", scene: "#BFDDE4", ink: NIGHT, selection: { colorMode: "single", primary: "halifax-oak" } },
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
  paint(current);
  return current;
}

/** The scenes take their colours from the page: see [data-decor] in styles/base.css. */
function paint(id: DecorId) {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.decor = id;
  // The bar of a phone's browser continues the header.
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", decorById(id).scene);
}

export function setDecor(id: DecorId) {
  if (id === current) return;
  current = id;
  paint(id);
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
